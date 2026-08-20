/**
 * core/selection.js
 * Element Selection Manager: Click selection, Marquee rectangle selection, Shift-multiselect.
 */
class SelectionManager {
    constructor() {
        this.pageEl = null;
        this.isMarqueeSelect = false;
        this.marqueeStart = { x: 0, y: 0 };
        this.marqueeBoxEl = null;
    }

    mount() {
        const viewportEl = document.getElementById('canvas-viewport');
        this.pageEl = document.getElementById('document-page');

        if (viewportEl) {
            viewportEl.addEventListener('pointerdown', (e) => this.handlePointerDown(e));
        }

        // Global keyboard shortcut to deselect (Escape)
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                state.clearSelection();
                const panel = document.getElementById('properties-panel');
                if (panel) panel.classList.add('hidden');
            }
        });

        // Quick click & release selection for elements, page background, and outer workspace
        window.addEventListener('pointerup', (e) => {
            const dx = Math.abs(e.clientX - this.pendingPointerStart.x);
            const dy = Math.abs(e.clientY - this.pendingPointerStart.y);
            const dist = Math.hypot(dx, dy);
            const duration = Date.now() - this.pendingStartTime;
            const isQuickClick = dist < 6 && duration < 350;

            const propPanel = document.getElementById('properties-panel');

            if (this.pendingSelectId) {
                if (isQuickClick) {
                    state.setSelection(this.pendingSelectId, this.pendingMultiKey);
                    const selectedCount = state.selectedElementIds.size;
                    if (propPanel) {
                        if (selectedCount >= 2) {
                            propPanel.classList.add('hidden');
                        } else if (selectedCount === 1) {
                            propPanel.classList.remove('hidden');
                        }
                    }
                }
                this.pendingSelectId = null;
            } else if (this.pendingPageClick) {
                if (isQuickClick) {
                    state.clearSelection();
                    events.emit('selection:change', { selectedIds: [] });
                    if (propPanel) propPanel.classList.remove('hidden');
                }
                this.pendingPageClick = false;
            } else if (this.pendingOutsideClick) {
                if (isQuickClick) {
                    state.clearSelection();
                    if (propPanel) propPanel.classList.add('hidden');
                }
                this.pendingOutsideClick = false;
            }
        });
    }

    /**
     * Handle pointerdown on page elements, empty CV page canvas, or outer workspace
     */
    handlePointerDown(e) {
        // Ignore right clicks or handle clicks
        if (e.button !== 0 || e.target.closest('.selection-handle') || e.target.closest('.rotation-handle') || e.target.closest('.modifier-handle')) {
            return;
        }

        const propPanel = document.getElementById('properties-panel');
        const elementNode = e.target.closest('.cv-element');
        const isInsidePage = e.target.closest('#document-page');
        const isMultiKey = e.shiftKey || e.ctrlKey || e.metaKey;

        if (elementNode) {
            const elemId = elementNode.dataset.elementId;
            if (elemId) {
                const isAlreadySelected = state.selectedElementIds.has(elemId);

                if (isAlreadySelected && isMultiKey) {
                    // Ctrl/Shift + click on an already selected element toggles it off
                    state.setSelection(elemId, true);
                    const selectedCount = state.selectedElementIds.size;
                    if (propPanel) {
                        if (selectedCount >= 2) {
                            propPanel.classList.add('hidden');
                        } else if (selectedCount === 1) {
                            propPanel.classList.remove('hidden');
                        }
                    }
                } else if (isAlreadySelected) {
                    // Already selected -> keep selected for dragging
                    const selectedCount = state.selectedElementIds.size;
                    if (propPanel) {
                        if (selectedCount >= 2) {
                            propPanel.classList.add('hidden');
                        } else {
                            propPanel.classList.remove('hidden');
                        }
                    }
                } else {
                    // Not selected -> store pending click state, select ONLY on quick click & release
                    this.pendingSelectId = elemId;
                    this.pendingPointerStart = { x: e.clientX, y: e.clientY };
                    this.pendingStartTime = Date.now();
                    this.pendingMultiKey = isMultiKey;
                }
            }
        } else if (isInsidePage) {
            // Clicked empty space ON the CV page -> Show Page Properties ONLY on quick click & release
            if (!isMultiKey) {
                this.pendingPageClick = true;
                this.pendingPointerStart = { x: e.clientX, y: e.clientY };
                this.pendingStartTime = Date.now();
            }
        } else {
            // Clicked OUTSIDE the CV page -> Hide Properties Panel ONLY on quick click & release
            if (!isMultiKey) {
                this.pendingOutsideClick = true;
                this.pendingPointerStart = { x: e.clientX, y: e.clientY };
                this.pendingStartTime = Date.now();
            }
        }
    }
}

const selectionManager = new SelectionManager();
