/**
 * panels/pages.js
 * Multi-Page Manager Panel: Add page, delete page, duplicate page, switch active page.
 */
class PagesPanel {
    constructor() {
        this.containerEl = null;
    }

    mount() {
        events.on('panel:tab_change', ({ tab }) => {
            if (tab === 'pages') {
                this.renderPanel();
            }
        });

        events.on('page:change', () => {
            if (state.activeTab === 'pages') {
                this.renderPanel();
            }
            this.updateBottomPageToolbar();
        });

        events.on('document:change', () => {
            this.updateBottomPageToolbar();
        });

        this.bindBottomPageToolbar();
        setTimeout(() => this.updateBottomPageToolbar(), 150);
    }

    bindBottomPageToolbar() {
        const prevBtn = document.getElementById('btn-page-prev');
        const nextBtn = document.getElementById('btn-page-next');
        const addBtn = document.getElementById('btn-add-page');

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (state.activePageIndex > 0) {
                    state.setActivePage(state.activePageIndex - 1);
                }
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                if (state.activePageIndex < state.document.pages.length - 1) {
                    state.setActivePage(state.activePageIndex + 1);
                }
            });
        }

        if (addBtn) {
            addBtn.addEventListener('click', () => {
                state.document.addPage();
                state.setActivePage(state.document.pages.length - 1);
            });
        }
    }

    updateBottomPageToolbar() {
        const textEl = document.getElementById('page-indicator-text');
        if (!textEl || !state.document || !state.document.pages) return;

        const current = state.activePageIndex + 1;
        const total = state.document.pages.length;
        textEl.textContent = `پەڕەی ${current} لە ${total}`;
    }

    renderPanel() {
        const titleEl = document.getElementById('panel-title');
        if (titleEl) titleEl.textContent = 'بەڕێوەبردنی پەڕەکان (Pages)';

        this.containerEl = document.getElementById('panel-content');
        if (!this.containerEl) return;

        this.containerEl.innerHTML = '';
        const wrapper = document.createElement('div');
        wrapper.className = 'space-y-4';

        const pageListDiv = document.createElement('div');
        pageListDiv.className = 'space-y-3';

        state.document.pages.forEach((page, idx) => {
            const isActive = idx === state.activePageIndex;

            const card = document.createElement('div');
            card.className = `p-3 rounded-xl border flex items-center justify-between cursor-pointer transition ${
                isActive ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-slate-900 dark:text-white shadow-md' : 'bg-slate-50 dark:bg-dark-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-300 hover:border-slate-400'
            }`;

            card.innerHTML = `
                <div class="flex items-center gap-3">
                    <div class="w-8 h-10 rounded bg-slate-950 border border-slate-800 flex items-center justify-center font-bold text-xs text-indigo-400">
                        ${idx + 1}
                    </div>
                    <div>
                        <h4 class="font-bold text-xs">پەڕەی ${idx + 1}</h4>
                        <span class="text-[10px] text-slate-400">${page.elements.length} توخم</span>
                    </div>
                </div>
                ${state.document.pages.length > 1 ? `
                    <button data-action="delete-page" title="سڕینەوەی پەڕە" class="p-1.5 rounded text-rose-400 hover:bg-rose-950/50 hover:text-rose-300">
                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                    </button>
                ` : ''}
            `;

            card.addEventListener('click', (e) => {
                if (!e.target.closest('[data-action]')) {
                    state.setActivePage(idx);
                }
            });

            const delBtn = card.querySelector('[data-action="delete-page"]');
            if (delBtn) {
                delBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    if (confirm(`دڵنیای لە سڕینەوەی پەڕەی ${idx + 1}؟`)) {
                        state.document.deletePage(page.id);
                        state.setActivePage(Math.max(0, idx - 1));
                    }
                });
            }

            pageListDiv.appendChild(card);
        });

        // Add New Page Button
        const addBtn = document.createElement('button');
        addBtn.className = 'w-full py-2.5 rounded-xl border border-dashed border-slate-700 hover:border-indigo-500 text-slate-300 hover:text-indigo-300 flex items-center justify-center gap-2 text-xs font-bold transition';
        addBtn.innerHTML = '<i data-lucide="plus" class="w-4 h-4"></i><span>زیاکردنی پەڕەی نوێ</span>';
        addBtn.addEventListener('click', () => {
            const newPage = state.document.addPage();
            state.setActivePage(state.document.pages.length - 1);
        });

        wrapper.appendChild(pageListDiv);
        wrapper.appendChild(addBtn);
        this.containerEl.appendChild(wrapper);

        if (window.lucide) {
            window.lucide.createIcons({ props: { scope: this.containerEl } });
        }
    }
}

const pagesPanel = new PagesPanel();
