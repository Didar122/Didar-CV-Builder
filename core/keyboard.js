/**
 * core/keyboard.js
 * Keyboard Shortcuts Engine: Handles Ctrl+Z, Ctrl+Y, Ctrl+C, Ctrl+V, Ctrl+D, Ctrl+A, Delete, Arrow Nudging.
 */
class KeyboardEngine {
    mount() {
        window.addEventListener('keydown', (e) => this.onKeyDown(e));
    }

    onKeyDown(e) {
        // Immediately allow OS system language shortcuts (Alt, Shift, Win, AltGraph, Shift+Alt)
        if (['Alt', 'Shift', 'Control', 'Meta', 'AltGraph', 'OS'].includes(e.key) || (e.altKey && !e.ctrlKey)) {
            return;
        }

        // Ignore shortcut keys if user is typing in text field or contentEditable text element
        const activeNode = document.activeElement;
        const isEditingText = activeNode && (
            activeNode.tagName === 'INPUT' || 
            activeNode.tagName === 'TEXTAREA' || 
            activeNode.contentEditable === 'true' ||
            activeNode.isContentEditable ||
            activeNode.closest('[contenteditable="true"]') ||
            activeNode.closest('textarea') ||
            activeNode.closest('input') ||
            activeNode.classList.contains('cv-text-content')
        );

        if (isEditingText) return;

        const isCtrl = e.ctrlKey || e.metaKey;
        const code = e.code || '';
        const key = (e.key || '').toLowerCase();

        // Ctrl + Z = Undo
        if (isCtrl && (code === 'KeyZ' || key === 'z') && !e.shiftKey) {
            e.preventDefault();
            historyEngine.undo();
            return;
        }

        // Ctrl + Y or Ctrl + Shift + Z = Redo
        if ((isCtrl && (code === 'KeyY' || key === 'y')) || (isCtrl && e.shiftKey && (code === 'KeyZ' || key === 'z'))) {
            e.preventDefault();
            historyEngine.redo();
            return;
        }

        // Ctrl + C = Copy
        if (isCtrl && (code === 'KeyC' || key === 'c')) {
            e.preventDefault();
            clipboardEngine.copy();
            return;
        }

        // Ctrl + V = Paste
        if (isCtrl && (code === 'KeyV' || key === 'v')) {
            e.preventDefault();
            clipboardEngine.paste();
            return;
        }

        // Ctrl + D = Duplicate
        if (isCtrl && (code === 'KeyD' || key === 'd')) {
            e.preventDefault();
            clipboardEngine.duplicate();
            return;
        }

        // Ctrl + A = Select All
        if (isCtrl && (code === 'KeyA' || key === 'a')) {
            e.preventDefault();
            const activePage = state.getActivePage();
            if (activePage) {
                state.setSelection(activePage.elements);
            }
            return;
        }

        // Delete / Backspace = Delete Selected Elements
        if (code === 'Delete' || code === 'Backspace' || key === 'delete' || key === 'backspace') {
            e.preventDefault();
            state.deleteElements();
            return;
        }

        // Arrow Keys = Move Selected Elements (Nudging)
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
            const selected = state.getSelectedElements();
            if (selected.length === 0) return;

            e.preventDefault();
            const step = e.shiftKey ? 5 : 1; // 5mm with shift, 1mm default

            selected.forEach(el => {
                let dx = 0, dy = 0;
                if (e.key === 'ArrowUp') dy = -step;
                if (e.key === 'ArrowDown') dy = step;
                if (e.key === 'ArrowLeft') dx = -step;
                if (e.key === 'ArrowRight') dx = step;

                state.updateElement(el.id, {
                    x: Math.round((el.x + dx) * 10) / 10,
                    y: Math.round((el.y + dy) * 10) / 10
                });
            });
        }
    }
}

const keyboardEngine = new KeyboardEngine();
