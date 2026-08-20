/**
 * panels/assets.js
 * Elements & Palette Library Panel:
 * EN / KU Language Switcher, Profile Image Masks, and Geometric Shape Presets.
 */
class AssetsPanel {
    constructor() {
        this.containerEl = null;
        this.currentLang = 'KU'; // 'KU' | 'EN'
    }

    mount() {
        events.on('panel:tab_change', ({ tab }) => {
            if (tab === 'elements' || tab === 'text') {
                this.renderPanel(tab);
            }
        });
    }

    renderPanel(tab = 'elements') {
        const titleEl = document.getElementById('panel-title');
        if (titleEl) titleEl.textContent = tab === 'text' ? 'دەقەکان (Text)' : 'توخمەکان (Elements)';

        this.containerEl = document.getElementById('panel-content');
        if (!this.containerEl) return;

        this.containerEl.innerHTML = '';
        const wrapper = document.createElement('div');
        wrapper.className = 'space-y-4';

        // EN / KU Language Switcher Bar (Issue #20)
        const langBar = document.createElement('div');
        langBar.className = 'flex items-center justify-between bg-slate-100 dark:bg-dark-900 border border-slate-200 dark:border-slate-800 p-1.5 rounded-xl text-xs font-bold';
        langBar.innerHTML = `
            <span class="text-slate-500 px-2">زمانی توخمەکان:</span>
            <div class="flex gap-1">
                <button id="btn-lang-ku" class="px-3 py-1 rounded-lg transition ${this.currentLang === 'KU' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-400'}">کوردی (KU)</button>
                <button id="btn-lang-en" class="px-3 py-1 rounded-lg transition ${this.currentLang === 'EN' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-400'}">English (EN)</button>
            </div>
        `;

        langBar.querySelector('#btn-lang-ku').addEventListener('click', () => {
            this.currentLang = 'KU';
            this.renderPanel(tab);
        });

        langBar.querySelector('#btn-lang-en').addEventListener('click', () => {
            this.currentLang = 'EN';
            this.renderPanel(tab);
        });

        wrapper.appendChild(langBar);

        if (tab === 'text') {
            const grid = document.createElement('div');
            grid.className = 'grid grid-cols-1 gap-2.5';
            this.renderTextPresets(grid);
            wrapper.appendChild(grid);
        } else {
            // Profile Image Palette Section (TOP POSITION)
            const profileGrid = document.createElement('div');
            profileGrid.className = 'grid grid-cols-3 gap-2';
            this.renderProfilePresets(profileGrid);
            const profileAccordion = this.createAccordionSection('وێنەی پڕۆفایل (Profile Image Masks)', profileGrid, true);
            wrapper.appendChild(profileAccordion);

            // Shape Presets Palette Section
            const shapeGrid = document.createElement('div');
            shapeGrid.className = 'grid grid-cols-3 gap-2';
            this.renderShapePresets(shapeGrid);
            const shapeAccordion = this.createAccordionSection('شێوە ئەندازەیییەکان (Geometric Shapes)', shapeGrid, true);
            wrapper.appendChild(shapeAccordion);

            // Icons Library Section
            const iconGrid = document.createElement('div');
            iconGrid.className = 'grid grid-cols-4 gap-2';
            this.renderIconPresets(iconGrid);
            const iconAccordion = this.createAccordionSection('ئایکۆنەکان (Icons Library)', iconGrid, true);
            wrapper.appendChild(iconAccordion);

            // Frames & Borders Section
            const frameGrid = document.createElement('div');
            frameGrid.className = 'grid grid-cols-3 gap-2';
            this.renderFramePresets(frameGrid);
            const frameAccordion = this.createAccordionSection('چوارچێوەکان (Frames & Borders)', frameGrid, true);
            wrapper.appendChild(frameAccordion);
        }

        this.containerEl.appendChild(wrapper);

        if (window.lucide) {
            window.lucide.createIcons({ props: { scope: this.containerEl } });
        }
    }

    renderIconPresets(containerGrid) {
        const icons = [
            { name: 'user', title: 'بەکارهێنەر' },
            { name: 'phone', title: 'تەلەفۆن' },
            { name: 'mail', title: 'ئیمەیڵ' },
            { name: 'map-pin', title: 'شوێن' },
            { name: 'briefcase', title: 'کار' },
            { name: 'graduation-cap', title: 'خوێندن' },
            { name: 'globe', title: 'ماڵپەڕ' },
            { name: 'award', title: 'خەڵات' },
            { name: 'star', title: 'ئەستێرە' },
            { name: 'code', title: 'کۆد' },
            { name: 'cpu', title: 'تەکنەلۆژیا' },
            { name: 'shield', title: 'پاراستن' },
            { name: 'sparkles', title: 'بریقەدار' },
            { name: 'heart', title: 'دڵ' },
            { name: 'check-circle', title: 'ڕاست' },
            { name: 'clock', title: 'کات' },
            { name: 'calendar', title: 'بەروار' },
            { name: 'lock', title: 'کلیل' },
            { name: 'layers', title: 'تایەکان' },
            { name: 'palette', title: 'ڕەنگ' },
            { name: 'terminal', title: 'ترمیناڵ' },
            { name: 'wrench', title: 'ئامراز' },
            { name: 'send', title: 'ناردن' },
            { name: 'camera', title: 'کامێرا' },
            { name: 'music', title: 'مۆسیقا' },
            { name: 'video', title: 'ڤیدیۆ' },
            { name: 'zap', title: 'وزە' },
            { name: 'book', title: 'کتێب' },
            { name: 'feather', title: 'پەڕ' },
            { name: 'target', title: 'ئامانج' },
            { name: 'file-text', title: 'پەڕگە' },
            { name: 'share-2', title: 'بەشکردن' }
        ];

        icons.forEach(i => {
            const card = document.createElement('div');
            card.className = 'p-2 bg-white dark:bg-dark-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 rounded-xl text-center cursor-pointer transition flex flex-col items-center gap-1 group shadow-sm';
            card.innerHTML = `
                <i data-lucide="${i.name}" class="w-5 h-5 text-indigo-500 group-hover:scale-110 transition-transform"></i>
                <span class="font-bold text-[9px] text-slate-700 dark:text-slate-300 group-hover:text-indigo-600 truncate w-full">${i.title}</span>
            `;

            card.addEventListener('click', () => {
                state.addElement(createElement('icon', {
                    x: 45,
                    y: 50,
                    width: 12,
                    height: 12,
                    content: { iconName: i.name },
                    style: { color: '#3b82f6' }
                }));
            });

            containerGrid.appendChild(card);
        });
    }

    renderShapePresets(containerGrid) {
        const shapes = [
            { shape: 'rectangle', title: 'لاکێشە (Rectangle)' },
            { shape: 'square', title: 'چوارگۆشە (Square)' },
            { shape: 'circle', title: 'بازنە' },
            { shape: 'triangle', title: 'سێگۆشە' },
            { shape: 'arrow_right', title: 'تیر (ڕاست)' },
            { shape: 'arrow_left', title: 'تیر (چەپ)' },
            { shape: 'star_5', title: 'ئەستێرە (5 پۆینت)' },
            { shape: 'star_8', title: 'ئەستێرە (8 پۆینت)' },
            { shape: 'diamond', title: 'ئەڵماس' },
            { shape: 'heart', title: 'دڵ (Heart)' },
            { shape: 'crescent', title: 'مانگ' },
            { shape: 'parallelogram', title: 'مەتەوازی' },
            { shape: 'hexagon', title: 'شەشگۆشە' },
            { shape: 'octagon', title: 'هەشتگۆشە' },
            { shape: 'pentagon', title: 'پێنجگۆشە' },
            { shape: 'cross', title: 'خاچ (Cross)' },
            { shape: 'shield', title: 'قەڵغان' },
            { shape: 'pill', title: 'کەپسول' },
            { shape: 'speech_bubble', title: 'دەق (Bubble)' },
            { shape: 'trapezoid', title: 'شێوە لار' },
            { shape: 'teardrop', title: 'دلۆپە' },
            { shape: 'badge', title: 'باج (Ribbon)' },
            { shape: 'lightning', title: 'بروسکە' },
            { shape: 'cloud', title: 'هەور (Cloud)' },
            { shape: 'sun', title: 'خۆر (Sunburst)' }
        ];

        shapes.forEach(s => {
            const card = document.createElement('div');
            card.className = 'p-2.5 bg-white dark:bg-dark-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 rounded-xl text-center cursor-pointer transition flex flex-col items-center gap-1.5 group shadow-sm';
            card.innerHTML = `
                <div class="group-hover:scale-110 transition-transform">${this.getMiniShapeSvg(s.shape)}</div>
                <span class="font-bold text-[10px] text-slate-700 dark:text-slate-300 group-hover:text-indigo-600 truncate w-full">${s.title}</span>
            `;

            card.addEventListener('click', () => {
                const isRect = s.shape === 'rectangle';
                state.addElement(createElement('shape', {
                    x: 40,
                    y: 50,
                    width: isRect ? 75 : 45,
                    height: isRect ? 40 : 45,
                    style: { shapeType: s.shape, backgroundColor: '#6366f1' },
                    modifierPoint: { x: isRect ? 25 : 50, y: 50 }
                }));
            });

            containerGrid.appendChild(card);
        });
    }

    renderFramePresets(containerGrid) {
        const frames = [
            { shape: 'border_classic', title: 'کلاسیک' },
            { shape: 'border_rounded', title: 'چوارچێوەی نەرم' },
            { shape: 'border_dual', title: 'دوانەیی (Dual)' },
            { shape: 'border_brackets', title: 'کەوانەیی (Brackets)' },
            { shape: 'border_notch', title: 'ددانەیی (Notch)' },
            { shape: 'border_thick_thin', title: 'ئەستوور-باریک' }
        ];

        frames.forEach(f => {
            const card = document.createElement('div');
            card.className = 'p-2.5 bg-white dark:bg-dark-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 rounded-xl text-center cursor-pointer transition flex flex-col items-center gap-1.5 group shadow-sm';
            card.innerHTML = `
                <div class="group-hover:scale-110 transition-transform">${this.getMiniShapeSvg(f.shape)}</div>
                <span class="font-bold text-[10px] text-slate-700 dark:text-slate-300 group-hover:text-indigo-600 truncate w-full">${f.title}</span>
            `;

            card.addEventListener('click', () => {
                state.addElement(createElement('shape', {
                    x: 30,
                    y: 40,
                    width: 60,
                    height: 60,
                    style: { shapeType: f.shape, backgroundColor: '#3b82f6' }
                }));
            });

            containerGrid.appendChild(card);
        });
    }

    getMiniShapeSvg(shapeType) {
        let d = 'M 0 0 L 100 0 L 100 100 L 0 100 Z';
        let hollow = false;
        switch(shapeType) {
            case 'circle': return `<svg width="22" height="22" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#6366f1"/></svg>`;
            case 'rectangle': return `<svg width="26" height="18" viewBox="0 0 100 65"><rect x="0" y="0" width="100" height="65" rx="14" ry="14" fill="#6366f1"/></svg>`;
            case 'square': return `<svg width="22" height="22" viewBox="0 0 100 100"><rect x="5" y="5" width="90" height="90" rx="16" ry="16" fill="#6366f1"/></svg>`;
            case 'triangle': d = 'M 50 0 L 100 100 L 0 100 Z'; break;
            case 'arrow_right': d = 'M 0 30 L 60 30 L 60 0 L 100 50 L 60 100 L 60 70 L 0 70 Z'; break;
            case 'arrow_left': d = 'M 100 30 L 40 30 L 40 0 L 0 50 L 40 100 L 40 70 L 100 70 Z'; break;
            case 'diamond': d = 'M 50 0 L 100 50 L 50 100 L 0 50 Z'; break;
            case 'heart': d = 'M 50 25 C 50 10, 20 -5, 5 20 C -12 48, 50 95, 50 95 C 50 95, 112 48, 95 20 C 80 -5, 50 10, 50 25 Z'; break;
            case 'crescent': d = 'M 50 5 A 45 45 0 1 1 50 95 A 30 45 0 1 0 50 5 Z'; break;
            case 'parallelogram': d = 'M 25 0 L 100 0 L 75 100 L 0 100 Z'; break;
            case 'hexagon': d = 'M 25 0 L 75 0 L 100 50 L 75 100 L 25 100 L 0 50 Z'; break;
            case 'octagon': d = 'M 30 0 L 70 0 L 100 30 L 100 70 L 70 100 L 30 100 L 0 70 L 0 30 Z'; break;
            case 'pentagon': d = 'M 50 0 L 100 38 L 81 100 L 19 100 L 0 38 Z'; break;
            case 'cross': d = 'M 35 0 L 65 0 L 65 35 L 100 35 L 100 65 L 65 65 L 65 100 L 35 100 L 35 65 L 0 65 L 0 35 L 35 35 Z'; break;
            case 'shield': d = 'M 0 0 L 100 0 L 100 60 C 100 85, 50 100, 50 100 C 50 100, 0 85, 0 60 Z'; break;
            case 'pill': d = 'M 25 0 L 75 0 A 50 50 0 0 1 75 100 L 25 100 A 50 50 0 0 1 25 0 Z'; break;
            case 'speech_bubble': d = 'M 0 0 L 100 0 L 100 75 L 45 75 L 20 100 L 25 75 L 0 75 Z'; break;
            case 'trapezoid': d = 'M 20 0 L 80 0 L 100 100 L 0 100 Z'; break;
            case 'teardrop': d = 'M 50 0 C 80 40, 100 60, 100 75 C 100 90, 78 100, 50 100 C 22 100, 0 90, 0 75 C 0 60, 20 40, 50 0 Z'; break;
            case 'badge':
            case 'ribbon': d = 'M 0 0 L 100 0 L 100 100 L 50 75 L 0 100 Z'; break;
            case 'lightning': d = 'M 55 0 L 10 55 L 45 55 L 35 100 L 90 45 L 55 45 Z'; break;
            case 'cloud': d = 'M 20 70 C 10 70 0 60 0 45 C 0 32 10 22 25 20 C 30 8 45 0 60 0 C 75 0 90 10 95 25 C 105 28 110 40 105 52 C 100 65 90 70 75 70 Z'; break;
            case 'sun': d = 'M 50 0 L 60 30 L 90 10 L 70 40 L 100 50 L 70 60 L 90 90 L 60 70 L 50 100 L 40 70 L 10 90 L 30 60 L 0 50 L 30 40 L 10 10 L 40 30 Z'; break;
            case 'star_5':
            case 'star': d = 'M 50 0 L 63 38 L 100 38 L 69 62 L 81 100 L 50 75 L 19 100 L 31 62 L 0 38 L 37 38 Z'; break;
            case 'star_8': d = 'M 50 0 L 62 20 L 85 15 L 80 38 L 100 50 L 80 62 L 85 85 L 62 80 L 50 100 L 38 80 L 15 85 L 20 62 L 0 50 L 20 38 L 15 15 L 38 20 Z'; break;
            case 'border_classic': d = 'M 0 0 L 100 0 L 100 100 L 0 100 Z M 10 10 L 10 90 L 90 90 L 90 10 Z'; hollow = true; break;
            case 'border_rounded': d = 'M 10 0 L 90 0 A 10 10 0 0 1 100 10 L 100 90 A 10 10 0 0 1 90 100 L 10 100 A 10 10 0 0 1 0 90 L 0 10 A 10 10 0 0 1 10 0 Z M 18 10 L 82 10 L 82 90 L 18 90 Z'; hollow = true; break;
            case 'border_dual': d = 'M 0 0 L 100 0 L 100 100 L 0 100 Z M 5 5 L 95 5 L 95 95 L 5 95 Z M 12 12 L 88 12 L 88 88 L 12 88 Z'; hollow = true; break;
            case 'border_brackets': d = 'M 0 0 L 35 0 L 35 8 L 8 8 L 8 35 L 0 35 Z M 65 0 L 100 0 L 100 35 L 92 35 L 92 8 L 65 8 Z M 0 65 L 8 65 L 8 92 L 35 92 L 35 100 L 0 100 Z M 92 65 L 100 65 L 100 100 L 65 100 L 65 92 L 92 92 Z'; hollow = true; break;
            case 'border_notch': d = 'M 20 0 L 80 0 L 100 20 L 100 80 L 80 100 L 20 100 L 0 80 L 0 20 Z M 22 8 L 8 22 L 8 78 L 22 92 L 78 92 L 92 78 L 92 22 L 78 8 Z'; hollow = true; break;
            case 'border_thick_thin': d = 'M 0 0 L 100 0 L 100 100 L 0 100 Z M 10 10 L 90 10 L 90 90 L 10 90 Z M 15 15 L 85 15 L 85 85 L 15 85 Z'; hollow = true; break;
        }
        return `<svg width="22" height="22" viewBox="0 0 100 100"><path d="${d}" fill="#6366f1" ${hollow ? 'fill-rule="evenodd"' : ''}/></svg>`;
    }

    renderTextPresets(containerGrid) {
        const isEN = this.currentLang === 'EN';
        const dir = isEN ? 'ltr' : 'rtl';
        const align = isEN ? 'left' : 'right';
        const font = isEN ? 'Inter' : 'Vazirmatn';

        const presets = isEN ? [
            { type: 'heading', title: 'Main Heading', text: 'CURRICULUM VITAE', size: 24, weight: 800 },
            { type: 'heading', title: 'Section Title', text: 'WORK EXPERIENCE', size: 16, weight: 700 },
            { type: 'text', title: 'Body Text', text: 'Write professional achievements and responsibilities here...', size: 11, weight: 400 },
            { type: 'text', title: 'Bullet List', text: '• Key Achievement 1\n• Key Achievement 2\n• Key Achievement 3', size: 11, weight: 400 }
        ] : [
            { type: 'heading', title: 'سەردێڕی سەرەکی', text: 'سەردێڕی سەرەکی', size: 22, weight: 800 },
            { type: 'heading', title: 'سەردێڕی بڕگە', text: 'ئەزموونی کاری', size: 16, weight: 700 },
            { type: 'text', title: 'دەقی ڕستە', text: 'لێرە دەقی دڵخوازی خۆت بنووسە...', size: 11, weight: 400 },
            { type: 'text', title: 'لیست / خاڵەکان', text: '• دەستکەوتی یەکەم\n• دەستکەوتی دووەم\n• دەستکەوتی سێیەم', size: 11, weight: 400 }
        ];

        presets.forEach(p => {
            const btn = document.createElement('button');
            btn.className = `p-3 bg-white dark:bg-dark-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 rounded-xl text-${align} transition flex items-center justify-between group shadow-sm`;
            btn.innerHTML = `
                <div>
                    <span class="font-bold text-xs text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 block">${p.title}</span>
                    <span class="text-[10px] text-slate-500 dark:text-slate-400">${p.size}pt (${dir.toUpperCase()})</span>
                </div>
                <i data-lucide="plus" class="w-4 h-4 text-slate-400 group-hover:text-indigo-500"></i>
            `;

            btn.addEventListener('click', () => {
                const posX = isEN ? 15 : 25;
                state.addElement(createElement(p.type, {
                    x: posX,
                    y: 40,
                    style: { fontFamily: font, fontSize: p.size, fontWeight: p.weight, dir: dir, align: align },
                    content: { text: p.text }
                }));
            });

            containerGrid.appendChild(btn);
        });
    }

    renderProfilePresets(containerGrid) {
        const masks = [
            { mask: 'circle', title: 'بازنەیی (Circle)', icon: 'circle' },
            { mask: 'rounded_rect', title: 'چوارگۆشە (Square)', icon: 'square' },
            { mask: 'hexagon', title: 'شەشگۆشە (Hexagon)', icon: 'hexagon' },
            { mask: 'octagon', title: 'هەشتگۆشە (Octagon)', icon: 'octagon' },
            { mask: 'shield', title: 'قەڵغان (Shield)', icon: 'shield' },
            { mask: 'diamond', title: 'ئەڵماس (Rhombus)', icon: 'diamond' }
        ];

        masks.forEach(m => {
            const card = document.createElement('div');
            card.className = 'p-2.5 bg-white dark:bg-dark-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 rounded-xl text-center cursor-pointer transition flex flex-col items-center gap-1.5 group shadow-sm';
            card.innerHTML = `
                <i data-lucide="${m.icon}" class="w-5 h-5 text-indigo-500"></i>
                <span class="font-bold text-[10px] text-slate-700 dark:text-slate-300 group-hover:text-indigo-600">${m.title}</span>
            `;

            card.addEventListener('click', () => {
                state.addElement(createElement('image', {
                    x: 35,
                    y: 45,
                    width: 40,
                    height: 40,
                    style: { maskShape: m.mask }
                }));
            });

            containerGrid.appendChild(card);
        });
    }

    createAccordionSection(title, contentGrid, isOpenDefault = true) {
        const section = document.createElement('div');
        section.className = 'border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden mb-3';

        const header = document.createElement('button');
        header.className = 'w-full px-3 py-2.5 bg-slate-50 dark:bg-dark-900 flex items-center justify-between font-bold text-xs text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition';
        header.innerHTML = `
            <span>${title}</span>
            <i data-lucide="${isOpenDefault ? 'chevron-up' : 'chevron-down'}" class="w-4 h-4 text-slate-400"></i>
        `;

        const body = document.createElement('div');
        body.className = `p-3 ${isOpenDefault ? '' : 'hidden'}`;
        body.appendChild(contentGrid);

        header.addEventListener('click', () => {
            const isHidden = body.classList.contains('hidden');
            if (isHidden) {
                body.classList.remove('hidden');
                header.querySelector('i').setAttribute('data-lucide', 'chevron-up');
            } else {
                body.classList.add('hidden');
                header.querySelector('i').setAttribute('data-lucide', 'chevron-down');
            }
            if (window.lucide) window.lucide.createIcons({ props: { scope: header } });
        });

        section.appendChild(header);
        section.appendChild(body);
        return section;
    }
}

const assetsPanel = new AssetsPanel();
