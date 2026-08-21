/**
 * canvas/toolbar.js
 * FloatingToolbar — Contextual action bar that appears above selected elements.
 *
 * Features:
 * - Stays inside viewport bounds regardless of element position
 * - Hidden during drag/resize — reappears when gesture ends
 * - Upright and viewport-relative (unaffected by canvas zoom/rotation)
 * - Buttons: Open Properties | Duplicate | Delete | Move Handle
 * - Light & Dark theme support
 */
class FloatingToolbar {
    constructor() {
        this._el = null;
        this._visible = false;
        this._selectedId = null;
        this._isDragging = false;
        this._isResizing = false;
        this._isRotating = false;
        this._rafId = null;
    }

    mount() {
        this._createElement();
        this._bindEvents();
    }

    // ── DOM Creation ─────────────────────────────────────────────────────────

    _createElement() {
        const el = document.createElement('div');
        el.id = 'floating-toolbar';
        el.setAttribute('role', 'toolbar');
        el.setAttribute('aria-label', 'Element Actions');
        el.style.cssText = `
            position: fixed;
            z-index: 15;
            display: none;
            align-items: center;
            gap: 2px;
            padding: 5px 8px;
            border-radius: 14px;
            pointer-events: auto;
            user-select: none;
            touch-action: none;
            transition: opacity 0.15s ease, transform 0.15s ease;
            transform-origin: bottom center;
        `;

        el.innerHTML = `
            <!-- Move / Grab Handle -->
            <button id="ftb-move" title="گواستنەوە (Move)" data-action="move"
                style="cursor: grab; touch-action: none;"
                class="ftb-btn ftb-move-handle">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="5 9 2 12 5 15"/><polyline points="9 5 12 2 15 5"/>
                    <polyline points="15 19 12 22 9 19"/><polyline points="19 9 22 12 19 15"/>
                    <line x1="2" y1="12" x2="22" y2="12"/><line x1="12" y1="2" x2="12" y2="22"/>
                </svg>
            </button>

            <!-- Rotate 15 degrees clockwise -->
            <button id="ftb-rotate" title="سوڕاندن (Rotate)" data-action="rotate" class="ftb-btn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21 12a9 9 0 1 1-2.64-6.36"/>
                    <polyline points="21 3 21 9 15 9"/>
                </svg>
            </button>

            <div class="ftb-sep"></div>

            <!-- Open Properties -->
            <button id="ftb-properties" title="تایبەتمەندییەکان (Properties)" data-action="properties" class="ftb-btn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/>
                    <line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/>
                    <line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/>
                    <line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/>
                    <line x1="17" y1="16" x2="23" y2="16"/>
                </svg>
            </button>

            <!-- Duplicate -->
            <button id="ftb-duplicate" title="دووبارەکردنەوە (Duplicate)" data-action="duplicate" class="ftb-btn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                </svg>
            </button>

            <!-- Delete -->
            <button id="ftb-delete" title="سڕینەوە (Delete)" data-action="delete" class="ftb-btn ftb-delete">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                    <path d="M10 11v6"/><path d="M14 11v6"/>
                    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                </svg>
            </button>
        `;

        // Inject styles
        if (!document.getElementById('ftb-styles')) {
            const style = document.createElement('style');
            style.id = 'ftb-styles';
            style.textContent = `
                #floating-toolbar {
                    background: rgba(255,255,255,0.95);
                    border: 1px solid rgba(148,163,184,0.5);
                    box-shadow: 0 8px 32px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.08);
                    backdrop-filter: blur(12px);
                    -webkit-backdrop-filter: blur(12px);
                }
                .dark #floating-toolbar {
                    background: rgba(15,23,42,0.95);
                    border-color: rgba(51,65,85,0.7);
                    box-shadow: 0 8px 32px rgba(0,0,0,0.4), 0 2px 8px rgba(0,0,0,0.3);
                }
                .ftb-btn {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 32px;
                    height: 32px;
                    border-radius: 8px;
                    border: none;
                    background: transparent;
                    color: #475569;
                    cursor: pointer;
                    transition: background 0.12s, color 0.12s, transform 0.1s;
                    flex-shrink: 0;
                }
                .dark .ftb-btn { color: #94a3b8; }
                .ftb-btn:hover {
                    background: rgba(99,102,241,0.1);
                    color: #4f46e5;
                    transform: scale(1.08);
                }
                .dark .ftb-btn:hover {
                    background: rgba(99,102,241,0.2);
                    color: #818cf8;
                }
                .ftb-btn:active { transform: scale(0.95); }
                .ftb-move-handle { color: #64748b; cursor: grab; }
                .ftb-move-handle:active { cursor: grabbing; }
                .ftb-delete:hover {
                    background: rgba(239,68,68,0.1) !important;
                    color: #ef4444 !important;
                }
                .dark .ftb-delete:hover {
                    background: rgba(239,68,68,0.2) !important;
                    color: #f87171 !important;
                }
                .ftb-sep {
                    width: 1px;
                    height: 20px;
                    background: rgba(148,163,184,0.4);
                    margin: 0 2px;
                    flex-shrink: 0;
                }
                .dark .ftb-sep { background: rgba(51,65,85,0.7); }
            `;
            document.head.appendChild(style);
        }

        document.body.appendChild(el);
        this._el = el;
    }

    _bindEvents() {
        if (!this._el) return;

        // Button actions
        this._el.addEventListener('pointerdown', (e) => {
            const btn = e.target.closest('[data-action]');
            if (!btn) return;
            e.stopPropagation();

            const action = btn.dataset.action;
            if (action === 'properties') this._openProperties();
            else if (action === 'duplicate') this._duplicate();
            else if (action === 'delete')    this._delete();
            else if (action === 'move')      this._startMoveDelegate(e);
            else if (action === 'rotate')    this._startRotateDelegate(e);
        });

        // Hide toolbar during drag
        events.on('drag:start',   () => { this._isDragging = true;  this._hideTemporarily(); });
        events.on('drag:end',     () => { this._isDragging = false; this._updatePosition(); });

        // Hide toolbar during resize
        events.on('resize:start', () => { this._isResizing = true;  this._hideTemporarily(); });
        events.on('resize:end',   () => { this._isResizing = false; this._updatePosition(); });

        // Update on selection change
        events.on('selection:change', (data) => this.update(data?.selectedIds || []));

        // Re-position on scroll/zoom
        const viewport = document.getElementById('canvas-viewport');
        if (viewport) {
            viewport.addEventListener('scroll', () => {
                if (this._visible && !this._isDragging) this._updatePosition();
            }, { passive: true });
        }
        events.on('zoom:change', () => {
            if (this._visible && !this._isDragging) this._updatePosition();
        });

        // Hide on Escape
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') this.hide();
        });
    }

    // ── Public API ───────────────────────────────────────────────────────────

    update(selectedIds) {
        if (!selectedIds || selectedIds.length !== 1) {
            this.hide();
            return;
        }
        this._selectedId = selectedIds[0];
        this._visible = true;
        // Make the toolbar measurable before calculating its fixed position.
        this._el.style.display = 'flex';
        this._updatePosition();
    }

    hide() {
        this._visible = false;
        this._selectedId = null;
        if (this._el) this._el.style.display = 'none';
    }

    _hideTemporarily() {
        if (this._el) this._el.style.opacity = '0';
    }

    // ── Positioning ──────────────────────────────────────────────────────────

    _updatePosition() {
        if (!this._visible || !this._selectedId || !this._el) return;

        const elemNode = document.getElementById(`node-${this._selectedId}`);
        if (!elemNode) { this.hide(); return; }

        const viewport  = document.getElementById('canvas-viewport');
        const elemRect  = elemNode.getBoundingClientRect();
        const vpRect    = viewport ? viewport.getBoundingClientRect() : { top: 0, left: 0, right: window.innerWidth, bottom: window.innerHeight };

        const toolbarRect = this._el.getBoundingClientRect();
        const TOOLBAR_H = toolbarRect.height || 44;
        const TOOLBAR_W = toolbarRect.width || 190;
        const MARGIN    = 8;
        // The rotation handle sits 32px above the element top + 2px border = 34px.
        // Add extra clearance so toolbar floats comfortably above it.
        const ROTATION_CLEARANCE = 44;

        // Preferred position: centered below the selected element.
        let top  = elemRect.bottom + MARGIN;
        let left = elemRect.left + (elemRect.width / 2) - (TOOLBAR_W / 2);

        // If there is not enough room below, fall back above the element.
        if (top + TOOLBAR_H > vpRect.bottom - MARGIN) {
            top = elemRect.top - TOOLBAR_H - MARGIN - ROTATION_CLEARANCE;
        }

        // Clamp horizontally inside viewport
        left = Math.max(vpRect.left + MARGIN, Math.min(left, vpRect.right - TOOLBAR_W - MARGIN));

        // Clamp vertically inside viewport
        top = Math.max(vpRect.top + MARGIN, Math.min(top, vpRect.bottom - TOOLBAR_H - MARGIN));

        this._el.style.display  = 'flex';
        this._el.style.opacity  = '1';
        this._el.style.top      = `${top}px`;
        this._el.style.left     = `${left}px`;
    }

    // ── Actions ──────────────────────────────────────────────────────────────

    _openProperties() {
        const panel = document.getElementById('properties-panel');
        if (panel) panel.classList.remove('hidden');
    }

    _startRotateDelegate(toolbarPointerEvent) {
        if (!this._selectedId) return;
        const elem = state.document.elementsMap[this._selectedId];
        if (!elem || elem.locked) return;

        const elemNode = document.getElementById(`node-${this._selectedId}`);
        if (!elemNode) return;

        const elemRect = elemNode.getBoundingClientRect();
        const centerX = elemRect.left + elemRect.width / 2;
        const centerY = elemRect.top + elemRect.height / 2;
        const startAngle = Math.atan2(
            toolbarPointerEvent.clientY - centerY,
            toolbarPointerEvent.clientX - centerX
        );
        const startRotation = elem.rotation || 0;

        this._isRotating = true;
        this._hideTemporarily();
        historyEngine.startBatch();

        const onPointerMove = (e) => {
            if (!this._isRotating) return;
            const currentAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
            const deltaDegrees = (currentAngle - startAngle) * (180 / Math.PI);
            const rotation = ((startRotation + deltaDegrees) % 360 + 360) % 360;
            state.updateElement(this._selectedId, { rotation });
        };

        const onPointerEnd = () => {
            if (!this._isRotating) return;
            this._isRotating = false;
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerup', onPointerEnd);
            window.removeEventListener('pointercancel', onPointerEnd);
            historyEngine.endBatch();
            this._updatePosition();
        };

        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerEnd, { once: true });
        window.addEventListener('pointercancel', onPointerEnd, { once: true });
    }

    _duplicate() {
        if (!this._selectedId) return;
        if (typeof clipboard !== 'undefined' && clipboard.duplicateSelected) {
            clipboard.duplicateSelected();
        } else {
            // Fallback: manual duplicate
            const elem = state.document.elementsMap[this._selectedId];
            if (elem && typeof createElement !== 'undefined') {
                const copy = createElement(elem.type, {
                    ...JSON.parse(JSON.stringify(elem)),
                    id: undefined,
                    x: elem.x + 5,
                    y: elem.y + 5
                });
                state.addElement(copy);
                state.setSelection(copy.id, false);
            }
        }
    }

    _delete() {
        if (!this._selectedId) return;
        state.deleteElement(this._selectedId);
        this.hide();
    }

    /**
     * Move Handle — Relative-offset drag delegation.
     * Captures the pointer and drives element position via direct delta calculation.
     * No synthetic events, no teleporting — the element moves by exactly (dx, dy).
     */
    _startMoveDelegate(toolbarPointerEvent) {
        if (!this._selectedId) return;

        const elemObj = state.document.elementsMap[this._selectedId];
        if (!elemObj || elemObj.locked) return;

        // Record starting state
        const startClientX = toolbarPointerEvent.clientX;
        const startClientY = toolbarPointerEvent.clientY;
        const startElemX   = elemObj.x;
        const startElemY   = elemObj.y;
        const zoom         = state.zoomLevel || 1.0;

        // Set grab cursor on body
        document.body.style.cursor = 'grabbing';
        this._hideTemporarily();

        // Start history batch
        historyEngine.startBatch();
        state.isDragging = true;
        events.emit('drag:start', { elemId: this._selectedId });

        const onMove = (e) => {
            const deltaXpx = e.clientX - startClientX;
            const deltaYpx = e.clientY - startClientY;

            // Convert pixel delta to mm using current zoom level
            const deltaXmm = deltaXpx / (MM_TO_PX * zoom);
            const deltaYmm = deltaYpx / (MM_TO_PX * zoom);

            state.updateElement(this._selectedId, {
                x: Math.round((startElemX + deltaXmm) * 10) / 10,
                y: Math.round((startElemY + deltaYmm) * 10) / 10
            });
        };

        const onUp = () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onUp);

            document.body.style.cursor = '';
            state.isDragging = false;
            historyEngine.endBatch();
            events.emit('drag:end');
            guideRenderer.clearGuides();

            // Reshow toolbar at new position
            this._updatePosition();
        };

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup',   onUp);
        window.addEventListener('pointercancel', onUp);
    }
}

const floatingToolbar = new FloatingToolbar();
