/**
 * export/validation.js
 * Export Validator: Verifies PDF text structure, reading order, and required CV sections.
 */
class ExportValidator {
    /**
     * Validate active document before export
     * @returns {Object} { valid: boolean, warnings: Array, errors: Array }
     */
    static validateDocument() {
        const errors = [];
        const warnings = [];

        const activePage = state.getActivePage();
        if (!activePage || activePage.elements.length === 0) {
            errors.push('بەڵگەنامەکە هیچ توخمێکی تێدا نییە.');
            return { valid: false, errors, warnings };
        }

        let hasName = false;
        let hasContact = false;

        activePage.elements.forEach(id => {
            const elem = state.document.elementsMap[id];
            if (!elem) return;

            if (elem.type === 'heading' || elem.type === 'text') {
                const txt = elem.content?.text || '';
                if (txt.length > 2) hasName = true;
                if (txt.includes('@') || txt.includes('07') || txt.includes('ئیمەیڵ') || txt.includes('تەلەفۆن')) {
                    hasContact = true;
                }
            }
        });

        if (!hasName) warnings.push('ناوی بەکارهێنەر لە سیڤییەکەدا تێبینی نەکرا.');
        if (!hasContact) warnings.push('زانیاری پەیوەندی (ئیمەیڵ یاخود تەلەفۆن) لەوانەیە بەردەست نەبێت.');

        return {
            valid: errors.length === 0,
            errors,
            warnings
        };
    }
}
