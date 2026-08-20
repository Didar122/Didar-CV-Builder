/**
 * canvas/resize.js
 * 8-Handle Resizing Engine (RTL Mirroring Fix) & Yellow Modifier Point Dragging.
 */
class ResizeEngine {
    constructor() {
        this.isResizing = false;
        this.isModifying = false;
        this.activeHandle = null;
        this.targetElemId = null;
        this.startPointerPos = { x: 0, y: 0 };
        this.initialBounds = { x: 0, y: 0, width: 0, height: 0 };
        this.minDimension_mm = 5;
    }

    mount() {
        const overlayEl = document.getElementById('selection-overlay');
        if (!overlayEl) return;

        overlayEl.addEventListener('pointerdown', (e) => this.onPointerDown(e));
        window.addEventListener('pointermove', (e) => this.onPointerMove(e));
        window.addEventListener('pointerup', () => this.onPointerUp());
        window.addEventListener('pointercancel', () => this.onPointerUp());
    }

    onPointerDown(e) {
        const handle = e.target.closest('.selection-handle, .modifier-handle');
        if (!handle || handle.dataset.handle === 'rotate') return;

        e.stopPropagation();

        const handleType = handle.dataset.handle;
        const elemId = handle.dataset.elementId;
        const elemObj = state.document.elementsMap[elemId];

        if (!elemObj || elemObj.locked) return;

        historyEngine.startBatch();

        if (handleType === 'modifier') {
            this.isModifying = true;
            this.targetElemId = elemId;
            if (handle.setPointerCapture) {
                try { handle.setPointerCapture(e.pointerId); } catch (_) {}
            }
            return;
        }

        this.isResizing = true;
        state.isResizing = true;
        this.activeHandle = handleType;
        this.targetElemId = elemId;
        this.startPointerPos = { x: e.clientX, y: e.clientY };
        this.initialBounds = {
            x: elemObj.x,
            y: elemObj.y,
            width: elemObj.width,
            height: elemObj.height
        };
    }

    onPointerMove(e) {
        if (!this.targetElemId) return;

        const elemObj = state.document.elementsMap[this.targetElemId];
        if (!elemObj) return;

        const zoom = state.zoomLevel || 1.0;
        const elemRotation = elemObj.rotation || 0;
        const rad = -elemRotation * (Math.PI / 180);

        // Yellow Modifier Point Dragging (60 FPS Silky Smooth Direct Node Update)
        if (this.isModifying) {
            const node = document.getElementById(`node-${this.targetElemId}`);
            if (!node) return;
            const rect = node.getBoundingClientRect();
            const centerPx = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };

            const screenDx = e.clientX - centerPx.x;
            const screenDy = e.clientY - centerPx.y;

            const localX_px = screenDx * Math.cos(rad) - screenDy * Math.sin(rad);
            const localY_px = screenDx * Math.sin(rad) + screenDy * Math.cos(rad);

            const unrotW_px = elemObj.width * MM_TO_PX * zoom;
            const unrotH_px = elemObj.height * MM_TO_PX * zoom;

            const relX = Math.max(0, Math.min(100, ((localX_px + unrotW_px / 2) / unrotW_px) * 100));
            const relY = Math.max(0, Math.min(100, ((localY_px + unrotH_px / 2) / unrotH_px) * 100));

            const roundedPoint = { x: Math.round(relX), y: Math.round(relY) };
            elemObj.modifierPoint = roundedPoint;

            // Move yellow handle dot directly in 0ms without re-creating overlay handles
            const modHandleEl = document.querySelector(`.modifier-handle[data-element-id="${this.targetElemId}"]`);
            if (modHandleEl) {
                const wPx = node.offsetWidth;
                const hPx = node.offsetHeight;
                modHandleEl.style.left = `${(roundedPoint.x * (wPx / 100)) - 7}px`;
                modHandleEl.style.top = `${(roundedPoint.y * (hPx / 100)) - 7}px`;
            }

            // Render element node directly for instant 60 FPS shape transformation
            if (renderer) renderer.renderElementNode(elemObj);
            return;
        }

        if (!this.isResizing) return;

        const rawDx = (e.clientX - this.startPointerPos.x) / (MM_TO_PX * zoom);
        const rawDy = (e.clientY - this.startPointerPos.y) / (MM_TO_PX * zoom);

        // Localized Dx & Dy taking rotation into account
        const localDx = rawDx * Math.cos(rad) - rawDy * Math.sin(rad);
        const localDy = rawDx * Math.sin(rad) + rawDy * Math.cos(rad);

        const w0 = this.initialBounds.width;
        const h0 = this.initialBounds.height;
        const c0x = this.initialBounds.x + w0 / 2;
        const c0y = this.initialBounds.y + h0 / 2;

        let w1 = w0;
        let h1 = h0;
        let localShiftX = 0;
        let localShiftY = 0;

        const preserveAspect = elemObj.type === 'image' || e.shiftKey;
        const aspectRatio = w0 / h0;

        switch (this.activeHandle) {
            case 'se':
                w1 = Math.max(this.minDimension_mm, w0 + localDx);
                h1 = Math.max(this.minDimension_mm, h0 + localDy);
                if (preserveAspect) h1 = w1 / aspectRatio;
                localShiftX = (w1 - w0) / 2;
                localShiftY = (h1 - h0) / 2;
                break;
            case 'sw':
                w1 = Math.max(this.minDimension_mm, w0 - localDx);
                h1 = Math.max(this.minDimension_mm, h0 + localDy);
                if (preserveAspect) h1 = w1 / aspectRatio;
                localShiftX = -(w1 - w0) / 2;
                localShiftY = (h1 - h0) / 2;
                break;
            case 'ne':
                w1 = Math.max(this.minDimension_mm, w0 + localDx);
                h1 = Math.max(this.minDimension_mm, h0 - localDy);
                if (preserveAspect) h1 = w1 / aspectRatio;
                localShiftX = (w1 - w0) / 2;
                localShiftY = -(h1 - h0) / 2;
                break;
            case 'nw':
                w1 = Math.max(this.minDimension_mm, w0 - localDx);
                h1 = Math.max(this.minDimension_mm, h0 - localDy);
                if (preserveAspect) h1 = w1 / aspectRatio;
                localShiftX = -(w1 - w0) / 2;
                localShiftY = -(h1 - h0) / 2;
                break;
            case 'e':
                w1 = Math.max(this.minDimension_mm, w0 + localDx);
                localShiftX = (w1 - w0) / 2;
                break;
            case 'w':
                w1 = Math.max(this.minDimension_mm, w0 - localDx);
                localShiftX = -(w1 - w0) / 2;
                break;
            case 's':
                h1 = Math.max(this.minDimension_mm, h0 + localDy);
                localShiftY = (h1 - h0) / 2;
                break;
            case 'n':
                h1 = Math.max(this.minDimension_mm, h0 - localDy);
                localShiftY = -(h1 - h0) / 2;
                break;
        }

        // Convert local center shift to world coordinates by +rotation
        const worldRad = elemRotation * (Math.PI / 180);
        const worldShiftX = localShiftX * Math.cos(worldRad) - localShiftY * Math.sin(worldRad);
        const worldShiftY = localShiftX * Math.sin(worldRad) + localShiftY * Math.cos(worldRad);

        const c1x = c0x + worldShiftX;
        const c1y = c0y + worldShiftY;

        const x1 = c1x - w1 / 2;
        const y1 = c1y - h1 / 2;

        state.updateElement(this.targetElemId, {
            x: Math.round(x1 * 10) / 10,
            y: Math.round(y1 * 10) / 10,
            width: Math.round(w1 * 10) / 10,
            height: Math.round(h1 * 10) / 10
        });
    }

    onPointerUp() {
        if (this.isResizing || this.isModifying) {
            if (this.isModifying && this.targetElemId) {
                const elemObj = state.document.elementsMap[this.targetElemId];
                if (elemObj && elemObj.modifierPoint) {
                    state.updateElement(this.targetElemId, { modifierPoint: { ...elemObj.modifierPoint } });
                }
            }
            this.isResizing = false;
            this.isModifying = false;
            state.isResizing = false;
            this.targetElemId = null;
            this.activeHandle = null;
            historyEngine.endBatch();
        }
    }
}

const resizeEngine = new ResizeEngine();
