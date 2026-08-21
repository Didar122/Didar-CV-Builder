/**
 * core/selection.js
 * Element Selection Manager: Click selection, Marquee rectangle selection, Shift-multiselect.
 * Properties panel is NOT auto-opened on click — use the floating toolbar instead.
 */
class SelectionManager {
    constructor() {
        this.pageEl = null;
        this.isMarqueeSelect = false;
        this.marqueeStart = { x: 0, y: 0 };
        this.marqueeBoxEl = null;
        this.pendingSelectId = null;
        this.pendingPointerStart = { x: 0, y: 0 };
        this.pendingStartTime = 0;
        this.pendingMultiKey = false;
        this.pendingPageClick = false;
        this.pendingOutsideClick = false;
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

        // Quick click & release selection
        window.addEventListener('pointerup', (e) => {
            const dx = Math.abs(e.clientX - this.pendingPointerStart.x);
            const dy = Math.abs(e.clientY - this.pendingPointerStart.y);
            const dist = Math.hypot(dx, dy);
            const duration = Date.now() - this.pendingStartTime;
            const isQuickClick = dist < 6 && duration < 350;

            if (this.pendingSelectId) {
                if (isQuickClick) {
                    state.setSelection(this.pendingSelectId, this.pendingMultiKey);
                    // NOTE: Properties panel is NOT opened here — use the floating toolbar button
                }
                this.pendingSelectId = null;

            } else if (this.pendingPageClick) {
                if (isQuickClick) {
                    // Clicked empty page area — clear selection without opening Properties
                    state.clearSelection();
                    events.emit('selection:change', { selectedIds: [] });
                }
                this.pendingPageClick = false;

            } else if (this.pendingOutsideClick) {
                if (isQuickClick) {
                    // Clicked outside canvas — hide properties and clear selection
                    state.clearSelection();
                    const panel = document.getElementById('properties-panel');
                    if (panel) panel.classList.add('hidden');
                }
                this.pendingOutsideClick = false;
            }
        });
    }

    /**
     * Handle pointerdown on page elements, empty CV page canvas, or outer workspace
     */
    handlePointerDown(e) {
        // Ignore right clicks, handle clicks, and floating toolbar clicks
        if (e.button !== 0) return;
        if (e.target.closest('.selection-handle')) return;
        if (e.target.closest('.rotation-handle')) return;
        if (e.target.closest('.modifier-handle')) return;
        if (e.target.closest('#floating-toolbar')) return;

        const elementNode = e.target.closest('.cv-element');
        const isInsidePage = e.target.closest('#document-page');
        const isMultiKey = e.shiftKey || e.ctrlKey || e.metaKey;

        if (elementNode) {
            const elemId = elementNode.dataset.elementId;
            if (elemId) {
                const isAlreadySelected = state.selectedElementIds.has(elemId);

                if (isAlreadySelected && isMultiKey) {
                    // Ctrl/Shift + click on already-selected → toggle off
                    state.setSelection(elemId, true);
                } else if (isAlreadySelected) {
                    // Already selected → keep for dragging, no panel open
                } else {
                    // Not selected → store pending, select on quick click & release
                    this.pendingSelectId = elemId;
                    this.pendingPointerStart = { x: e.clientX, y: e.clientY };
                    this.pendingStartTime = Date.now();
                    this.pendingMultiKey = isMultiKey;
                }
            }
        } else if (isInsidePage) {
            // Clicked empty space on CV page → page properties on quick click
            if (!isMultiKey) {
                this.pendingPageClick = true;
                this.pendingPointerStart = { x: e.clientX, y: e.clientY };
                this.pendingStartTime = Date.now();
            }
        } else {
            // Clicked outside CV page → deselect on quick click
            if (!isMultiKey) {
                this.pendingOutsideClick = true;
                this.pendingPointerStart = { x: e.clientX, y: e.clientY };
                this.pendingStartTime = Date.now();
            }
        }
    }
}

const selectionManager = new SelectionManager();
