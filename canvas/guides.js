/**
 * canvas/guides.js
 * Visual Smart Alignment Guide Line Overlay Renderer.
 */
class GuideRenderer {
    constructor() {
        this.overlayEl = null;
    }

    mount() {
        this.overlayEl = document.getElementById('guides-overlay');
    }

    /**
     * Render active guide lines array
     * @param {Array} guides - [{ type: 'vertical'|'horizontal', pos: number, isCenter: boolean }]
     */
    renderGuides(guides = []) {
        if (!this.overlayEl) {
            this.overlayEl = document.getElementById('guides-overlay');
        }
        if (!this.overlayEl) return;

        this.overlayEl.innerHTML = '';

        guides.forEach(g => {
            const line = document.createElement('div');
            const posPx = g.pos * MM_TO_PX;

            if (g.type === 'vertical') {
                line.className = `guide-line vertical ${g.isCenter ? 'center-guide' : ''}`;
                line.style.left = `${posPx}px`;
            } else {
                line.className = `guide-line horizontal ${g.isCenter ? 'center-guide' : ''}`;
                line.style.top = `${posPx}px`;
            }

            this.overlayEl.appendChild(line);
        });
    }

    /**
     * Clear all guide lines
     */
    clearGuides() {
        if (this.overlayEl) {
            this.overlayEl.innerHTML = '';
        }
    }
}

const guideRenderer = new GuideRenderer();
