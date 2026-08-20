/**
 * elements/text.js
 * Inline Rich Text Editor Engine: Double-click caret activation, selection preservation, and state syncing.
 */
class TextEditor {
    constructor() {
        this.editingElementId = null;
    }

    mount() {
        const pageEl = document.getElementById('document-page');
        if (!pageEl) return;

        pageEl.addEventListener('dblclick', (e) => this.onDblClick(e));
    }

    onDblClick(e) {
        const textContainerNode = e.target.closest('.cv-text-content') || e.target.closest('.cv-element-text, .cv-element-heading');
        if (!textContainerNode) return;

        const elemNode = textContainerNode.closest('.cv-element');
        if (!elemNode) return;

        const elemId = elemNode.dataset.elementId;
        const elemObj = state.document.elementsMap[elemId];
        if (!elemObj || elemObj.locked) return;

        const targetDiv = elemNode.querySelector('.cv-text-content') || elemNode;
        this.startEditing(elemId, targetDiv);
    }

    startEditing(elemId, textDiv) {
        this.editingElementId = elemId;
        textDiv.setAttribute('contenteditable', 'true');
        textDiv.setAttribute('spellcheck', 'false');
        textDiv.setAttribute('dir', 'auto');
        textDiv.style.userSelect = 'text';
        textDiv.focus();

        // Native selection: double-click selects word, triple-click selects all

        const onPaste = (e) => {
            e.preventDefault();
            const text = (e.clipboardData || window.clipboardData).getData('text/plain');
            document.execCommand('insertText', false, text);
        };

        const onBlur = () => {
            textDiv.setAttribute('contenteditable', 'false');
            textDiv.style.userSelect = '';
            const newText = textDiv.innerText;
            const currentElem = state.document.elementsMap[elemId];
            if (currentElem) {
                state.updateElement(elemId, {
                    content: { ...currentElem.content, text: newText }
                });
            }
            this.editingElementId = null;
            textDiv.removeEventListener('blur', onBlur);
            textDiv.removeEventListener('keydown', onKeyDown);
            textDiv.removeEventListener('paste', onPaste);
        };

        const onKeyDown = (e) => {
            // Do NOT stop propagation for modifier keys so OS language switching (Shift+Alt) works 100%
            if (['Shift', 'Alt', 'Control', 'Meta', 'AltGraph'].includes(e.key) || e.altKey) {
                return;
            }
            e.stopPropagation();
            if (e.key === 'Escape') {
                textDiv.blur();
            }
        };

        textDiv.addEventListener('blur', onBlur);
        textDiv.addEventListener('keydown', onKeyDown);
        textDiv.addEventListener('paste', onPaste);
    }
}

const textEditor = new TextEditor();
