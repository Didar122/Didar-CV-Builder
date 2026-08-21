/**
 * core/editor.js
 * Main Editor Controller & Module Orchestrator.
 * Wires Theme switching (Light/Dark), Settings Modal, Sidebar toggles, and Autosave status.
 */
class Editor {
    constructor() {
        this.initialized = false;
    }

    async init() {
        if (this.initialized) return;

        console.log('[Editor] Initializing Didar CV Builder Core Engine...');

        try {
            await storage.init();
        } catch (err) {
            console.warn('[Editor] Storage engine warning:', err);
        }

        this.bindGlobalEvents();
        this.bindSettingsModal();
        this.bindSaveStatusBadge();

        this.initialized = true;
        events.emit('editor:ready', { editor: this });
    }

    bindGlobalEvents() {
        const titleInput = document.getElementById('doc-title-input');
        if (titleInput) {
            titleInput.addEventListener('input', (e) => {
                state.document.metadata.title = e.target.value;
                state.document.touch();
                state.setSaveStatus('unsaved');
            });
        }

        // Sidebar Tab Switching with automatic drawer re-opening (Issue #7)
        const sidebarTabs = document.querySelectorAll('.sidebar-tab');
        const drawerPanel = document.getElementById('drawer-panel');

        sidebarTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                sidebarTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                const tabName = tab.getAttribute('data-tab');
                state.activeTab = tabName;

                // Re-open left drawer if closed
                if (drawerPanel && drawerPanel.classList.contains('hidden')) {
                    drawerPanel.classList.remove('hidden');
                    state.isDrawerOpen = true;
                }

                events.emit('panel:tab_change', { tab: tabName });
            });
        });

        // Close Left Drawer Button
        const closeDrawerBtn = document.getElementById('btn-close-drawer');
        if (closeDrawerBtn && drawerPanel) {
            closeDrawerBtn.addEventListener('click', () => {
                drawerPanel.classList.add('hidden');
                state.isDrawerOpen = false;
                events.emit('panel:toggle', { isOpen: false });
            });
        }

        // Right Sidebar Toggle (Issue #25)
        const closeRightBtn = document.getElementById('btn-close-right-panel');
        const toggleRightBtn = document.getElementById('btn-toggle-right-panel');
        const rightPanel = document.getElementById('properties-panel');

        if (closeRightBtn && rightPanel) {
            closeRightBtn.addEventListener('click', () => {
                rightPanel.classList.add('hidden');
            });
        }

        if (toggleRightBtn && rightPanel) {
            toggleRightBtn.addEventListener('click', () => {
                rightPanel.classList.toggle('hidden');
            });
        }

        // Theme Toggle Buttons (Issue #1)
        const themeToggleHeader = document.getElementById('btn-theme-toggle');
        if (themeToggleHeader) {
            themeToggleHeader.addEventListener('click', () => this.toggleTheme());
        }

        // Zoom Buttons (Desktop & Mobile)
        const zoomInBtn = document.getElementById('btn-zoom-in');
        const zoomOutBtn = document.getElementById('btn-zoom-out');
        const zoomFitBtn = document.getElementById('btn-zoom-fit');

        const zoomInMobile = document.getElementById('btn-zoom-in-mobile');
        const zoomOutMobile = document.getElementById('btn-zoom-out-mobile');
        const zoomFitMobile = document.getElementById('btn-zoom-fit-mobile');
        const undoMobile = document.getElementById('btn-undo-mobile');
        const redoMobile = document.getElementById('btn-redo-mobile');

        if (zoomInBtn) zoomInBtn.addEventListener('click', () => state.setZoom(state.zoomLevel + 0.1));
        if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => state.setZoom(state.zoomLevel - 0.1));
        if (zoomFitBtn) zoomFitBtn.addEventListener('click', () => events.emit('zoom:fit'));

        if (zoomInMobile) zoomInMobile.addEventListener('click', () => state.setZoom(state.zoomLevel + 0.1));
        if (zoomOutMobile) zoomOutMobile.addEventListener('click', () => state.setZoom(state.zoomLevel - 0.1));
        if (zoomFitMobile) zoomFitMobile.addEventListener('click', () => events.emit('zoom:fit'));
        if (undoMobile) undoMobile.addEventListener('click', () => historyEngine.undo());
        if (redoMobile) redoMobile.addEventListener('click', () => historyEngine.redo());

        const updateZoomLabels = (zoomLevel) => {
            const label = `${Math.round(zoomLevel * 100)}%`;
            const desktopLabel = document.getElementById('btn-zoom-val');
            const mobileLabel = document.getElementById('btn-zoom-val-mobile');
            if (desktopLabel) desktopLabel.textContent = label;
            if (mobileLabel) mobileLabel.textContent = label;
        };
        events.on('zoom:change', ({ zoomLevel }) => updateZoomLabels(zoomLevel));
        updateZoomLabels(state.zoomLevel);

        // Toggle Grid Button
        const toggleGridBtn = document.getElementById('btn-toggle-grid');
        if (toggleGridBtn) {
            toggleGridBtn.addEventListener('click', () => {
                state.document.settings.showGrid = !state.document.settings.showGrid;
                this.applyGridVisibility();
                events.emit('state:change', { type: 'grid:toggle' });
            });
        }
    }

    /**
     * Settings Modal Handlers (Issue #2)
     */
    bindSettingsModal() {
        const modal = document.getElementById('settings-modal');
        const openBtn = document.getElementById('btn-open-settings');
        const closeBtns = document.querySelectorAll('.settings-close');
        const lightBtn = document.getElementById('set-theme-light');
        const darkBtn = document.getElementById('set-theme-dark');
        const chkGrid = document.getElementById('chk-settings-grid');

        if (openBtn && modal) {
            openBtn.addEventListener('click', () => {
                if (chkGrid) chkGrid.checked = !!state.document.settings.showGrid;
                modal.classList.remove('hidden');
            });
        }

        closeBtns.forEach(btn => {
            btn?.addEventListener('click', () => modal.classList.add('hidden'));
        });

        if (lightBtn) {
            lightBtn.addEventListener('click', () => {
                document.documentElement.classList.remove('dark');
                localStorage.setItem('didar_theme', 'light');
            });
        }

        if (darkBtn) {
            darkBtn.addEventListener('click', () => {
                document.documentElement.classList.add('dark');
                localStorage.setItem('didar_theme', 'dark');
            });
        }

        if (chkGrid) {
            chkGrid.addEventListener('change', (e) => {
                state.document.settings.showGrid = e.target.checked;
                this.applyGridVisibility();
                events.emit('state:change', { type: 'grid:toggle' });
            });
        }
    }

    applyGridVisibility() {
        const pageEl = document.getElementById('document-page');
        if (pageEl) {
            pageEl.classList.toggle('show-grid', !!state.document.settings.showGrid);
        }
    }

    toggleTheme() {
        const isDark = document.documentElement.classList.contains('dark');
        if (isDark) {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('didar_theme', 'light');
        } else {
            document.documentElement.classList.add('dark');
            localStorage.setItem('didar_theme', 'dark');
        }
    }

    bindSaveStatusBadge() {
        const dot = document.getElementById('save-status-dot');
        const text = document.getElementById('save-status-text');
        
        events.on('save:status', ({ status }) => {
            if (!dot || !text) return;
            if (status === 'saved') {
                dot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-500';
                text.textContent = 'پاشەکەوتکراوە';
            } else if (status === 'saving') {
                dot.className = 'w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping';
                text.textContent = 'پاشەکەوت دەکرێت...';
            } else {
                dot.className = 'w-2.5 h-2.5 rounded-full bg-rose-500';
                text.textContent = 'گۆڕانکاری نەپارێزراو';
            }
        });
    }
}

const editor = new Editor();
