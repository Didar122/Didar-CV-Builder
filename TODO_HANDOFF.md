# Fix Handoff

## Completed Fixes

1. **Canvas selection no longer opens Properties**
   - Removed the `selection:change` auto-open listener from `Editor.bindGlobalEvents()` in [core/editor.js](core/editor.js).
   - Canvas selection remains owned by `SelectionManager`; explicit opening remains available from the top-bar toggle and `FloatingToolbar._openProperties()` in [canvas/toolbar.js](canvas/toolbar.js).
   - Empty-page clicks still intentionally open page settings.

2. **Mobile floating toolbar positioning**
   - `FloatingToolbar.update()` now sets the toolbar to `display: flex` before measuring it.
   - `FloatingToolbar._updatePosition()` uses the toolbar's measured `getBoundingClientRect()` width and height instead of only approximate constants, then clamps against the canvas viewport.
   - Browser smoke check at 390x844 confirmed a 159x44 toolbar positioned above the selected node on the initial selection.

3. **Sticky live preview sizing and scaling**
   - Increased preview height through responsive rules in [styles.css](styles.css): 160px on wider screens and 188px on viewports up to 640px.
   - Removed conflicting inline height/min-height values from [index.html](index.html).
   - `CanvasRenderer.renderLivePreview()` now computes rotated bounds from the element's intrinsic dimensions and rotation, then scales the clone to the available preview area. This avoids using viewport-zoomed source bounds as the preview scale basis.
   - Mobile browser check confirmed a 287x188 preview box and a contained clone.

4. **Properties section state retention**
   - Added `PropertyInspector.sectionOpenState`, a parent-level `Map` keyed by section title.
   - `createSectionHeader()` initializes each key only once, reads the retained value during rebuilds, and updates it only when the user clicks the section header.
   - Added a stable `.section-chevron` wrapper so Lucide icon replacement cannot break section toggles.
   - Browser check confirmed an opened section remains open after `propertyInspector.renderInspector()`.

## Validation

- `node --check` passed for [core/editor.js](core/editor.js), [canvas/toolbar.js](canvas/toolbar.js), [panels/properties.js](panels/properties.js), and [canvas/renderer.js](canvas/renderer.js).
- VS Code diagnostics reported no errors in the four changed JavaScript files.
- Browser smoke checks passed for selection behavior, explicit Properties opening, mobile toolbar position, responsive preview sizing, and section retention.

## Remaining Edge Cases / Next Steps

- There is no automated test suite in the repository; browser smoke checks are currently the main behavioral verification.
- Section keys use localized section titles. If titles become user-editable or duplicate titles are introduced, replace the title key with stable section IDs.
- The toolbar intentionally moves below an element when there is insufficient room above it, then clamps inside the viewport.
- Preview rendering skips when the source node is unavailable; the next improvement would be a pure data-based preview fallback for off-page or temporarily hidden nodes.

## State and Handler Summary

- `Editor.bindGlobalEvents()`: explicit right-panel toggle remains the only editor-level panel-open behavior.
- `SelectionManager.handlePointerDown()` / window `pointerup`: selects elements without opening Properties.
- `FloatingToolbar.update()` / `_updatePosition()`: controls selection toolbar visibility and placement.
- `FloatingToolbar._openProperties()`: explicit toolbar Properties action.
- `PropertyInspector.sectionOpenState`: persistent open/closed state across inspector renders.
- `PropertyInspector.createSectionHeader()`: user-controlled section toggle and chevron updates.
- `CanvasRenderer.renderLivePreview()`: intrinsic-size clone scaling and preview rendering.

## Follow-up Fixes (2026-08-21)

- `SelectionManager` no longer opens Properties for quick clicks on empty CV page space; it only clears the current selection.
- `FloatingToolbar` now uses `z-index: 15`, below the Properties/sidebar layers (`z-20` and above), so open sidebars cover the toolbar.
- Clean browser validation confirmed blank-page clicks keep the panel hidden and computed stacking is sidebar `20` versus toolbar `15`.

## UI Fixes (2026-08-21)

- `ZoomEngine.applyZoom()` and the editor-level `zoom:change` binding now update both desktop and mobile percentage labels.
- Mobile header controls can wrap without horizontal overflow, and `#tools-sidebar` supports touch scrolling with `overflow-y: auto`.
- Grid toggles from the rail and Settings share `state.document.settings.showGrid`; renderer rerenders reapply the class, and the non-blocking pseudo-layer sits above page content at `z-index: 1`.
- Bumped the service-worker cache to `didar-cv-v2` and versioned changed asset URLs to prevent stale cached scripts/styles from masking UI fixes.
