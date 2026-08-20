/**
 * canvas/rotate.js
 * Rotation Handle Interaction Engine with Angle Snapping (0°, 45°, 90°, 180°).
 */
class RotateEngine {
    constructor() {
        this.isRotating = false;
        this.targetElemId = null;
        this.centerPointPx = { x: 0, y: 0 };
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
        const handle = e.target.closest('.rotation-handle');
        if (!handle) return;

        e.stopPropagation();

        const elemId = handle.dataset.elementId;
        const elemObj = state.document.elementsMap[elemId];
        if (!elemObj || elemObj.locked) return;

        this.isRotating = true;
        state.isRotating = true;
        historyEngine.startBatch();
        this.targetElemId = elemId;

        // Calculate element center point in screen pixels
        const elemNode = document.getElementById(`node-${elemId}`);
        if (elemNode) {
            const rect = elemNode.getBoundingClientRect();
            this.centerPointPx = {
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2
            };
        }
    }

    onPointerMove(e) {
        if (!this.isRotating || !this.targetElemId) return;

        // Calculate angle in degrees relative to center point
        const dx = e.clientX - this.centerPointPx.x;
        const dy = e.clientY - this.centerPointPx.y;

        let radians = Math.atan2(dy, dx);
        let degrees = Math.round(radians * (180 / Math.PI)) + 90;

        if (degrees < 0) degrees += 360;
        degrees = degrees % 360;

        // Angle Snapping (0°, 45°, 90°, 180°, 270°) when within 4 degrees or Shift is held
        const snapAngles = [0, 45, 90, 135, 180, 225, 270, 315, 360];
        for (const snapAngle of snapAngles) {
            if (Math.abs(degrees - snapAngle) <= 4 || e.shiftKey && Math.abs(degrees - snapAngle) <= 10) {
                degrees = snapAngle % 360;
                break;
            }
        }

        state.updateElement(this.targetElemId, { rotation: degrees });
    }

    onPointerUp() {
        if (this.isRotating) {
            this.isRotating = false;
            state.isRotating = false;
            this.targetElemId = null;
            historyEngine.endBatch();
        }
    }
}

const rotateEngine = new RotateEngine();
