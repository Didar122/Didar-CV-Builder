/**
 * ai/gemini.js
 * Gemini AI Client Engine: Context-aware Kurdish & English CV text enhancement modal.
 */
class GeminiAIEngine {
    constructor() {
        this.apiKey = sessionStorage.getItem('gemini_api_key') || '';
        this.modalEl = null;
        this.selectedPromptKey = 'PROFESSIONAL_KURDISH';
    }

    mount() {
        this.createAIModalHTML();
        const headerBtn = document.getElementById('btn-ai-assistant');
        if (headerBtn) {
            headerBtn.addEventListener('click', () => this.openModal());
        }
    }

    /**
     * Build AI Modal DOM Node dynamically
     */
    createAIModalHTML() {
        if (document.getElementById('ai-modal')) return;

        const modalDiv = document.createElement('div');
        modalDiv.id = 'ai-modal';
        modalDiv.className = 'fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 hidden p-4';
        modalDiv.innerHTML = `
            <div class="bg-white dark:bg-dark-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4 text-slate-900 dark:text-white">
                <div class="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                    <h3 class="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                        <i data-lucide="sparkles" class="w-5 h-5 text-indigo-500"></i>
                        یارمەتیدەری زیرەکی دەستکرد (Gemini AI)
                    </h3>
                    <button id="btn-ai-close" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800">
                        <i data-lucide="x" class="w-5 h-5"></i>
                    </button>
                </div>

                <!-- API Key Configuration Bar -->
                <div class="bg-slate-50 dark:bg-dark-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-xs space-y-1">
                    <label class="block text-slate-600 dark:text-slate-400 font-semibold">کلیلی API (Gemini Key):</label>
                    <div class="flex gap-2">
                        <input type="password" id="ai-key-input" value="${this.apiKey}" placeholder="AIzaSy..." class="flex-1 bg-white dark:bg-dark-900 border border-slate-300 dark:border-slate-800 rounded px-2.5 py-1 text-slate-900 dark:text-slate-200 focus:border-indigo-500">
                        <button id="btn-save-key" class="px-3 py-1 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded font-medium">پاشەکەوت</button>
                    </div>
                </div>

                <!-- Prompt Category Selector -->
                <div>
                    <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">مۆدی باشترکردن:</label>
                    <select id="ai-prompt-select" class="w-full bg-slate-50 dark:bg-dark-950 border border-slate-300 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-200 font-medium">
                        <option value="PROFESSIONAL_KURDISH">داڕشتنەوەی پیشەیی (کوردی سۆرانی)</option>
                        <option value="ACTION_VERBS">کرداری بەهێزی بەرپرسیارێتی (Action Verbs)</option>
                        <option value="CONCISE_BULLETS">خاڵبەندی کورت و کاریگەر</option>
                        <option value="ENGLISH_TRANSLATION">وەڕگێڕان بۆ ئینگلیزی (English Translation)</option>
                    </select>
                </div>

                <!-- Input Text Container -->
                <div>
                    <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">دەقی سەرەتایی (Original Text):</label>
                    <textarea id="ai-input-text" rows="3" class="w-full bg-slate-50 dark:bg-dark-950 border border-slate-300 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-900 dark:text-slate-200 font-sans outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-slate-400" placeholder="دەقێک لە دەستەچەپ دیاریبکە یاخود لێرە بنووسە..."></textarea>
                </div>

                <!-- AI Output Result -->
                <div>
                    <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">ئەنجامی پێشنیازکراو (AI Result):</label>
                    <div id="ai-output-box" class="w-full min-h-[80px] bg-slate-50 dark:bg-indigo-950/30 border border-slate-200 dark:border-indigo-900/60 rounded-xl p-2.5 text-xs text-slate-800 dark:text-slate-100 whitespace-pre-wrap font-sans">
                        <span class="text-slate-500 italic">سێرت بەکاردێت بۆ بەرهەمهێنانی پێشنیازەکە...</span>
                    </div>
                </div>

                <!-- Modal Actions -->
                <div class="flex items-center justify-between pt-2">
                    <button id="btn-generate-ai" class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs shadow-md flex items-center gap-1.5">
                        <i data-lucide="wand-2" class="w-4 h-4"></i>
                        <span>داواکاری بەرهەمهێنان</span>
                    </button>
                    <div class="flex gap-2">
                        <button id="btn-ai-cancel" class="px-3 py-1.5 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs">پاشگەزبوونەوە</button>
                        <button id="btn-ai-apply" class="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium shadow-md">جێبەجێکردن لەسەر CV</button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modalDiv);
        this.modalEl = modalDiv;

        if (window.lucide) {
            window.lucide.createIcons({ props: { scope: modalDiv } });
        }

        // Bind events inside modal
        modalDiv.querySelector('#btn-ai-close').addEventListener('click', () => this.closeModal());
        modalDiv.querySelector('#btn-ai-cancel').addEventListener('click', () => this.closeModal());

        modalDiv.querySelector('#btn-save-key').addEventListener('click', () => {
            const inputVal = modalDiv.querySelector('#ai-key-input').value.trim();
            this.apiKey = inputVal;
            sessionStorage.setItem('gemini_api_key', inputVal);
            alert('کلیلی API لە دانیشتنی ئێستادا پاشەکەوتکرا.');
        });

        modalDiv.querySelector('#btn-generate-ai').addEventListener('click', () => this.generateText());

        modalDiv.querySelector('#btn-ai-apply').addEventListener('click', () => {
            const resultText = modalDiv.querySelector('#ai-output-box').innerText;
            const selected = state.getSelectedElements();

            if (selected.length > 0 && (selected[0].type === 'text' || selected[0].type === 'heading')) {
                state.updateElement(selected[0].id, { content: { text: resultText } });
                this.closeModal();
            } else {
                alert('تکایە سەرەتا دەقێک لەسەر پەڕەی CV دیاریبکە بۆ جێبەجێکردن.');
            }
        });
    }

    openModal() {
        if (!this.modalEl) this.createAIModalHTML();

        const selected = state.getSelectedElements();
        const inputText = this.modalEl.querySelector('#ai-input-text');

        if (selected.length > 0 && selected[0].content?.text) {
            inputText.value = selected[0].content.text;
        }

        this.modalEl.classList.remove('hidden');
    }

    closeModal() {
        if (this.modalEl) {
            this.modalEl.classList.add('hidden');
        }
    }

    /**
     * Request Gemini API completion
     */
    async generateText() {
        const inputText = this.modalEl.querySelector('#ai-input-text').value.trim();
        const outputBox = this.modalEl.querySelector('#ai-output-box');
        const promptKey = this.modalEl.querySelector('#ai-prompt-select').value;

        if (!inputText) {
            alert('تکایە دەقێک بنووسە.');
            return;
        }

        if (!this.apiKey) {
            alert('تکایە کلیلی API دروست لەر دابنێ بۆ بەکارهێنانی Gemini.');
            return;
        }

        const promptConfig = CV_AI_PROMPTS[promptKey] || CV_AI_PROMPTS.PROFESSIONAL_KURDISH;
        const fullPrompt = `${promptConfig.prompt}\n${inputText}`;

        outputBox.innerHTML = '<span class="text-indigo-400 animate-pulse font-semibold">لە هەوڵی دروستکردندایە... تکایە چاوەڕێ بکە...</span>';

        try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${this.apiKey}`;
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: fullPrompt }] }]
                })
            });

            if (!response.ok) {
                const errJson = await response.json();
                throw new Error(errJson.error?.message || `HTTP ${response.status}`);
            }

            const data = await response.json();
            const resultStr = data.candidates?.[0]?.content?.parts?.[0]?.text || 'هیچ وەڵامێک نەگەڕایەوە.';
            outputBox.innerText = resultStr;
        } catch (err) {
            console.error('[GeminiAI] API Request Failed:', err);
            outputBox.innerHTML = `<span class="text-rose-400">کێشە لە پەیوەندی بوەوە: ${err.message}</span>`;
        }
    }
}

const geminiAI = new GeminiAIEngine();
