/**
 * panels/layers.js
 * Layer Management Panel: Displays active page elements in z-order with working lock and visibility toggles.
 */
class LayersPanel {
    constructor() {
        this.containerEl = null;
    }

    mount() {
        events.on('panel:tab_change', ({ tab }) => {
            if (tab === 'layers') {
                this.renderPanel();
            }
        });

        events.on('state:change', () => {
            if (state.activeTab === 'layers') {
                this.renderPanel();
            }
        });

        events.on('selection:change', () => {
            if (state.activeTab === 'layers') {
                this.renderPanel();
            }
        });
    }

    renderPanel() {
        const titleEl = document.getElementById('panel-title');
        if (titleEl) titleEl.textContent = 'چینەکانی پەڕە (Layers)';

        this.containerEl = document.getElementById('panel-content');
        if (!this.containerEl) return;

        const activePage = state.getActivePage();
        if (!activePage) return;

        this.containerEl.innerHTML = '';
        const listDiv = document.createElement('div');
        listDiv.className = 'space-y-2 text-xs';

        const reversedElementIds = [...activePage.elements].reverse();

        if (reversedElementIds.length === 0) {
            listDiv.innerHTML = '<p class="text-slate-400 text-center py-6">هیچ توخمێک لەم پەڕەیەدا نییە.</p>';
            this.containerEl.appendChild(listDiv);
            return;
        }

        reversedElementIds.forEach(id => {
            const elem = state.document.elementsMap[id];
            if (!elem) return;

            const isSelected = state.selectedElementIds.has(id);

            const row = document.createElement('div');
            row.draggable = true;
            row.dataset.layerId = id;
            row.className = `flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition select-none ${
                isSelected ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-slate-900 dark:text-white font-bold shadow-sm' : 'bg-white dark:bg-dark-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
            }`;

            let iconName = 'square';
            if (elem.type === 'text' || elem.type === 'heading') iconName = 'type';
            if (elem.type === 'image') iconName = 'image';
            if (elem.type === 'line') iconName = 'minus';
            if (elem.type === 'icon') iconName = 'smile';

            const title = elem.content?.text ? (elem.content.text.substring(0, 20) + '...') : `${elem.type.toUpperCase()}`;

            row.innerHTML = `
                <div class="flex items-center gap-2 overflow-hidden flex-1">
                    <i data-lucide="grip-vertical" class="w-4 h-4 text-slate-400 cursor-grab shrink-0"></i>
                    <i data-lucide="${iconName}" class="w-4 h-4 text-indigo-500 shrink-0"></i>
                    <span class="truncate font-semibold text-xs">${title}</span>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                    <button data-action="reorder-front" title="هێنان بۆ پێشەوە" class="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
                        <i data-lucide="arrow-up" class="w-3.5 h-3.5"></i>
                    </button>
                    <button data-action="reorder-back" title="بردن بۆ دواوە" class="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
                        <i data-lucide="arrow-down" class="w-3.5 h-3.5"></i>
                    </button>
                    <button data-action="toggle-lock" class="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
                        <i data-lucide="${elem.locked ? 'lock' : 'unlock'}" class="w-4 h-4 text-${elem.locked ? 'rose-500' : 'slate-400'}"></i>
                    </button>
                    <button data-action="toggle-hide" class="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
                        <i data-lucide="${elem.hidden ? 'eye-off' : 'eye'}" class="w-4 h-4 text-${elem.hidden ? 'amber-500' : 'slate-400'}"></i>
                    </button>
                </div>
            `;

            row.addEventListener('click', (e) => {
                if (!e.target.closest('[data-action]')) {
                    state.setSelection(id, e.shiftKey || e.ctrlKey || e.metaKey);
                }
            });

            row.querySelector('[data-action="reorder-front"]').addEventListener('click', (e) => {
                e.stopPropagation();
                state.reorderElement(id, 'to_front');
            });

            row.querySelector('[data-action="reorder-back"]').addEventListener('click', (e) => {
                e.stopPropagation();
                state.reorderElement(id, 'to_back');
            });

            row.querySelector('[data-action="toggle-lock"]').addEventListener('click', (e) => {
                e.stopPropagation();
                state.updateElement(id, { locked: !elem.locked });
            });

            row.querySelector('[data-action="toggle-hide"]').addEventListener('click', (e) => {
                e.stopPropagation();
                state.updateElement(id, { hidden: !elem.hidden });
            });

            // HTML5 Drag and Drop Reordering Handlers
            row.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', id);
                row.classList.add('opacity-40');
            });

            row.addEventListener('dragend', () => {
                row.classList.remove('opacity-40');
            });

            row.addEventListener('dragover', (e) => {
                e.preventDefault();
                row.classList.add('border-indigo-500');
            });

            row.addEventListener('dragleave', () => {
                row.classList.remove('border-indigo-500');
            });

            row.addEventListener('drop', (e) => {
                e.preventDefault();
                row.classList.remove('border-indigo-500');
                const draggedId = e.dataTransfer.getData('text/plain');
                if (!draggedId || draggedId === id) return;

                const currentReversed = [...reversedElementIds];
                const fromIdx = currentReversed.indexOf(draggedId);
                const toIdx = currentReversed.indexOf(id);

                if (fromIdx !== -1 && toIdx !== -1) {
                    currentReversed.splice(fromIdx, 1);
                    currentReversed.splice(toIdx, 0, draggedId);
                    // Convert reversed list back to z-order elements list
                    state.reorderElementsList([...currentReversed].reverse());
                }
            });

            listDiv.appendChild(row);
        });

        this.containerEl.appendChild(listDiv);

        if (window.lucide) {
            window.lucide.createIcons({ props: { scope: this.containerEl } });
        }
    }
}

const layersPanel = new LayersPanel();
