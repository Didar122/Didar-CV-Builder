/**
 * panels/properties.js
 * Contextual Property Inspector Panel:
 * Real-time color updates, borders, drop shadows, linear/radial gradients, orientation, and style persistence.
 */
class PropertyInspector {
    constructor() {
        this.containerEl = null;
        this.lockBtn = null;
        this.duplicateBtn = null;
        this.deleteBtn = null;
        this.sectionOpenState = new Map();
    }

    mount() {
        this.containerEl = document.getElementById('inspector-content');
        this.lockBtn = document.getElementById('btn-lock-element');
        this.duplicateBtn = document.getElementById('btn-duplicate-element');
        this.deleteBtn = document.getElementById('btn-delete-element');

        if (!this.containerEl) return;

        events.on('selection:change', () => {
            const selected = state.getSelectedElements();
            const panel = document.getElementById('properties-panel');
            if (selected.length >= 2) {
                // Hide properties for multi-selection — no meaningful single-element inspector
                if (panel) panel.classList.add('hidden');
            }
            // NOTE: For 1 or 0 selected elements, do NOT auto-show the panel.
            // Panel opens ONLY via: floating toolbar "Properties" button or top-bar toggle.
            this.renderInspector();
        });

        events.on('state:change', (e) => {
            if (e.type === 'element:update') {
                const selected = state.getSelectedElements();
                if (selected.length === 0) return;
                // Do not wipe out DOM if user is actively typing in an input
                if (this.containerEl && this.containerEl.contains(document.activeElement)) {
                    return;
                }
                this.renderInspector();
            }
        });

        if (this.lockBtn) {
            this.lockBtn.addEventListener('click', () => {
                const selected = state.getSelectedElements();
                if (selected.length > 0) {
                    const isLocked = !selected[0].locked;
                    selected.forEach(el => state.updateElement(el.id, { locked: isLocked }));
                }
            });
        }

        if (this.duplicateBtn) {
            this.duplicateBtn.addEventListener('click', () => {
                clipboardEngine.duplicate();
            });
        }

        if (this.deleteBtn) {
            this.deleteBtn.addEventListener('click', () => {
                state.deleteElements();
            });
        }

        // Keep properties panel hidden by default on startup
        const panel = document.getElementById('properties-panel');
        if (panel) panel.classList.add('hidden');
    }

    renderInspector() {
        if (!this.containerEl) return;
        this.containerEl.innerHTML = '';

        const selected = state.getSelectedElements();

        if (selected.length === 0) {
            this.renderDocumentSettings();
            return;
        }

        const elem = selected[0];

        if (this.lockBtn) {
            this.lockBtn.innerHTML = `<i data-lucide="${elem.locked ? 'lock' : 'unlock'}" class="w-4 h-4 text-${elem.locked ? 'rose-500' : 'slate-400'}"></i>`;
        }

        // Geometry Section — open by default (most critical, always needed)
        this.containerEl.appendChild(this.createSectionHeader('پێگە و قەبارە (Geometry)', this.createGeometryControls(elem), true));

        // Z-Index Layer Section
        this.containerEl.appendChild(this.createSectionHeader('ڕیزبەندی چینەکان (Layers)', this.createLayerControls(elem), false));

        // Type-specific Inspector Controls
        if (elem.type === 'text' || elem.type === 'heading') {
            this.containerEl.appendChild(this.createSectionHeader('تایبەتمەندییەکانی دەق (Text)', this.createTextControls(elem), false));
        } else if (elem.type === 'image') {
            this.containerEl.appendChild(this.createSectionHeader('تایبەتمەندییەکانی وێنە (Image)', this.createImageControls(elem), false));
        } else if (elem.type === 'shape' || elem.type === 'line') {
            this.containerEl.appendChild(this.createSectionHeader('پڕکردنەوە و ڕەنگ (Fill & Shapes)', this.createShapeControls(elem), false));
        } else if (elem.type === 'icon') {
            this.containerEl.appendChild(this.createSectionHeader('تایبەتمەندییەکانی ئایکۆن (Icon Properties)', this.createIconControls(elem), false));
        }

        // Common Border & Shadow Sections for all visual nodes
        this.containerEl.appendChild(this.createSectionHeader('چوارچێوە و سێبەر (Borders & Shadows)', this.createBorderAndShadowControls(elem), false));

        // Bind 60 FPS lag-free color pickers with single-step Undo/Redo
        this.containerEl.querySelectorAll('input[type="color"]').forEach(colorInput => {
            let isBatching = false;

            const startBatch = () => {
                if (!isBatching) {
                    isBatching = true;
                    historyEngine.startBatch();
                }
            };

            colorInput.addEventListener('mousedown', startBatch);
            colorInput.addEventListener('focus', startBatch);

            colorInput.addEventListener('input', (e) => {
                startBatch();
                const prop = e.target.dataset.shapeStyle || e.target.dataset.style || e.target.dataset.iconStyle;
                if (prop) {
                    elem.style[prop] = e.target.value;
                    if (prop === 'gradientColorStart') elem.style.backgroundColor = e.target.value;
                    const { canvasRenderer } = require('../canvas/renderer.js');
                    if (canvasRenderer) canvasRenderer.renderElementNode(elem);
                }
            });

            const finish = (e) => {
                if (isBatching) {
                    isBatching = false;
                    const prop = e.target.dataset.shapeStyle || e.target.dataset.style || e.target.dataset.iconStyle;
                    if (prop) {
                        state.updateElement(elem.id, { style: { [prop]: e.target.value, ...(prop === 'gradientColorStart' ? { backgroundColor: e.target.value } : {}) } });
                    }
                    historyEngine.endBatch();
                }
            };

            colorInput.addEventListener('change', finish);
            colorInput.addEventListener('blur', finish);
        });

        if (window.lucide) {
            window.lucide.createIcons({ props: { scope: this.containerEl } });
        }
    }

    renderDocumentSettings() {
        if (!this.containerEl) return;
        this.containerEl.innerHTML = '';

        const div = document.createElement('div');
        div.className = 'space-y-4 text-xs';

        const isLandscape = state.document.settings?.orientation === 'landscape';
        const activePage = state.getActivePage();
        const bg = state.document.settings?.pageBackground || {
            fillType: 'solid',
            colorStart: activePage?.background || state.document.globalStyles?.colors?.background || '#ffffff'
        };
        const fillType = bg.fillType || 'solid';
        const colorStart = bg.colorStart || state.document.globalStyles?.colors?.background || '#ffffff';
        const colorEnd = bg.colorEnd || '#f1f5f9';
        const opStart = bg.opacityStart ?? 1;
        const opEnd = bg.opacityEnd ?? 1;
        const angle = bg.angle || 90;
        const textureUrl = bg.textureUrl || '';

        const hexToRgba = (hex, op = 1) => {
            if (!hex) return `rgba(255, 255, 255, ${op})`;
            let c = hex.replace('#', '');
            if (c.length === 3) c = c.split('').map(x => x + x).join('');
            const num = parseInt(c, 16);
            if (isNaN(num)) return `rgba(255, 255, 255, ${op})`;
            return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${op})`;
        };

        const updatePageFill = (updates = {}) => {
            if (!state.document.settings) state.document.settings = {};
            const currentBg = state.document.settings.pageBackground || {
                fillType, colorStart, colorEnd, opacityStart: opStart, opacityEnd: opEnd, angle, textureUrl
            };
            const newBg = { ...currentBg, ...updates };
            state.document.settings.pageBackground = newBg;

            let bgCss = hexToRgba(newBg.colorStart, newBg.opacityStart);
            if (newBg.fillType === 'solid') {
                bgCss = hexToRgba(newBg.colorStart, newBg.opacityStart);
            } else if (newBg.fillType === 'gradient_linear') {
                bgCss = `linear-gradient(${newBg.angle}deg, ${hexToRgba(newBg.colorStart, newBg.opacityStart)}, ${hexToRgba(newBg.colorEnd, newBg.opacityEnd)})`;
            } else if (newBg.fillType === 'gradient_radial') {
                bgCss = `radial-gradient(circle at center, ${hexToRgba(newBg.colorStart, newBg.opacityStart)}, ${hexToRgba(newBg.colorEnd, newBg.opacityEnd)})`;
            } else if (newBg.fillType === 'texture' && newBg.textureUrl) {
                bgCss = `url("${newBg.textureUrl}") center/cover no-repeat`;
            }

            const pageEl = document.getElementById('document-page');
            if (pageEl) {
                pageEl.style.background = bgCss;
            }
        };

        div.innerHTML = `
            <div class="p-3 bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900 rounded-xl mb-3">
                <h4 class="font-extrabold text-indigo-700 dark:text-indigo-400 text-xs mb-1 flex items-center gap-1.5">
                    <i data-lucide="file-text" class="w-4 h-4"></i>
                    <span>تایبەتمەندییەکانی لاپەڕەی CV</span>
                </h4>
                <p class="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                    ڕێکخستنی ئاراستەی پەڕە و سیستمەکانی ڕەنگی پاشبنەمای لاپەڕەی سیڤی.
                </p>
            </div>

            <!-- 1. Page Orientation -->
            <div class="space-y-2">
                <label class="block font-bold text-slate-700 dark:text-slate-300">ئاراستەی لاپەڕە (Orientation):</label>
                <div class="grid grid-cols-2 gap-2">
                    <button id="btn-orient-portrait" class="py-2.5 px-3 rounded-xl border-2 font-bold flex items-center justify-center gap-2 transition ${!isLandscape ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300' : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-dark-900 text-slate-600 dark:text-slate-400 hover:border-slate-300'}">
                        <i data-lucide="file" class="w-4 h-4"></i>
                        <span>شاووڵی (Portrait)</span>
                    </button>
                    <button id="btn-orient-landscape" class="py-2.5 px-3 rounded-xl border-2 font-bold flex items-center justify-center gap-2 transition ${isLandscape ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300' : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-dark-900 text-slate-600 dark:text-slate-400 hover:border-slate-300'}">
                        <i data-lucide="file-input" class="w-4 h-4 rotate-90"></i>
                        <span>ئاسۆیی (Landscape)</span>
                    </button>
                </div>
            </div>

            <!-- 2. Page Background Color System (Placed directly under Page Orientation) -->
            <div class="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <div>
                    <label class="block text-slate-700 dark:text-slate-300 mb-1 font-bold">سیستمی ڕەنگی لاپەڕە (Page Fill System):</label>
                    <select id="select-page-fill-type" class="w-full bg-slate-100 dark:bg-dark-950 border border-slate-300 dark:border-slate-800 rounded-xl px-2.5 py-2 font-bold text-xs">
                        <option value="solid" ${fillType === 'solid' ? 'selected' : ''}>1- ڕەنگی یەکگرتوو (Solid Color)</option>
                        <option value="gradient_linear" ${fillType === 'gradient_linear' ? 'selected' : ''}>2- گڕادیانی ڕاستەوخۆ (Linear Gradient)</option>
                        <option value="gradient_radial" ${fillType === 'gradient_radial' ? 'selected' : ''}>3- گڕادیانی بازنەیی (Radial Gradient)</option>
                        <option value="texture" ${fillType === 'texture' ? 'selected' : ''}>4- وێنە / تێکستچەر (Image Texture)</option>
                    </select>
                </div>

                ${fillType === 'texture' ? `
                    <div class="space-y-2 pt-1 border-t border-slate-200 dark:border-slate-800">
                        <label class="block text-slate-500 dark:text-slate-400 mb-1 font-bold">وێنەی پاشبنەمای لاپەڕە (Background Texture):</label>
                        <button id="btn-upload-page-texture" class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center justify-center gap-2 shadow-sm">
                            <i data-lucide="image" class="w-4 h-4"></i>
                            <span>بارکردنی وێنەی پاشبنەما</span>
                        </button>
                        <input type="file" id="input-page-texture-file" accept="image/*" class="hidden">
                    </div>
                ` : `
                    <div class="space-y-2">
                        <div class="flex items-center justify-between">
                            <label class="text-slate-500 dark:text-slate-400 font-bold">${fillType.startsWith('gradient') ? 'ڕەنگی سەرەتا (Start Color):' : 'ڕەنگی پاشبنەما (Page Background):'}</label>
                            <input type="color" id="input-page-color-start" value="${colorStart}" class="w-9 h-7 bg-transparent cursor-pointer rounded">
                        </div>
                        <div>
                            <div class="flex justify-between text-[11px] text-slate-500">
                                <span>ڕوونی (Opacity):</span>
                                <span>${Math.round(opStart * 100)}%</span>
                            </div>
                            <input type="range" id="input-page-op-start" min="0" max="1" step="0.05" value="${opStart}" class="w-full accent-indigo-600">
                        </div>
                    </div>

                    ${fillType.startsWith('gradient') ? `
                        <div class="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                            <div class="flex items-center justify-between">
                                <label class="text-slate-500 dark:text-slate-400 font-bold">${fillType === 'gradient_radial' ? 'ڕەنگی دەرەوە (Outer Color):' : 'ڕەنگی کۆتایی (End Color):'}</label>
                                <input type="color" id="input-page-color-end" value="${colorEnd}" class="w-9 h-7 bg-transparent cursor-pointer rounded">
                            </div>
                            <div>
                                <div class="flex justify-between text-[11px] text-slate-500">
                                    <span>ڕوونی (Opacity):</span>
                                    <span>${Math.round(opEnd * 100)}%</span>
                                </div>
                                <input type="range" id="input-page-op-end" min="0" max="1" step="0.05" value="${opEnd}" class="w-full accent-indigo-600">
                            </div>
                        </div>
                    ` : ''}

                    ${fillType === 'gradient_linear' ? `
                        <div class="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                            <div class="flex items-center justify-between">
                                <label class="text-slate-500 dark:text-slate-400 font-bold">گۆشەی گڕادیان (Angle):</label>
                                <span class="font-mono font-bold text-indigo-600">${angle}°</span>
                            </div>
                            <input type="range" id="input-page-angle" min="0" max="360" step="5" value="${angle}" class="w-full accent-indigo-600">
                            <div class="grid grid-cols-4 gap-1 pt-1">
                                <button class="btn-page-angle-preset py-1 bg-slate-100 dark:bg-dark-950 rounded font-bold hover:bg-indigo-50" data-angle="0">0°</button>
                                <button class="btn-page-angle-preset py-1 bg-slate-100 dark:bg-dark-950 rounded font-bold hover:bg-indigo-50" data-angle="90">90°</button>
                                <button class="btn-page-angle-preset py-1 bg-slate-100 dark:bg-dark-950 rounded font-bold hover:bg-indigo-50" data-angle="135">135°</button>
                                <button class="btn-page-angle-preset py-1 bg-slate-100 dark:bg-dark-950 rounded font-bold hover:bg-indigo-50" data-angle="180">180°</button>
                            </div>
                        </div>
                    ` : ''}
                `}
            </div>
        `;

        div.querySelector('#btn-orient-portrait').addEventListener('click', () => {
            state.document.settings.orientation = 'portrait';
            state.document.settings.width = 210;
            state.document.settings.height = 297;
            events.emit('state:change', { type: 'document:load' });
            this.renderInspector();
        });

        div.querySelector('#btn-orient-landscape').addEventListener('click', () => {
            state.document.settings.orientation = 'landscape';
            state.document.settings.width = 297;
            state.document.settings.height = 210;
            events.emit('state:change', { type: 'document:load' });
            this.renderInspector();
        });

        div.querySelector('#select-page-fill-type').addEventListener('change', (e) => {
            updatePageFill({ fillType: e.target.value });
            this.renderInspector();
        });

        const colorStartEl = div.querySelector('#input-page-color-start');
        if (colorStartEl) {
            colorStartEl.addEventListener('input', (e) => updatePageFill({ colorStart: e.target.value }));
        }

        const opStartEl = div.querySelector('#input-page-op-start');
        if (opStartEl) {
            opStartEl.addEventListener('input', (e) => updatePageFill({ opacityStart: parseFloat(e.target.value) }));
        }

        const colorEndEl = div.querySelector('#input-page-color-end');
        if (colorEndEl) {
            colorEndEl.addEventListener('input', (e) => updatePageFill({ colorEnd: e.target.value }));
        }

        const opEndEl = div.querySelector('#input-page-op-end');
        if (opEndEl) {
            opEndEl.addEventListener('input', (e) => updatePageFill({ opacityEnd: parseFloat(e.target.value) }));
        }

        const angleEl = div.querySelector('#input-page-angle');
        if (angleEl) {
            angleEl.addEventListener('input', (e) => updatePageFill({ angle: parseInt(e.target.value) }));
        }

        div.querySelectorAll('.btn-page-angle-preset').forEach(btn => {
            btn.addEventListener('click', () => {
                const a = parseInt(btn.dataset.angle);
                updatePageFill({ angle: a });
                this.renderInspector();
            });
        });

        const textureBtn = div.querySelector('#btn-upload-page-texture');
        const textureInput = div.querySelector('#input-page-texture-file');
        if (textureBtn && textureInput) {
            textureBtn.addEventListener('click', () => textureInput.click());
            textureInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (evt) => {
                        updatePageFill({ textureUrl: evt.target.result });
                    };
                    reader.readAsDataURL(file);
                }
            });
        }

        this.containerEl.appendChild(this.createSectionHeader('ڕێکخستنەکانی سیڤی (Document Settings)', div, true));

        if (window.lucide) {
            window.lucide.createIcons({ props: { scope: this.containerEl } });
        }
    }

    createSectionHeader(title, contentDiv, isOpenDefault = false) {
        // Icon lookup table — matches section title keywords to Lucide icon names
        const ICON_MAP = [
            { key: 'Geometry',           icon: 'move'           },
            { key: 'پێگە',               icon: 'move'           },
            { key: 'Layer',              icon: 'layers'         },
            { key: 'چین',               icon: 'layers'         },
            { key: 'Text',               icon: 'type'           },
            { key: 'دەق',               icon: 'type'           },
            { key: 'Image',              icon: 'image'          },
            { key: 'وێنە',              icon: 'image'          },
            { key: 'Fill',               icon: 'droplet'        },
            { key: 'Shape',              icon: 'shapes'         },
            { key: 'پڕکردنەوە',         icon: 'droplet'        },
            { key: 'Icon',               icon: 'star'           },
            { key: 'ئایکۆن',            icon: 'star'           },
            { key: 'Border',             icon: 'square'         },
            { key: 'Shadow',             icon: 'sun-dim'        },
            { key: 'چوارچێوە',          icon: 'square'         },
            { key: 'Document',           icon: 'file-text'      },
            { key: 'سیڤی',              icon: 'file-text'      },
        ];

        const matched = ICON_MAP.find(m => title.includes(m.key));
        const iconName = matched ? matched.icon : 'settings-2';

        const div = document.createElement('div');
        div.className = 'border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden mb-3';

        if (!this.sectionOpenState.has(title)) {
            this.sectionOpenState.set(title, isOpenDefault);
        }
        const isOpen = this.sectionOpenState.get(title);

        const header = document.createElement('button');
        header.className = 'w-full px-3 py-2.5 bg-slate-50 dark:bg-dark-900 flex items-center justify-between font-extrabold text-xs text-slate-700 dark:text-slate-300 uppercase tracking-wider hover:bg-slate-100 dark:hover:bg-slate-800/80 transition';
        header.innerHTML = `
            <span class="flex items-center gap-2">
                <i data-lucide="${iconName}" class="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400 shrink-0"></i>
                <span>${title}</span>
            </span>
            <span class="section-chevron shrink-0"><i data-lucide="${isOpen ? 'chevron-up' : 'chevron-down'}" class="w-4 h-4 text-slate-400"></i></span>
        `;

        const body = document.createElement('div');
        body.className = `p-3 ${isOpen ? '' : 'hidden'}`;
        if (contentDiv) body.appendChild(contentDiv);

        header.addEventListener('click', () => {
            const isHidden = body.classList.contains('hidden');
            const chevron = header.querySelector('.section-chevron');
            if (isHidden) {
                body.classList.remove('hidden');
                this.sectionOpenState.set(title, true);
                if (chevron) chevron.innerHTML = '<i data-lucide="chevron-up" class="w-4 h-4 text-slate-400"></i>';
            } else {
                body.classList.add('hidden');
                this.sectionOpenState.set(title, false);
                if (chevron) chevron.innerHTML = '<i data-lucide="chevron-down" class="w-4 h-4 text-slate-400"></i>';
            }
            if (window.lucide) window.lucide.createIcons({ props: { scope: header } });
        });

        div.appendChild(header);
        div.appendChild(body);
        return div;
    }

    createGeometryControls(elem) {
        const grid = document.createElement('div');
        grid.className = 'grid grid-cols-2 gap-2 text-xs';
        grid.innerHTML = `
            <div>
                <label class="block text-slate-500 dark:text-slate-400 mb-1">پانی (mm):</label>
                <input type="number" value="${elem.width}" data-prop="width" class="w-full bg-slate-100 dark:bg-dark-950 border border-slate-300 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-900 dark:text-slate-200">
            </div>
            <div>
                <label class="block text-slate-500 dark:text-slate-400 mb-1">بەرزی (mm):</label>
                <input type="number" value="${elem.height}" data-prop="height" class="w-full bg-slate-100 dark:bg-dark-950 border border-slate-300 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-900 dark:text-slate-200">
            </div>
            <div>
                <label class="block text-slate-500 dark:text-slate-400 mb-1">خولانەوە (°):</label>
                <input type="number" value="${elem.rotation || 0}" data-prop="rotation" class="w-full bg-slate-100 dark:bg-dark-950 border border-slate-300 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-900 dark:text-slate-200">
            </div>
            <div>
                <label class="block text-slate-500 dark:text-slate-400 mb-1">ڕوونی (Opacity):</label>
                <input type="range" min="0" max="1" step="0.05" value="${elem.opacity ?? 1}" data-prop="opacity" class="w-full">
            </div>
        `;

        grid.querySelectorAll('input').forEach(input => {
            const handler = (e) => {
                const prop = e.target.dataset.prop;
                const val = parseFloat(e.target.value);
                state.updateElement(elem.id, { [prop]: val });
            };
            input.addEventListener('input', handler);
            input.addEventListener('change', handler);
        });

        return grid;
    }

    createTextControls(elem) {
        const div = document.createElement('div');
        div.className = 'space-y-3 text-xs';
        const isBold = elem.style.fontWeight === 700 || elem.style.fontWeight === 'bold';
        const isItalic = elem.style.fontStyle === 'italic';
        const isUnderline = elem.style.textDecoration === 'underline';

        div.innerHTML = `
            <div>
                <label class="block text-slate-500 dark:text-slate-400 mb-1 font-bold">دەقی ئەندام (Text Content):</label>
                <textarea data-content-text class="w-full h-24 bg-slate-100 dark:bg-dark-950 border border-slate-300 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-900 dark:text-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 font-sans" dir="auto" spellcheck="false" placeholder="دەقەکەت لێرە بنووسە...">${elem.content?.text || ''}</textarea>
            </div>

            <div>
                <label class="block text-slate-500 dark:text-slate-400 mb-1 font-bold">فۆنت (Font Family):</label>
                <select data-style="fontFamily" class="w-full bg-slate-100 dark:bg-dark-950 border border-slate-300 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-slate-900 dark:text-slate-200 font-bold">
                    <optgroup label="فۆنتە کوردی و عەرەبییەکان (Kurdish / Arabic)">
                        <option value="Vazirmatn" ${elem.style.fontFamily === 'Vazirmatn' ? 'selected' : ''}>Vazirmatn (سەرەکی)</option>
                        <option value="Noto Naskh Arabic" ${elem.style.fontFamily === 'Noto Naskh Arabic' ? 'selected' : ''}>Noto Naskh Arabic (نەسخ)</option>
                        <option value="Noto Sans Arabic" ${elem.style.fontFamily === 'Noto Sans Arabic' ? 'selected' : ''}>Noto Sans Arabic</option>
                        <option value="Tajawal" ${elem.style.fontFamily === 'Tajawal' ? 'selected' : ''}>Tajawal (تەجاوەل)</option>
                        <option value="Cairo" ${elem.style.fontFamily === 'Cairo' ? 'selected' : ''}>Cairo (قاهیرە)</option>
                        <option value="Amiri" ${elem.style.fontFamily === 'Amiri' ? 'selected' : ''}>Amiri (ئەمیری)</option>
                        <option value="Almarai" ${elem.style.fontFamily === 'Almarai' ? 'selected' : ''}>Almarai (مراعی)</option>
                        <option value="Changa" ${elem.style.fontFamily === 'Changa' ? 'selected' : ''}>Changa (شانگا)</option>
                        <option value="Lalezar" ${elem.style.fontFamily === 'Lalezar' ? 'selected' : ''}>Lalezar (لالەزار)</option>
                        <option value="Harmattan" ${elem.style.fontFamily === 'Harmattan' ? 'selected' : ''}>Harmattan</option>
                        <option value="Kufam" ${elem.style.fontFamily === 'Kufam' ? 'selected' : ''}>Kufam (کوفی)</option>
                        <option value="Readex Pro" ${elem.style.fontFamily === 'Readex Pro' ? 'selected' : ''}>Readex Pro</option>
                        <option value="Alexandria" ${elem.style.fontFamily === 'Alexandria' ? 'selected' : ''}>Alexandria</option>
                    </optgroup>
                    <optgroup label="فۆنتە ئینگلیزییەکان (English Fonts)">
                        <option value="Inter" ${elem.style.fontFamily === 'Inter' ? 'selected' : ''}>Inter (Modern)</option>
                        <option value="Roboto" ${elem.style.fontFamily === 'Roboto' ? 'selected' : ''}>Roboto</option>
                        <option value="Outfit" ${elem.style.fontFamily === 'Outfit' ? 'selected' : ''}>Outfit</option>
                        <option value="Poppins" ${elem.style.fontFamily === 'Poppins' ? 'selected' : ''}>Poppins</option>
                        <option value="Montserrat" ${elem.style.fontFamily === 'Montserrat' ? 'selected' : ''}>Montserrat</option>
                        <option value="Lato" ${elem.style.fontFamily === 'Lato' ? 'selected' : ''}>Lato</option>
                        <option value="Playfair Display" ${elem.style.fontFamily === 'Playfair Display' ? 'selected' : ''}>Playfair Display (Serif)</option>
                        <option value="Merriweather" ${elem.style.fontFamily === 'Merriweather' ? 'selected' : ''}>Merriweather</option>
                        <option value="Oswald" ${elem.style.fontFamily === 'Oswald' ? 'selected' : ''}>Oswald (Bold)</option>
                        <option value="Fira Code" ${elem.style.fontFamily === 'Fira Code' ? 'selected' : ''}>Fira Code (Monospace)</option>
                        <option value="Cinzel" ${elem.style.fontFamily === 'Cinzel' ? 'selected' : ''}>Cinzel (Elegant)</option>
                        <option value="Dancing Script" ${elem.style.fontFamily === 'Dancing Script' ? 'selected' : ''}>Dancing Script (Cursive)</option>
                        <option value="Syne" ${elem.style.fontFamily === 'Syne' ? 'selected' : ''}>Syne (Artistic)</option>
                    </optgroup>
                </select>
            </div>

            <!-- Formatting Toolbar: Bold, Italic, Underline (Icon-only) -->
            <div>
                <label class="block text-slate-500 dark:text-slate-400 mb-1 font-bold">دیزاینی دەق (Formatting):</label>
                <div class="grid grid-cols-3 gap-2">
                    <button id="btn-text-bold" title="Bold" class="py-1.5 rounded-xl border text-center font-black text-sm transition flex items-center justify-center ${isBold ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-100 dark:bg-dark-950 border-slate-300 dark:border-slate-800 text-slate-700 dark:text-slate-300'}">B</button>
                    <button id="btn-text-italic" title="Italic" class="py-1.5 rounded-xl border text-center italic font-bold text-sm transition flex items-center justify-center ${isItalic ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-100 dark:bg-dark-950 border-slate-300 dark:border-slate-800 text-slate-700 dark:text-slate-300'}">I</button>
                    <button id="btn-text-underline" title="Underline" class="py-1.5 rounded-xl border text-center underline font-bold text-sm transition flex items-center justify-center ${isUnderline ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-100 dark:bg-dark-950 border-slate-300 dark:border-slate-800 text-slate-700 dark:text-slate-300'}">U</button>
                </div>
            </div>

            <div class="flex items-center gap-2">
                <div class="flex-1">
                    <label class="block text-slate-500 dark:text-slate-400 mb-1 font-bold">قەبارە (pt):</label>
                    <input type="number" value="${elem.style.fontSize || 12}" data-style="fontSize" class="w-full bg-slate-100 dark:bg-dark-950 border border-slate-300 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-900 dark:text-slate-200">
                </div>
                <div>
                    <label class="block text-slate-500 dark:text-slate-400 mb-1 font-bold">ڕەنگ:</label>
                    <input type="color" value="${elem.style.color || '#000000'}" data-style="color" class="w-10 h-8 bg-transparent cursor-pointer rounded-lg">
                </div>
            </div>

            <div>
                <label class="block text-slate-500 dark:text-slate-400 mb-1 font-bold">شوێنی دەق (Alignment):</label>
                <div class="flex bg-slate-100 dark:bg-dark-950 border border-slate-300 dark:border-slate-800 rounded-xl p-1 gap-1">
                    <button data-align="right" class="flex-1 py-1 rounded-lg text-center font-bold ${elem.style.align === 'right' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-400'}">ڕاست</button>
                    <button data-align="center" class="flex-1 py-1 rounded-lg text-center font-bold ${elem.style.align === 'center' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-400'}">ناوەڕاست</button>
                    <button data-align="left" class="flex-1 py-1 rounded-lg text-center font-bold ${elem.style.align === 'left' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-400'}">چەپ</button>
                </div>
            </div>

            <div>
                <label class="block text-slate-500 dark:text-slate-400 mb-1 font-bold">ئاڕاستەی دەق (RTL / LTR):</label>
                <div class="flex bg-slate-100 dark:bg-dark-950 border border-slate-300 dark:border-slate-800 rounded-xl p-1 gap-1">
                    <button data-dir="rtl" class="flex-1 py-1 rounded-lg text-center font-bold ${elem.style.dir === 'rtl' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-400'}">RTL (ڕاست)</button>
                    <button data-dir="ltr" class="flex-1 py-1 rounded-lg text-center font-bold ${elem.style.dir === 'ltr' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-400'}">LTR (چەپ)</button>
                    <button data-dir="auto" class="flex-1 py-1 rounded-lg text-center font-bold ${elem.style.dir === 'auto' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-400'}">Auto</button>
                </div>
            </div>
        `;

        // Bind Bold, Italic, Underline Buttons
        const contentTextarea = div.querySelector('[data-content-text]');
        if (contentTextarea) {
            const updateHandler = (e) => {
                state.updateElement(elem.id, {
                    content: { ...elem.content, text: e.target.value }
                });
            };
            contentTextarea.addEventListener('input', updateHandler);
            contentTextarea.addEventListener('change', updateHandler);
        }

        const boldBtn = div.querySelector('#btn-text-bold');
        const italicBtn = div.querySelector('#btn-text-italic');
        const underlineBtn = div.querySelector('#btn-text-underline');

        if (boldBtn) {
            boldBtn.addEventListener('click', () => {
                const nextWeight = isBold ? 400 : 700;
                state.updateElement(elem.id, { style: { fontWeight: nextWeight } });
                this.renderInspector();
            });
        }

        if (italicBtn) {
            italicBtn.addEventListener('click', () => {
                const nextStyle = isItalic ? 'normal' : 'italic';
                state.updateElement(elem.id, { style: { fontStyle: nextStyle } });
                this.renderInspector();
            });
        }

        if (underlineBtn) {
            underlineBtn.addEventListener('click', () => {
                const nextDecoration = isUnderline ? 'none' : 'underline';
                state.updateElement(elem.id, { style: { textDecoration: nextDecoration } });
                this.renderInspector();
            });
        }

        // Real-time input listener to preserve all style properties cleanly (Issue #13, #14)
        div.querySelectorAll('[data-style]').forEach(ctrl => {
            const handler = (e) => {
                const prop = e.target.dataset.style;
                const val = e.target.type === 'number' ? parseFloat(e.target.value) : e.target.value;
                state.updateElement(elem.id, { style: { [prop]: val } });
            };
            ctrl.addEventListener('input', handler);
            ctrl.addEventListener('change', handler);
        });

        div.querySelectorAll('[data-align]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const alignVal = e.target.dataset.align;
                state.updateElement(elem.id, { style: { align: alignVal } });
                this.renderInspector();
            });
        });

        div.querySelectorAll('[data-dir]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const dirVal = e.target.dataset.dir;
                state.updateElement(elem.id, { style: { dir: dirVal } });
                this.renderInspector();
            });
        });

        return div;
    }

    createIconControls(elem) {
        const div = document.createElement('div');
        div.className = 'space-y-3 text-xs';
        const iconColor = elem.style.color || '#2563eb';
        const bgColor = elem.style.backgroundColor || 'transparent';

        div.innerHTML = `
            <div class="flex items-center gap-3">
                <div class="flex-1">
                    <label class="block text-slate-500 dark:text-slate-400 mb-1 font-bold">ڕەنگی ئایکۆن (Icon Color):</label>
                    <input type="color" value="${iconColor}" data-icon-style="color" class="w-full h-9 bg-transparent cursor-pointer rounded-lg">
                </div>
                <div class="flex-1">
                    <label class="block text-slate-500 dark:text-slate-400 mb-1 font-bold">ڕەنگی پاشبنەما (Fill):</label>
                    <input type="color" value="${bgColor === 'transparent' ? '#ffffff' : bgColor}" data-icon-style="backgroundColor" class="w-full h-9 bg-transparent cursor-pointer rounded-lg">
                </div>
            </div>
        `;

        div.querySelectorAll('[data-icon-style]').forEach(input => {
            const handler = (e) => {
                const prop = e.target.dataset.iconStyle;
                state.updateElement(elem.id, { style: { [prop]: e.target.value } });
            };
            input.addEventListener('input', handler);
            input.addEventListener('change', handler);
        });

        return div;
    }

    createImageControls(elem) {
        const div = document.createElement('div');
        div.className = 'space-y-3 text-xs';
        div.innerHTML = `
            <div>
                <label class="block text-slate-500 dark:text-slate-400 mb-1">شێوەی ماسک (Profile Mask):</label>
                <select data-img-style="maskShape" class="w-full bg-slate-100 dark:bg-dark-950 border border-slate-300 dark:border-slate-800 rounded-xl px-2.5 py-1.5 font-bold">
                    <option value="circle" ${elem.style.maskShape === 'circle' ? 'selected' : ''}>بازنەیی (Circle)</option>
                    <option value="rounded_rect" ${elem.style.maskShape === 'rounded_rect' ? 'selected' : ''}>چوارگۆشەیی نەرم (Rounded Rect)</option>
                    <option value="hexagon" ${elem.style.maskShape === 'hexagon' ? 'selected' : ''}>شەشگۆشە (Hexagon)</option>
                    <option value="octagon" ${elem.style.maskShape === 'octagon' ? 'selected' : ''}>هەشتگۆشە (Octagon)</option>
                    <option value="diamond" ${elem.style.maskShape === 'diamond' ? 'selected' : ''}>ئەڵماس (Diamond)</option>
                </select>
            </div>
            <div>
                <label class="block text-slate-500 dark:text-slate-400 mb-1.5 font-bold">هەڵبژاردنی وێنەی ئامادەکراو (Stock Avatars):</label>
                <div class="grid grid-cols-4 gap-2" id="stock-avatars-grid">
                    ${['profile1.png', 'profile2.png', 'profile3.png', 'profile4.png'].map(imgName => {
                        const avatarPath = `assets/images/${imgName}`;
                        const isSelected = elem.content?.src === avatarPath;
                        return `
                            <div data-avatar="${avatarPath}" class="avatar-option p-1 border-2 ${isSelected ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950' : 'border-slate-200 dark:border-slate-800'} hover:border-indigo-500 rounded-xl cursor-pointer transition flex items-center justify-center h-14 bg-slate-100 dark:bg-dark-950 overflow-hidden">
                                <img src="${avatarPath}" alt="${imgName}" class="w-full h-full object-cover rounded-lg" onerror="this.onerror=null; this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'40\\' height=\\'40\\' viewBox=\\'0 0 24 24\\' fill=\\'none\\' stroke=\\'%236366f1\\' stroke-width=\\'2\\'><path d=\\'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2\\'/><circle cx=\\'12\\' cy=\\'7\\' r=\\'4\\'/></svg>';">
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>

            <div>
                <label class="block text-slate-500 dark:text-slate-400 mb-1">یان بارکردنی وێنەی تایبەتی (Custom Upload):</label>
                <button id="btn-upload-image-replace" class="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center justify-center gap-2">
                    <i data-lucide="upload" class="w-4 h-4"></i>
                    <span>بارکردنی وێنە لە ئامێرەکەت</span>
                </button>
                <input type="file" id="input-replace-file" accept="image/*" class="hidden">
            </div>
        `;

        div.querySelectorAll('.avatar-option').forEach(option => {
            option.addEventListener('click', () => {
                const avatarPath = option.dataset.avatar;
                state.updateElement(elem.id, { content: { src: avatarPath } });
                this.renderInspector();
            });
        });

        div.querySelector('[data-img-style="maskShape"]').addEventListener('change', (e) => {
            state.updateElement(elem.id, { style: { maskShape: e.target.value } });
        });

        const replaceBtn = div.querySelector('#btn-upload-image-replace');
        const replaceInput = div.querySelector('#input-replace-file');
        if (replaceBtn && replaceInput) {
            replaceBtn.addEventListener('click', () => replaceInput.click());
            replaceInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (evt) => {
                        state.updateElement(elem.id, { content: { src: evt.target.result } });
                    };
                    reader.readAsDataURL(file);
                }
            });
        }

        return div;
    }

    createShapeControls(elem) {
        const div = document.createElement('div');
        div.className = 'space-y-3 text-xs';
        const fillType = elem.style.fillType || 'solid';
        const startColor = elem.style.gradientColorStart || elem.style.backgroundColor || '#3b82f6';
        const endColor = elem.style.gradientColorEnd || '#9333ea';
        const startOpacity = elem.style.gradientStartOpacity ?? 1;
        const endOpacity = elem.style.gradientEndOpacity ?? 1;
        const angle = elem.style.gradientAngle || 90;

        div.innerHTML = `
            <div>
                <label class="block text-slate-500 dark:text-slate-400 mb-1 font-bold">جۆری پڕکردنەوە (Fill Type):</label>
                <select data-shape-style="fillType" class="w-full bg-slate-100 dark:bg-dark-950 border border-slate-300 dark:border-slate-800 rounded-xl px-2.5 py-1.5 font-bold">
                    <option value="solid" ${fillType === 'solid' ? 'selected' : ''}>ڕەنگی یەکگرتوو (Solid Color)</option>
                    <option value="gradient_linear" ${fillType === 'gradient_linear' ? 'selected' : ''}>گڕادیانی ڕاستەوخۆ (Linear Gradient)</option>
                    <option value="gradient_radial" ${fillType === 'gradient_radial' ? 'selected' : ''}>گڕادیانی بازنەیی (Radial Gradient)</option>
                    <option value="texture" ${fillType === 'texture' ? 'selected' : ''}>وێنە / تێکستچەر (Image Texture)</option>
                </select>
            </div>

            ${fillType === 'texture' ? `
                <div class="space-y-2 pt-1 border-t border-slate-200 dark:border-slate-800">
                    <label class="block text-slate-500 dark:text-slate-400 mb-1 font-bold">وێنەی پاشبنەما (Texture Image):</label>
                    <button id="btn-upload-texture" class="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center justify-center gap-2">
                        <i data-lucide="image" class="w-4 h-4"></i>
                        <span>بارکردنی تێکستچەر</span>
                    </button>
                    <input type="file" id="input-texture-file" accept="image/*" class="hidden">
                    ${elem.style.textureUrl ? `<p class="text-[10px] text-emerald-600 font-bold">تێکستچەر باریوووە</p>` : ''}
                </div>
            ` : `
                <div class="space-y-2.5">
                    <div class="flex items-center gap-2">
                        <div class="flex-1">
                            <label class="block text-slate-500 dark:text-slate-400 mb-1">ڕەنگی 1 (Start Color):</label>
                            <input type="color" value="${startColor}" data-shape-style="gradientColorStart" class="w-full h-8 bg-transparent cursor-pointer rounded-lg">
                        </div>
                        <div class="w-24">
                            <label class="block text-slate-500 dark:text-slate-400 mb-1">ڕوونی: ${Math.round(startOpacity * 100)}%</label>
                            <input type="range" min="0" max="1" step="0.05" value="${startOpacity}" data-shape-style="gradientStartOpacity" class="w-full">
                        </div>
                    </div>

                    ${fillType !== 'solid' ? `
                        <div class="flex items-center gap-2">
                            <div class="flex-1">
                                <label class="block text-slate-500 dark:text-slate-400 mb-1">ڕەنگی 2 (End Color):</label>
                                <input type="color" value="${endColor}" data-shape-style="gradientColorEnd" class="w-full h-8 bg-transparent cursor-pointer rounded-lg">
                            </div>
                            <div class="w-24">
                                <label class="block text-slate-500 dark:text-slate-400 mb-1">ڕوونی: ${Math.round(endOpacity * 100)}%</label>
                                <input type="range" min="0" max="1" step="0.05" value="${endOpacity}" data-shape-style="gradientEndOpacity" class="w-full">
                            </div>
                        </div>
                    ` : ''}

                    ${fillType === 'gradient_linear' ? `
                        <div class="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                            <div class="flex items-center justify-between">
                                <label class="block text-slate-500 dark:text-slate-400 font-bold">گۆشەی گڕادیان (Angle):</label>
                                <span class="font-mono font-bold text-indigo-600 dark:text-indigo-400">${angle}°</span>
                            </div>
                            <input type="range" min="0" max="360" step="5" value="${angle}" data-shape-style="gradientAngle" class="w-full">
                            <div class="grid grid-cols-4 gap-1 pt-1">
                                <button data-angle="90" class="py-1 rounded bg-slate-100 dark:bg-dark-950 text-[10px] font-bold">90° (ڕاست)</button>
                                <button data-angle="180" class="py-1 rounded bg-slate-100 dark:bg-dark-950 text-[10px] font-bold">180° (خوار)</button>
                                <button data-angle="0" class="py-1 rounded bg-slate-100 dark:bg-dark-950 text-[10px] font-bold">0° (سەر)</button>
                                <button data-angle="135" class="py-1 rounded bg-slate-100 dark:bg-dark-950 text-[10px] font-bold">135° (لار)</button>
                            </div>
                        </div>
                    ` : ''}
                </div>
            `}
        `;

        div.querySelectorAll('[data-shape-style]').forEach(ctrl => {
            const handler = (e) => {
                const prop = e.target.dataset.shapeStyle;
                let val = e.target.value;
                if (e.target.type === 'range') val = parseFloat(val);
                state.updateElement(elem.id, {
                    style: {
                        [prop]: val,
                        // Ensure backgroundColor matches gradientColorStart for solid compatibility
                        ...(prop === 'gradientColorStart' ? { backgroundColor: val } : {})
                    }
                });
                if (prop === 'fillType') {
                    this.renderInspector();
                }
            };
            ctrl.addEventListener('input', handler);
            ctrl.addEventListener('change', handler);
        });

        div.querySelectorAll('[data-angle]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const ang = parseInt(e.target.dataset.angle);
                state.updateElement(elem.id, { style: { gradientAngle: ang } });
                this.renderInspector();
            });
        });

        const textureBtn = div.querySelector('#btn-upload-texture');
        const textureInput = div.querySelector('#input-texture-file');
        if (textureBtn && textureInput) {
            textureBtn.addEventListener('click', () => textureInput.click());
            textureInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (evt) => {
                        state.updateElement(elem.id, { style: { textureUrl: evt.target.result } });
                        this.renderInspector();
                    };
                    reader.readAsDataURL(file);
                }
            });
        }

        return div;
    }

    createBorderAndShadowControls(elem) {
        const div = document.createElement('div');
        div.className = 'space-y-3 text-xs';
        div.innerHTML = `
            <div class="grid grid-cols-2 gap-2">
                <div>
                    <label class="block text-slate-500 dark:text-slate-400 mb-1">ئەستووری چوارچێوە (px):</label>
                    <input type="number" value="${elem.style.borderWidth || 0}" data-style="borderWidth" class="w-full bg-slate-100 dark:bg-dark-950 border border-slate-300 dark:border-slate-800 rounded-lg px-2.5 py-1.5">
                </div>
                <div>
                    <label class="block text-slate-500 dark:text-slate-400 mb-1">ڕەنگی چوارچێوە:</label>
                    <input type="color" value="${elem.style.borderColor || '#000000'}" data-style="borderColor" class="w-full h-8 bg-transparent cursor-pointer rounded-lg">
                </div>
            </div>

            <div class="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <label class="block font-bold text-slate-700 dark:text-slate-300">سێبەر (Drop Shadow):</label>
                <div class="grid grid-cols-2 gap-2">
                    <div>
                        <label class="block text-slate-500 dark:text-slate-400 mb-1">تاری سێبەر (Blur):</label>
                        <input type="number" min="0" max="50" value="${elem.style.shadowBlur || 0}" data-style="shadowBlur" class="w-full bg-slate-100 dark:bg-dark-950 border border-slate-300 dark:border-slate-800 rounded-lg px-2.5 py-1.5">
                    </div>
                    <div>
                        <label class="block text-slate-500 dark:text-slate-400 mb-1">ڕەنگی سێبەر:</label>
                        <input type="color" value="${elem.style.shadowColor || '#000000'}" data-style="shadowColor" class="w-full h-8 bg-transparent cursor-pointer rounded-lg">
                    </div>
                    <div>
                        <label class="block text-slate-500 dark:text-slate-400 mb-1">لای X (Offset X):</label>
                        <input type="number" value="${elem.style.shadowOffsetX || 0}" data-style="shadowOffsetX" class="w-full bg-slate-100 dark:bg-dark-950 border border-slate-300 dark:border-slate-800 rounded-lg px-2.5 py-1.5">
                    </div>
                    <div>
                        <label class="block text-slate-500 dark:text-slate-400 mb-1">لای Y (Offset Y):</label>
                        <input type="number" value="${elem.style.shadowOffsetY || 4}" data-style="shadowOffsetY" class="w-full bg-slate-100 dark:bg-dark-950 border border-slate-300 dark:border-slate-800 rounded-lg px-2.5 py-1.5">
                    </div>
                </div>
            </div>
        `;

        div.querySelectorAll('[data-style]').forEach(ctrl => {
            const handler = (e) => {
                const prop = e.target.dataset.style;
                const val = e.target.type === 'number' ? parseFloat(e.target.value) : e.target.value;
                state.updateElement(elem.id, { style: { [prop]: val } });
            };
            ctrl.addEventListener('input', handler);
            ctrl.addEventListener('change', handler);
        });

        return div;
    }

    createLayerControls(elem) {
        const div = document.createElement('div');
        div.className = 'grid grid-cols-2 gap-2 text-xs';
        div.innerHTML = `
            <button data-reorder="to_front" class="p-2 bg-slate-100 dark:bg-dark-950 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-800 rounded-lg font-bold">هێنان بۆ پێشەوە</button>
            <button data-reorder="to_back" class="p-2 bg-slate-100 dark:bg-dark-950 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-800 rounded-lg font-bold">بردن بۆ دواوە</button>
        `;

        div.querySelectorAll('[data-reorder]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                state.reorderElement(elem.id, e.target.dataset.reorder);
            });
        });

        return div;
    }
}

const propertyInspector = new PropertyInspector();
