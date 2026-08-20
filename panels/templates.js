/**
 * panels/templates.js
 * Template Picker & Management Panel:
 * Vertical Portrait Aspect Cards, Image Thumbnail Loader, JSON Template Export & Import system.
 */
class TemplatePanel {
    constructor() {
        this.containerEl = null;
        this.currentLang = state.documentLanguage || 'KU';
        this.templatesList = [];

        events.on('language_change', ({ lang }) => {
            this.currentLang = lang;
            this.loadSavedTemplates();
        });
        this.loadSavedTemplates();
    }

    loadSavedTemplates() {
        // List is rebuilt inside renderPanel() — just trigger a render
        this.renderPanel();
    }

    exportCurrentTemplateJSON() {
        const docJSON = state.document.toJSON();
        const tplObj = {
            id: `custom_${Date.now()}`,
            name: state.document.metadata.title || 'Custom Template',
            description: 'Custom Exported Template from Didar CV Builder',
            category: 'custom',
            pageSize: docJSON.settings.pageSize,
            orientation: docJSON.settings.orientation,
            document: docJSON
        };

        // Save to local storage registry
        try {
            const saved = JSON.parse(localStorage.getItem('didar_saved_templates') || '[]');
            saved.push(tplObj);
            localStorage.setItem('didar_saved_templates', JSON.stringify(saved));
            this.loadSavedTemplates();
        } catch (_) {}

        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(tplObj, null, 2));
        const anchor = document.createElement('a');
        anchor.setAttribute("href", dataStr);
        anchor.setAttribute("download", `${state.document.metadata.title || 'custom-template'}.json`);
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
    }

    importTemplateJSON(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            try {
                const jsonObj = JSON.parse(evt.target.result);
                const targetDoc = jsonObj.document || jsonObj;
                const validation = CVDocument.validate(targetDoc);

                if (!validation.valid) {
                    alert(`فایلی JSON بێکاریگەرە: ${validation.error}`);
                    return;
                }

                const customId = jsonObj.id || `custom_${Date.now()}`;
                const tplRecord = {
                    id: customId,
                    name: jsonObj.name || targetDoc.metadata?.title || file.name.replace('.json', ''),
                    description: jsonObj.description || 'قاڵبی هاوردەکراو',
                    document: targetDoc
                };

                window.DIDAR_TEMPLATES = window.DIDAR_TEMPLATES || {};
                window.DIDAR_TEMPLATES[customId] = tplRecord;

                try {
                    const saved = JSON.parse(localStorage.getItem('didar_saved_templates') || '[]');
                    if (!saved.some(s => s.id === customId)) {
                        saved.push(tplRecord);
                        localStorage.setItem('didar_saved_templates', JSON.stringify(saved));
                    }
                } catch (_) {}

                this.loadSavedTemplates();
                state.setDocument(new CVDocument(targetDoc));
                alert('قاڵبەکە بە سەرکەوتوویی هاوردەکرا و لە لیستی قاڵبەکان پاشەکەوتکرا.');
            } catch (err) {
                alert(`کێشە لە خوێندنەوەی فایلی JSON دا هەیە: ${err.message}`);
            }
        };
        reader.readAsText(file);
    }

    mount(containerId = 'panel-content') {
        events.on('panel:tab_change', ({ tab }) => {
            if (tab === 'templates') {
                // Always reload from DIDAR_TEMPLATES before rendering
                this.loadSavedTemplates();
            }
        });
    }

    renderPanel() {
        const titleEl = document.getElementById('panel-title');
        if (titleEl) titleEl.textContent = 'قاڵبەکان (Templates)';

        this.containerEl = document.getElementById('panel-content');
        if (!this.containerEl) return;

        // Always rebuild templatesList from the current language folder before drawing
        const didarTemplates = window.DIDAR_TEMPLATES || {};
        const isKU = (this.currentLang || 'KU') === 'KU';
        const langSubFolder = isKU ? 'ku' : 'en';
        const targetDict = isKU ? (didarTemplates.ku || {}) : (didarTemplates.en || {});

        this.templatesList = [];
        const seenKeys = new Set();
        Object.keys(targetDict).forEach(fileKey => {
            if (seenKeys.has(fileKey)) return;
            seenKeys.add(fileKey);
            const tpl = targetDict[fileKey];
            if (!tpl || typeof tpl !== 'object') return;
            const thumbPath = `templates/${langSubFolder}/${fileKey}.png`;
            const thumbImg = (window.DIDAR_ASSETS && window.DIDAR_ASSETS[thumbPath])
                ? window.DIDAR_ASSETS[thumbPath]
                : thumbPath;
            this.templatesList.push({
                id: fileKey, fileKey,
                path: `templates/${langSubFolder}/${fileKey}.json`,
                img: thumbImg,
                name: tpl.name || fileKey,
                desc: tpl.description || (isKU ? 'قاڵبی ئامادەکراو' : 'Ready Template'),
                _data: tpl
            });
        });

        this.containerEl.innerHTML = `
            <div class="space-y-4">
                <!-- EN / KU Language Switcher Bar for Templates -->
                <div class="flex items-center justify-between bg-slate-100 dark:bg-dark-900 border border-slate-200 dark:border-slate-800 p-1.5 rounded-xl text-xs font-bold">
                    <span class="text-slate-500 px-1 text-[11px]">زمانی قاڵبەکان:</span>
                    <div class="flex gap-1">
                        <button id="btn-tpl-lang-ku" class="px-2.5 py-1 rounded-lg transition ${isKU ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-400'}">کوردی (KU)</button>
                        <button id="btn-tpl-lang-en" class="px-2.5 py-1 rounded-lg transition ${!isKU ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-400'}">English (EN)</button>
                    </div>
                </div>

                <!-- Document Title Section -->
                <div class="bg-slate-50 dark:bg-dark-900 border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl space-y-1">
                    <label class="block text-[11px] font-extrabold text-slate-600 dark:text-slate-400">ناوی سیڤی (Document Title):</label>
                    <div class="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white dark:bg-dark-950 border border-slate-200 dark:border-slate-800">
                        <input id="panel-doc-title-input" type="text" value="${state.document.metadata.title || 'سیڤی نوێ'}" class="bg-transparent border-none outline-none text-xs font-bold text-slate-800 dark:text-slate-200 focus:text-indigo-600 dark:focus:text-white w-full" placeholder="ناوی سیڤی...">
                        <i data-lucide="pencil" class="w-3.5 h-3.5 text-slate-400"></i>
                    </div>
                </div>

                <!-- Export / Import Template Buttons -->
                <div class="grid grid-cols-2 gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
                    <button id="btn-export-template" class="py-2 px-2.5 rounded-xl bg-slate-100 dark:bg-dark-900 border border-slate-300 dark:border-slate-800 hover:border-indigo-500 font-bold text-xs flex items-center justify-center gap-1.5 transition">
                        <i data-lucide="upload" class="w-4 h-4 text-indigo-500"></i> هەناردەی قاڵب (JSON)
                    </button>
                    <button id="btn-import-template" class="py-2 px-2.5 rounded-xl bg-slate-100 dark:bg-dark-900 border border-slate-300 dark:border-slate-800 hover:border-indigo-500 font-bold text-xs flex items-center justify-center gap-1.5 transition">
                        <i data-lucide="download-cloud" class="w-4 h-4 text-indigo-500"></i> هاوردەی قاڵب (JSON)
                    </button>
                    <input type="file" id="input-import-template-file" accept=".json" class="hidden">
                </div>

                <p class="text-xs text-slate-500 dark:text-slate-400 font-semibold">قاڵبە ئامادەکراوەکان هەڵبژێرە (${isKU ? 'KU' : 'EN'}):</p>
                <div class="grid grid-cols-2 gap-3.5" id="template-card-grid"></div>
            </div>
        `;

        // Bind Language Switcher Buttons
        const kuBtn = this.containerEl.querySelector('#btn-tpl-lang-ku');
        const enBtn = this.containerEl.querySelector('#btn-tpl-lang-en');

        if (kuBtn) {
            kuBtn.addEventListener('click', () => {
                this.currentLang = 'KU';
                state.setDocumentLanguage('KU');
                this.renderPanel(); // re-render with new lang
            });
        }
        if (enBtn) {
            enBtn.addEventListener('click', () => {
                this.currentLang = 'EN';
                state.setDocumentLanguage('EN');
                this.renderPanel(); // re-render with new lang
            });
        }

        // Bind Document Title Input
        const titleInput = this.containerEl.querySelector('#panel-doc-title-input');
        if (titleInput) {
            titleInput.addEventListener('input', (e) => {
                state.document.metadata.title = e.target.value;
                state.setSaveStatus('unsaved');
            });
        }

        // Bind Export & Import Handlers
        const exportBtn = this.containerEl.querySelector('#btn-export-template');
        const importBtn = this.containerEl.querySelector('#btn-import-template');
        const importInput = this.containerEl.querySelector('#input-import-template-file');

        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportCurrentTemplateJSON());
        }

        if (importBtn && importInput) {
            importBtn.addEventListener('click', () => importInput.click());
            importInput.addEventListener('change', (e) => this.importTemplateJSON(e));
        }

        const grid = this.containerEl.querySelector('#template-card-grid');

        if (this.templatesList.length === 0) {
            // Show empty state — no templates in this language folder
            grid.innerHTML = `
                <div class="col-span-2 flex flex-col items-center justify-center gap-3 py-10 text-center">
                    <i data-lucide="folder-open" class="w-10 h-10 text-slate-300 dark:text-slate-600"></i>
                    <p class="text-sm font-bold text-slate-400 dark:text-slate-500">${isKU ? 'هیچ قاڵبێک نەدۆزرایەوە' : 'No templates found'}</p>
                    <p class="text-xs text-slate-400 dark:text-slate-600">${isKU ? 'فایلی JSON بخەرە ناو templates/ku/' : 'Add JSON files to templates/en/ and run node build.js'}</p>
                </div>
            `;
        } else {
            // Render Vertical Portrait Template Cards
            this.templatesList.forEach(tpl => {
                const card = document.createElement('div');
                card.className = 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-dark-900 hover:border-indigo-500 rounded-xl p-2.5 cursor-pointer transition flex flex-col gap-2 group shadow-sm hover:shadow-md';

                card.innerHTML = `
                    <div class="w-full h-44 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-center overflow-hidden relative group-hover:border-indigo-500/50 transition">
                        <img src="${tpl.img}" alt="${tpl.name}" class="w-full h-full object-cover" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                        <div class="hidden flex-col items-center justify-center text-slate-400 gap-1 p-2 text-center">
                            <i data-lucide="file-text" class="w-8 h-8 text-indigo-500"></i>
                            <span class="text-[10px] font-bold">${tpl.name}</span>
                        </div>
                    </div>
                    <div class="text-center pt-1">
                        <h4 class="font-bold text-xs text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition truncate text-center">${tpl.name}</h4>
                    </div>
                `;

                card.addEventListener('click', () => this.loadTemplateFile(tpl.path, tpl.fileKey, tpl._data));
                grid.appendChild(card);
            });
        }

        if (window.lucide) {
            window.lucide.createIcons({ props: { scope: this.containerEl } });
        }
    }

    async loadTemplateFile(path, fileKey = null, cachedData = null) {
        try {
            const isKU = (this.currentLang || 'KU') === 'KU';
            let jsonObj = null;

            // 1. Use pre-loaded _data from the template card if available
            if (cachedData) {
                jsonObj = JSON.parse(JSON.stringify(cachedData));
            }

            // 2. Look up in window.DIDAR_TEMPLATES by fileKey
            if (!jsonObj && fileKey) {
                const dict = isKU
                    ? (window.DIDAR_TEMPLATES?.ku || {})
                    : (window.DIDAR_TEMPLATES?.en || {});
                const found = dict[fileKey];
                if (found) jsonObj = JSON.parse(JSON.stringify(found));
            }

            // 3. Fallback: create blank document
            if (!jsonObj) {
                jsonObj = {
                    metadata: { title: fileKey || (isKU ? 'سیڤی نوێ' : 'New Resume') },
                    settings: {
                        pageSize: 'A4', orientation: 'portrait',
                        defaultDirection: isKU ? 'rtl' : 'ltr',
                        defaultFont: isKU ? 'Vazirmatn' : 'Inter'
                    },
                    elementsMap: {},
                    pages: [{ id: 'page_1', background: '#ffffff', elements: [] }]
                };
            }

            const docData = jsonObj.document
                ? JSON.parse(JSON.stringify(jsonObj.document))
                : JSON.parse(JSON.stringify(jsonObj));

            docData.elementsMap = docData.elementsMap || {};
            if (!docData.pages || !Array.isArray(docData.pages) || docData.pages.length === 0) {
                docData.pages = [{ id: 'page_1', background: '#ffffff', elements: Object.keys(docData.elementsMap) }];
            }

            state.setDocumentLanguage(isKU ? 'KU' : 'EN');
            state.setDocument(new CVDocument(docData));
            console.log(`[TemplatePanel] Loaded ${isKU ? 'KU' : 'EN'} template: "${fileKey || path}"`);
        } catch (err) {
            console.error('[TemplatePanel] Failed to load template:', err);
            alert(`کێشە لە بارکردنی قاڵبەکەدا هەیە: ${err.message || err}`);
        }
    }

    translateToEnglish(text) {
        if (!text) return '';
        return text
            .replace(/دیدار ئەحمەد عومەر/g, 'DIDAR AHMAD OMAR')
            .replace(/ئادەم فڵێتچەر/g, 'ADAM FLETCHER')
            .replace(/ڕیچارد سانچێز/g, 'RICHARD SANCHEZ')
            .replace(/جۆرج ویلکینز/g, 'GEORGE WILKINS')
            .replace(/ئەحمەد سەباح/g, 'AHMED SABAH')
            .replace(/شاکۆ وەلی/g, 'SHAKO WALI')
            .replace(/دیزاینەری باڵای ناوەوە/g, 'SENIOR INTERIOR DESIGNER')
            .replace(/دیزاینەری گرافیک و براندینگ/g, 'GRAPHIC & BRANDING DESIGNER')
            .replace(/دیزاینەری داهێنەر/g, 'CREATIVE DESIGNER')
            .replace(/بەڕێوەبەری مارکێتینگ و پڕۆژە/g, 'MARKETING & PROJECT MANAGER')
            .replace(/مامۆستای زمانی ئینگلیزی/g, 'ENGLISH LANGUAGE TEACHER')
            .replace(/ئەندازیاری کۆمپیوتەر و پرۆگرامساز/g, 'COMPUTER ENGINEER & DEVELOPER')
            .replace(/ئەزموونی کاری|ئەزموون/g, 'WORK EXPERIENCE')
            .replace(/زانست و پەروەردە|خوێندن/g, 'EDUCATION')
            .replace(/توانست و لێهاتووییەکان|توانست و لێهاتوویی|توانستەکان|لێهاتوویی/g, 'SKILLS & EXPERTISE')
            .replace(/دەربارەی من|پڕۆفایل/g, 'PROFILE')
            .replace(/پەیوەندی/g, 'CONTACT INFO')
            .replace(/زمانەکان|زمان/g, 'LANGUAGES')
            .replace(/پڕۆژەکان/g, 'PROJECTS')
            .replace(/دەستکەوتەکان/g, 'ACHIEVEMENTS')
            .replace(/خولەکان|کۆرسەکان/g, 'COURSES & CERTIFICATES')
            .replace(/مۆبایل:/g, 'Phone:')
            .replace(/ئیمەیڵ:/g, 'Email:')
            .replace(/شوێن:/g, 'Location:')
            .replace(/ماڵپەڕ:/g, 'Website:')
            .replace(/ئێستا/g, 'Present')
            .replace(/کوردی/g, 'Kurdish')
            .replace(/ئینگلیزی/g, 'English')
            .replace(/عەرەبی/g, 'Arabic')
            .replace(/عەرەبی \(پێشکەوتوو\)/g, 'Arabic (Advanced)')
            .replace(/ئینگلیزی \(بەتوانا\)/g, 'English (Fluent)')
            .replace(/کوردی \(زمانی دایک\)/g, 'Kurdish (Native)');
    }

    exportCurrentTemplateJSON() {
        const docJSON = state.document.toJSON();
        const tplObj = {
            id: `custom_${Date.now()}`,
            name: state.document.metadata.title || 'Custom Template',
            description: 'Custom Exported Template from Didar CV Builder',
            category: 'custom',
            pageSize: docJSON.settings.pageSize,
            orientation: docJSON.settings.orientation,
            document: docJSON
        };

        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(tplObj, null, 2));
        const anchor = document.createElement('a');
        anchor.setAttribute("href", dataStr);
        anchor.setAttribute("download", `${state.document.metadata.title || 'custom-template'}.json`);
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
    }

    importTemplateJSON(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            try {
                const jsonObj = JSON.parse(evt.target.result);
                const targetDoc = jsonObj.document || jsonObj;
                const validation = CVDocument.validate(targetDoc);

                if (!validation.valid) {
                    alert(`فایلی JSON بێکاریگەرە: ${validation.error}`);
                    return;
                }

                state.setDocument(new CVDocument(targetDoc));
                alert('قاڵبەکە بە سەرکەوتوویی هاوردەکرا.');
            } catch (err) {
                alert(`کێشە لە خوێندنەوەی فایلی JSON دا هەیە: ${err.message}`);
            }
        };
        reader.readAsText(file);
    }
}

const templatePanel = new TemplatePanel();
