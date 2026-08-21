/**
 * app.js
 * Didar CV Builder Entry Point Application Bootstrapper.
 * All modules loaded as plain global scripts via index.html — no build step needed.
 */

document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 Starting Didar CV Builder...');

    // Initialize Lucide Icons
    if (window.lucide) {
        window.lucide.createIcons();
    }

    // Initialize Editor Core
    await editor.init();

    // Mount Visual Canvas Renderer & Interaction Engines
    renderer.mount();
    zoomEngine.mount();
    selectionManager.mount();
    dragEngine.mount();
    resizeEngine.mount();
    rotateEngine.mount();
    guideRenderer.mount();
    textEditor.mount();
    propertyInspector.mount();
    historyEngine.mount();
    keyboardEngine.mount();
    touchGestureEngine.mount();
    floatingToolbar.mount();

    // Mount Export & AI Engines
    pdfExporter.mount();
    geminiAI.mount();

    // Mount Left Drawer Panels
    templatePanel.mount();
    layersPanel.mount();
    pagesPanel.mount();
    assetsPanel.mount();

    // Both sidebars (drawer panel & properties panel) stay closed on startup

    // Create Initial Sample Kurdish CV Elements for Phase 1-10 Testing
    setupInitialKurdishCVData();
});

/**
 * Populate initial sample elements into state for phase 1 demo
 */
function setupInitialKurdishCVData() {
    const page = state.getActivePage();
    if (page.elements.length === 0) {
        // Welcome text in Kurdish Sorani in the middle of initial blank page
        state.addElement(createElement('heading', {
            x: 20,
            y: 135,
            width: 170,
            height: 25,
            style: {
                color: '#64748b',
                fontSize: 17,
                fontWeight: 700,
                align: 'center',
                dir: 'rtl',
                lineHeight: 1.5
            },
            content: {
                text: 'سیڤی تایبەتی خۆت دروست بکە یان قاڵبێک لە قاڵبەکان هەڵبژێرە'
            }
        }));

        // Clear selection on startup and explicitly hide properties panel
        state.clearSelection();
    }

    // Force hide both left drawer and right properties sidebars on startup
    const drawerPanel = document.getElementById('drawer-panel');
    const propertiesPanel = document.getElementById('properties-panel');
    if (drawerPanel) drawerPanel.classList.add('hidden');
    if (propertiesPanel) propertiesPanel.classList.add('hidden');
}
