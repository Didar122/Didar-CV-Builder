/**
 * ai/prompts.js
 * Specialized Prompt Templates for Gemini AI CV Enhancement in Kurdish Sorani & English.
 */

const CV_AI_PROMPTS = {
    PROFESSIONAL_KURDISH: {
        id: 'professional_kurdish',
        title: 'داڕشتنەوەی پیشەیی (کوردى)',
        prompt: `تکایە ئەم دەقەی خوارەوە بۆ سیڤییەکی پیشەیی بە زمانی کوردی سۆرانی دابڕێژەرەوە. دەقەکە بکە بە زمانێکی بڵند، پیشەیی، و بێ هەڵەی ڕێزمانی:\n\n`
    },
    ACTION_VERBS: {
        id: 'action_verbs',
        title: 'بەهێزکردنی کردارەکان (Action Verbs)',
        prompt: `تکایە ئەم دەقەی کاری خوارەوە بە بەکارهێنانی کرداری بەهێزی بەرپرسیارێتی و دەستکەوتەکان نوێ بکەرەوە بە زمانی کوردی سۆرانی:\n\n`
    },
    CONCISE_BULLETS: {
        id: 'concise_bullets',
        title: 'خاڵبەندی کورت و کاریگەر',
        prompt: `تکایە ئەم دەقەی خوارەوە بکە بە چەند خاڵێکی کورت، پوخت و کاریگەر بۆ بەشی ئەزموونی کاری سیڤی:\n\n`
    },
    ENGLISH_TRANSLATION: {
        id: 'english_translation',
        title: 'وەڕگێڕان بۆ ئینگلیزی (Translate to English)',
        prompt: `Please translate the following Kurdish CV text into clear, modern, action-oriented professional English suitable for an executive CV/Resume:\n\n`
    }
};
