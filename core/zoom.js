/**
 * core/zoom.js
 * Zoom & Canvas Pan Engine (Viewport Panning, Mouse Wheel, Fit-to-Screen Math).
 */
class ZoomEngine {
    constructor() {
        this.viewportEl = null;
        this.stageEl = null;
        this.zoomDisplayEl = null;
        this.isPanning = false;
        this.panStartX = 0;
        this.panStartY = 0;
        this.scrollLeftStart = 0;
        this.scrollTopStart = 0;
        this._pinching = false;
    }

    mount() {
        this.viewportEl = document.getElementById('canvas-viewport');
        this.stageEl = document.getElementById('canvas-stage');
        this.zoomDisplayEl = document.getElementById('btn-zoom-val');
        this.mobileZoomDisplayEl = document.getElementById('btn-zoom-val-mobile');

        if (!this.viewportEl || !this.stageEl) return;

        events.on('zoom:change', ({ zoomLevel }) => this.applyZoom(zoomLevel));
        this.applyZoom(state.zoomLevel);
        events.on('zoom:fit', () => this.fitToViewport());
        this.viewportEl.addEventListener('wheel', (e) => this.handleWheel(e), { passive: false });

        // Center canvas stage in viewport on boot & resize
        setTimeout(() => this.centerViewport(), 100);
        window.addEventListener('resize', () => this.centerViewport());

        // Background Canvas Panning Engine (Issue #4)
        this.viewportEl.addEventListener('pointerdown', (e) => {
            // On phones, reserve one-finger input for element interaction.
            // Page pan is handled by TouchGestureEngine's two-finger gesture.
            if (e.pointerType === 'touch') return;

            const isBlankSpace = !e.target.closest('.cv-element') &&
                                 !e.target.closest('.selection-handle') &&
                                 !e.target.closest('.rotation-handle') &&
                                 !e.target.closest('.modifier-handle');

            // Pan if clicking on canvas viewport background or blank page space
            if (e.button === 0 && isBlankSpace) {
                this.isPanning = true;
                this.panStartX = e.clientX;
                this.panStartY = e.clientY;
                this.scrollLeftStart = this.viewportEl.scrollLeft;
                this.scrollTopStart = this.viewportEl.scrollTop;
                this.viewportEl.style.cursor = 'grabbing';
            }
        });

        window.addEventListener('pointermove', (e) => {
            if (this.isPanning) {
                const dx = e.clientX - this.panStartX;
                const dy = e.clientY - this.panStartY;
                this.viewportEl.scrollLeft = this.scrollLeftStart - dx;
                this.viewportEl.scrollTop = this.scrollTopStart - dy;
            }
        });

        window.addEventListener('pointerup', () => {
            if (this.isPanning) {
                this.isPanning = false;
                this.viewportEl.style.cursor = 'grab';
            }
        });

        setTimeout(() => this.fitToViewport(), 100);
    }

    applyZoom(zoomLevel) {
        if (!this.stageEl) return;
        this.stageEl.style.transform = `scale(${zoomLevel})`;

        // Apply symmetric padding around stage with margin auto so stage can scroll freely in all 4 directions
        const extraPad = Math.max(600, Math.round(zoomLevel * 800));
        this.stageEl.style.padding = `${extraPad}px`;
        this.stageEl.style.margin = 'auto';

        if (this.zoomDisplayEl) {
            this.zoomDisplayEl.textContent = `${Math.round(zoomLevel * 100)}%`;
        }
        const mobileZoomDisplayEl = this.mobileZoomDisplayEl || document.getElementById('btn-zoom-val-mobile');
        if (mobileZoomDisplayEl) {
            mobileZoomDisplayEl.textContent = `${Math.round(zoomLevel * 100)}%`;
        }
    }

    beginPinch() {
        this._pinching = true;
        if (this.stageEl) this.stageEl.style.transition = 'none';
    }

    endPinch() {
        this._pinching = false;
        if (this.stageEl) this.stageEl.style.transition = '';
    }

    handleWheel(e) {
        if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            const delta = e.deltaY > 0 ? -0.05 : 0.05;
            state.setZoom(state.zoomLevel + delta);
        }
    }

    centerViewport() {
        if (!this.viewportEl) return;
        const pageEl = document.getElementById('document-page');
        if (!pageEl) {
            this.viewportEl.scrollLeft = Math.max(0, (this.viewportEl.scrollWidth - this.viewportEl.clientWidth) / 2);
            this.viewportEl.scrollTop = Math.max(0, (this.viewportEl.scrollHeight - this.viewportEl.clientHeight) / 2);
            return;
        }

        const pageRect = pageEl.getBoundingClientRect();
        const vpRect = this.viewportEl.getBoundingClientRect();

        const diffX = (pageRect.left + pageRect.width / 2) - (vpRect.left + vpRect.width / 2);
        const diffY = (pageRect.top + pageRect.height / 2) - (vpRect.top + vpRect.height / 2);

        this.viewportEl.scrollLeft += diffX;
        this.viewportEl.scrollTop += diffY;
    }

    /**
     * Compute 100% Zoom Fit Math so the entire CV page fits inside viewport comfortably
     */
    fitToViewport() {
        if (!this.viewportEl) return;
        const viewportHeight = this.viewportEl.clientHeight - 80;
        const viewportWidth = this.viewportEl.clientWidth - 80;

        const pageHeightPx = state.document.settings.height * 3.7795;
        const pageWidthPx = state.document.settings.width * 3.7795;

        if (pageHeightPx > 0 && pageWidthPx > 0) {
            const fitZoomH = viewportHeight / pageHeightPx;
            const fitZoomW = viewportWidth / pageWidthPx;
            const fitZoom = Math.min(1.0, Math.max(0.3, Math.min(fitZoomH, fitZoomW)));
            state.setZoom(fitZoom);

            setTimeout(() => this.centerViewport(), 50);
        }
    }
}

const zoomEngine = new ZoomEngine();
