/**
 * core/clipboard.js
 * Internal Clipboard & Duplication Engine: Copy, Paste, Duplicate with relative offsets.
 */
class ClipboardEngine {
    constructor() {
        this.clipboardData = [];
    }

    /**
     * Copy selected elements to clipboard
     */
    copy() {
        const selected = state.getSelectedElements();
        if (selected.length === 0) return;

        this.clipboardData = selected.map(el => JSON.parse(JSON.stringify(el)));
        console.log(`[Clipboard] Copied ${this.clipboardData.length} element(s).`);
    }

    /**
     * Paste copied elements onto active page with +5mm offset
     */
    paste() {
        if (!this.clipboardData || this.clipboardData.length === 0) return;

        const newIds = [];
        this.clipboardData.forEach(item => {
            const clone = JSON.parse(JSON.stringify(item));
            clone.id = `elem_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
            clone.x += 5; // Offset by 5mm
            clone.y += 5;

            const newElem = createElement(clone.type, clone);
            state.addElement(newElem);
            newIds.push(newElem.id);
        });

        state.setSelection(newIds);
    }

    /**
     * Duplicate selected elements immediately with +5mm offset
     */
    duplicate() {
        const selected = state.getSelectedElements();
        if (selected.length === 0) return;

        const newIds = [];
        selected.forEach(el => {
            const clone = JSON.parse(JSON.stringify(el));
            clone.id = `elem_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
            clone.x += 5;
            clone.y += 5;

            const newElem = createElement(clone.type, clone);
            state.addElement(newElem);
            newIds.push(newElem.id);
        });

        state.setSelection(newIds);
    }
}

const clipboardEngine = new ClipboardEngine();
