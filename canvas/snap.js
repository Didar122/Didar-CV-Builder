/**
 * canvas/snap.js
 * Mathematical Smart Alignment & Boundary Snapping Engine.
 */
const SNAP_THRESHOLD_MM = 2.0; // 2mm snapping distance

class SnapEngine {
    /**
     * Compute snapped coordinates and guide lines for an element being dragged
     * @param {Object} draggedElem - The element being moved
     * @param {number} newX - Proposed X position in mm
     * @param {number} newY - Proposed Y position in mm
     * @returns {Object} { snappedX, snappedY, guides: [] }
     */
    static computeSnap(draggedElem, newX, newY) {
        if (!state.document.settings.snapToGuides) {
            return { snappedX: newX, snappedY: newY, guides: [] };
        }

        const width = draggedElem.width;
        const height = draggedElem.height;
        const pageW = state.document.settings.width; // 210mm
        const pageH = state.document.settings.height; // 297mm

        let snappedX = newX;
        let snappedY = newY;
        const activeGuides = [];

        // Dragged element edges & center points
        const left = newX;
        const right = newX + width;
        const centerX = newX + width / 2;

        const top = newY;
        const bottom = newY + height;
        const centerY = newY + height / 2;

        // 1. Page Center Alignment Checks
        if (Math.abs(centerX - pageW / 2) <= SNAP_THRESHOLD_MM) {
            snappedX = pageW / 2 - width / 2;
            activeGuides.push({ type: 'vertical', pos: pageW / 2, isCenter: true });
        }
        if (Math.abs(centerY - pageH / 2) <= SNAP_THRESHOLD_MM) {
            snappedY = pageH / 2 - height / 2;
            activeGuides.push({ type: 'horizontal', pos: pageH / 2, isCenter: true });
        }

        // 2. Page Margin Snap Checks (15mm standard margins)
        if (Math.abs(left - 15) <= SNAP_THRESHOLD_MM) {
            snappedX = 15;
            activeGuides.push({ type: 'vertical', pos: 15 });
        }
        if (Math.abs(right - (pageW - 15)) <= SNAP_THRESHOLD_MM) {
            snappedX = pageW - 15 - width;
            activeGuides.push({ type: 'vertical', pos: pageW - 15 });
        }

        // 3. Other Elements Alignment Checks
        const activePage = state.getActivePage();
        if (activePage) {
            activePage.elements.forEach(otherId => {
                if (otherId === draggedElem.id || state.selectedElementIds.has(otherId)) return;
                const other = state.document.elementsMap[otherId];
                if (!other || other.hidden) return;

                const oLeft = other.x;
                const oRight = other.x + other.width;
                const oCenterX = other.x + other.width / 2;

                const oTop = other.y;
                const oBottom = other.y + other.height;
                const oCenterY = other.y + other.height / 2;

                // Vertical Snapping (Left to Left, Right to Right, Left to Right, Center to Center)
                if (Math.abs(left - oLeft) <= SNAP_THRESHOLD_MM) {
                    snappedX = oLeft;
                    activeGuides.push({ type: 'vertical', pos: oLeft });
                } else if (Math.abs(right - oRight) <= SNAP_THRESHOLD_MM) {
                    snappedX = oRight - width;
                    activeGuides.push({ type: 'vertical', pos: oRight });
                } else if (Math.abs(centerX - oCenterX) <= SNAP_THRESHOLD_MM) {
                    snappedX = oCenterX - width / 2;
                    activeGuides.push({ type: 'vertical', pos: oCenterX, isCenter: true });
                }

                // Horizontal Snapping (Top to Top, Bottom to Bottom, Center to Center)
                if (Math.abs(top - oTop) <= SNAP_THRESHOLD_MM) {
                    snappedY = oTop;
                    activeGuides.push({ type: 'horizontal', pos: oTop });
                } else if (Math.abs(bottom - oBottom) <= SNAP_THRESHOLD_MM) {
                    snappedY = oBottom - height;
                    activeGuides.push({ type: 'horizontal', pos: oBottom });
                } else if (Math.abs(centerY - oCenterY) <= SNAP_THRESHOLD_MM) {
                    snappedY = oCenterY - height / 2;
                    activeGuides.push({ type: 'horizontal', pos: oCenterY, isCenter: true });
                }
            });
        }

        return { snappedX, snappedY, guides: activeGuides };
    }
}
