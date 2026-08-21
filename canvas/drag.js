/**
 * canvas/drag.js
 * Pointer & Touch Dragging Engine with Alignment Snapping.
 */
class DragEngine {
    constructor() {
        this.isDragging = false;
        this.targetElemId = null;
        this.startPointerPos = { x: 0, y: 0 };
        this.initialElemPos = { x: 0, y: 0 };
        this.initialMultiPositions = new Map();
    }

    mount() {
        const pageEl = document.getElementById('document-page');
        if (!pageEl) return;

        pageEl.addEventListener('pointerdown', (e) => this.onPointerDown(e));
        window.addEventListener('pointermove', (e) => this.onPointerMove(e));
        window.addEventListener('pointerup', (e) => this.onPointerUp(e));
        window.addEventListener('pointercancel', (e) => this.onPointerUp(e));
    }

    onPointerDown(e) {
        // Ignore right clicks or resize handle / rotation handle clicks
        if (e.button !== 0 || e.target.closest('.selection-handle') || e.target.closest('.rotation-handle')) return;

        // Do NOT drag element box if user is actively editing text inside it
        const isEditing = e.target.closest('[contenteditable="true"]') ||
                          (document.activeElement && document.activeElement.closest('[contenteditable="true"]'));
        if (isEditing) return;

        const elemNode = e.target.closest('.cv-element');
        if (!elemNode) return;

        const elemId = elemNode.dataset.elementId;
        const elemObj = state.document.elementsMap[elemId];
        if (!elemObj || elemObj.locked) return;

        // Touch dragging should select and move the tapped element immediately.
        // Desktop keeps the existing select-then-drag behavior.
        if (!state.selectedElementIds.has(elemId)) {
            if (e.pointerType !== 'touch') return;
            state.setSelection(elemId, false);
        }

        this.isDragging = true;
        state.isDragging = true;
        historyEngine.startBatch();
        events.emit('drag:start', { elemId });
        this.targetElemId = elemId;
        this.startPointerPos = { x: e.clientX, y: e.clientY };
        this.initialElemPos = { x: elemObj.x, y: elemObj.y };

        // Save relative positions for multi-selected elements
        this.initialMultiPositions.clear();
        state.selectedElementIds.forEach(id => {
            const el = state.document.elementsMap[id];
            if (el) {
                this.initialMultiPositions.set(id, { x: el.x, y: el.y });
            }
        });

        // Set pointer capture if supported
        if (elemNode.setPointerCapture) {
            try { elemNode.setPointerCapture(e.pointerId); } catch (_) {}
        }
    }

    onPointerMove(e) {
        if (!this.isDragging || !this.targetElemId) return;

        const targetObj = state.document.elementsMap[this.targetElemId];
        if (!targetObj) return;

        // Calculate Pointer Delta in mm considering zoom level
        const zoom = state.zoomLevel || 1.0;
        const deltaX_mm = (e.clientX - this.startPointerPos.x) / (MM_TO_PX * zoom);
        const deltaY_mm = (e.clientY - this.startPointerPos.y) / (MM_TO_PX * zoom);

        const proposedX = this.initialElemPos.x + deltaX_mm;
        const proposedY = this.initialElemPos.y + deltaY_mm;

        // Compute Snap
        const snapResult = SnapEngine.computeSnap(targetObj, proposedX, proposedY);
        const finalX = snapResult.snappedX;
        const finalY = snapResult.snappedY;

        // Render alignment guide lines
        guideRenderer.renderGuides(snapResult.guides);

        // Calculate actual move offset for multi-selected elements
        const moveDx = finalX - this.initialElemPos.x;
        const moveDy = finalY - this.initialElemPos.y;

        // Update all selected elements
        this.initialMultiPositions.forEach((initPos, id) => {
            state.updateElement(id, {
                x: Math.round((initPos.x + moveDx) * 10) / 10,
                y: Math.round((initPos.y + moveDy) * 10) / 10
            });
        });
    }

    onPointerUp() {
        if (this.isDragging) {
            this.isDragging = false;
            state.isDragging = false;
            this.targetElemId = null;
            this.initialMultiPositions.clear();
            guideRenderer.clearGuides();
            historyEngine.endBatch();
            events.emit('drag:end');
        }
    }
}

const dragEngine = new DragEngine();
