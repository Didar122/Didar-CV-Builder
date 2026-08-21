/**
 * canvas/touch.js
 * TouchGestureEngine — Mobile Pinch-to-Zoom & Two-Finger Pan for the CV Canvas.
 * Single-finger touches pass through untouched to element selection/drag.
 * Two-finger touch activates pan & pinch — no interference with element interactions.
 */
class TouchGestureEngine {
    constructor() {
        this.active = false;
        this.startTouches = null;
        this.startZoom = 1;
        this.startScrollLeft = 0;
        this.startScrollTop = 0;
        this.startMidX = 0;
        this.startMidY = 0;
        this._viewportEl = null;
        this._rafId = 0;
        this._pendingZoom = null;
        this._pendingScroll = null;
    }

    mount() {
        this._viewportEl = document.getElementById('canvas-viewport');
        if (!this._viewportEl) return;

        // Use non-passive listeners so we can call preventDefault on pinch
        this._viewportEl.addEventListener('touchstart',  (e) => this._onTouchStart(e),  { passive: false });
        this._viewportEl.addEventListener('touchmove',   (e) => this._onTouchMove(e),   { passive: false });
        this._viewportEl.addEventListener('touchend',    (e) => this._onTouchEnd(e),    { passive: true });
        this._viewportEl.addEventListener('touchcancel', (e) => this._onTouchEnd(e),    { passive: true });
    }

    _onTouchStart(e) {
        if (e.touches.length !== 2) return; // Only handle two-finger gestures

        // Prevent element drag from firing on two-finger gesture
        e.preventDefault();

        this.active = true;
        if (typeof zoomEngine.beginPinch === 'function') zoomEngine.beginPinch();
        this.startTouches = this._getTouches(e);
        this.startZoom = state.zoomLevel || 1.0;
        this.startScrollLeft = this._viewportEl.scrollLeft;
        this.startScrollTop  = this._viewportEl.scrollTop;

        const mid = this._midpoint(this.startTouches[0], this.startTouches[1]);
        this.startMidX = mid.x;
        this.startMidY = mid.y;
    }

    _onTouchMove(e) {
        if (!this.active || e.touches.length !== 2) return;
        e.preventDefault();

        const current = this._getTouches(e);
        const startDist   = this._distance(this.startTouches[0], this.startTouches[1]);
        const currentDist = this._distance(current[0], current[1]);

        const currentMid = this._midpoint(current[0], current[1]);
        const panDX = this.startMidX - currentMid.x;
        const panDY = this.startMidY - currentMid.y;

        if (startDist > 0) {
            const scale = currentDist / startDist;
            this._pendingZoom = Math.min(4.0, Math.max(0.15, this.startZoom * scale));
        }
        this._pendingScroll = {
            left: this.startScrollLeft + panDX,
            top: this.startScrollTop + panDY
        };

        if (!this._rafId) {
            this._rafId = requestAnimationFrame(() => {
                this._rafId = 0;
                if (!this.active) return;
                if (this._pendingZoom !== null) {
                    state.setZoom(this._pendingZoom);
                }
                if (this._pendingScroll) {
                    this._viewportEl.scrollLeft = this._pendingScroll.left;
                    this._viewportEl.scrollTop = this._pendingScroll.top;
                }
            });
        }
    }

    _onTouchEnd(e) {
        if (e.touches.length < 2) {
            this.active = false;
            this.startTouches = null;
            this._pendingZoom = null;
            this._pendingScroll = null;
            if (this._rafId) {
                cancelAnimationFrame(this._rafId);
                this._rafId = 0;
            }
            if (typeof zoomEngine.endPinch === 'function') zoomEngine.endPinch();
        }
    }

    // ── Helpers ─────────────────────────────────────────────────────────────

    _getTouches(e) {
        return [
            { x: e.touches[0].clientX, y: e.touches[0].clientY },
            { x: e.touches[1].clientX, y: e.touches[1].clientY }
        ];
    }

    _distance(a, b) {
        return Math.hypot(b.x - a.x, b.y - a.y);
    }

    _midpoint(a, b) {
        return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    }
}

const touchGestureEngine = new TouchGestureEngine();
