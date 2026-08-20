/**
 * core/state.js
 * Central Reactive State Store for Didar CV Builder.
 */
class StateStore {
    constructor() {
        this.document = new CVDocument();
        this.activePageIndex = 0;
        this.selectedElementIds = new Set();
        this.clipboard = null;
        
        // Viewport & Canvas Controls
        this.zoomLevel = 1.0; // 1.0 = 100%
        this.minZoom = 0.25;
        this.maxZoom = 3.0;
        
        // UI & Panel State
        this.activeTab = 'templates';
        this.isDrawerOpen = false;
        this.saveStatus = 'saved'; // 'saved' | 'saving' | 'unsaved'
        this.documentLanguage = 'KU'; // 'KU' | 'EN'
        
        // Dragging & Interaction State
        this.isDragging = false;
        this.isResizing = false;
        this.isRotating = false;
    }

    setDocumentLanguage(lang) {
        const targetLang = lang === 'EN' ? 'EN' : 'KU';
        this.documentLanguage = targetLang;
        const isKU = targetLang === 'KU';

        if (this.document) {
            if (this.document.settings) {
                this.document.settings.defaultDirection = isKU ? 'rtl' : 'ltr';
                this.document.settings.defaultFont = isKU ? 'Vazirmatn' : 'Inter';
            }

            if (this.document.elementsMap) {
                Object.values(this.document.elementsMap).forEach(el => {
                    // Independent position & geometry per language
                    if (isKU) {
                        if (typeof el.x_ku === 'number') el.x = el.x_ku; else el.x_ku = el.x;
                        if (typeof el.y_ku === 'number') el.y = el.y_ku; else el.y_ku = el.y;
                        if (typeof el.width_ku === 'number') el.width = el.width_ku; else el.width_ku = el.width;
                        if (typeof el.height_ku === 'number') el.height = el.height_ku; else el.height_ku = el.height;
                    } else {
                        if (typeof el.x_en === 'number') el.x = el.x_en; else el.x_en = el.x;
                        if (typeof el.y_en === 'number') el.y = el.y_en; else el.y_en = el.y;
                        if (typeof el.width_en === 'number') el.width = el.width_en; else el.width_en = el.width;
                        if (typeof el.height_en === 'number') el.height = el.height_en; else el.height_en = el.height;
                    }

                    if (el.type === 'text' || el.type === 'heading') {
                        el.style = el.style || {};
                        el.style.dir = isKU ? 'rtl' : 'ltr';
                        el.style.align = el.style.align === 'center' ? 'center' : (isKU ? 'right' : 'left');
                        el.style.fontFamily = isKU ? 'Vazirmatn' : 'Inter';

                        if (el.content) {
                            if (isKU) {
                                if (el.content.text_ku !== undefined) {
                                    el.content.text = el.content.text_ku;
                                } else if (el.content.text) {
                                    el.content.text_ku = el.content.text;
                                }
                            } else {
                                if (el.content.text_en !== undefined) {
                                    el.content.text = el.content.text_en;
                                } else if (el.content.text) {
                                    el.content.text_en = el.content.text;
                                }
                            }
                        }
                    }
                });
            }
        }

        this.setSaveStatus('unsaved');
        events.emit('document:change', { document: this.document });
        events.emit('state:change', { type: 'document:update' });
    }

    /**
     * Get active page object
     */
    getActivePage() {
        if (!this.document.pages[this.activePageIndex]) {
            this.activePageIndex = 0;
        }
        return this.document.pages[this.activePageIndex];
    }

    /**
     * Set active page index
     */
    setActivePage(index) {
        if (index >= 0 && index < this.document.pages.length) {
            this.activePageIndex = index;
            this.clearSelection();
            events.emit('page:change', { activePageIndex: this.activePageIndex, page: this.getActivePage() });
        }
    }

    /**
     * Load a new document into state
     */
    setDocument(docObj) {
        if (docObj instanceof CVDocument) {
            this.document = docObj;
        } else {
            this.document = new CVDocument(docObj);
        }
        this.activePageIndex = 0;
        this.clearSelection();
        this.setSaveStatus('saved');
        events.emit('state:change', { type: 'document:load', document: this.document });
    }

    /**
     * Set Save Status Badge
     */
    setSaveStatus(status) {
        this.saveStatus = status;
        events.emit('save:status', { status });
    }

    /**
     * Selection Management
     */
    setSelection(elementIdOrIds, isMultiSelect = false) {
        if (!isMultiSelect) {
            this.selectedElementIds.clear();
        }

        if (Array.isArray(elementIdOrIds)) {
            elementIdOrIds.forEach(id => this.selectedElementIds.add(id));
        } else if (elementIdOrIds) {
            if (isMultiSelect && this.selectedElementIds.has(elementIdOrIds)) {
                this.selectedElementIds.delete(elementIdOrIds);
            } else {
                this.selectedElementIds.add(elementIdOrIds);
            }
        }

        events.emit('selection:change', { selectedIds: Array.from(this.selectedElementIds) });
    }

    /**
     * Clear all selection
     */
    clearSelection() {
        if (this.selectedElementIds.size > 0) {
            this.selectedElementIds.clear();
            events.emit('selection:change', { selectedIds: [] });
        }
    }

    /**
     * Get currently selected element objects
     */
    getSelectedElements() {
        return Array.from(this.selectedElementIds)
            .map(id => this.document.elementsMap[id])
            .filter(Boolean);
    }

    /**
     * Add element to current active page (spawns at the very front of all elements)
     */
    addElement(elementObj) {
        const activePage = this.getActivePage();
        if (!elementObj.id) {
            elementObj.id = `elem_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
        }

        // Store element in document and append to end of page elements array
        this.document.elementsMap[elementObj.id] = elementObj;
        activePage.elements.push(elementObj.id);
        
        // Sync zIndices so newly added element gets the highest z-index
        this.syncZIndices();
        this.document.touch();

        this.setSelection(elementObj.id);
        this.setSaveStatus('unsaved');
        events.emit('state:change', { type: 'element:add', element: elementObj, pageId: activePage.id });
        return elementObj;
    }

    /**
     * Update an element's properties cleanly without losing nested style attributes
     */
    updateElement(id, changes) {
        const elem = this.document.elementsMap[id];
        if (!elem) return;

        // Save style and content sub-objects before assign
        const oldStyle = elem.style ? { ...elem.style } : {};
        const oldContent = elem.content ? { ...elem.content } : {};

        // Apply changes
        Object.assign(elem, changes);

        // Track independent position & size per language
        if (this.documentLanguage === 'KU') {
            if (changes.x !== undefined) elem.x_ku = changes.x;
            if (changes.y !== undefined) elem.y_ku = changes.y;
            if (changes.width !== undefined) elem.width_ku = changes.width;
            if (changes.height !== undefined) elem.height_ku = changes.height;
        } else if (this.documentLanguage === 'EN') {
            if (changes.x !== undefined) elem.x_en = changes.x;
            if (changes.y !== undefined) elem.y_en = changes.y;
            if (changes.width !== undefined) elem.width_en = changes.width;
            if (changes.height !== undefined) elem.height_en = changes.height;
        }

        if (changes.style) {
            elem.style = { ...oldStyle, ...changes.style };
        }
        if (changes.content) {
            elem.content = { ...oldContent, ...changes.content };
            if (changes.content.text !== undefined) {
                if (this.documentLanguage === 'KU') {
                    elem.content.text_ku = changes.content.text;
                } else if (this.documentLanguage === 'EN') {
                    elem.content.text_en = changes.content.text;
                }
            }
        }

        this.document.touch();
        this.setSaveStatus('unsaved');
        events.emit('state:change', { type: 'element:update', elementId: id, changes });
    }

    /**
     * Delete selected or target elements
     */
    deleteElements(targetIds = null) {
        const idsToDelete = targetIds ? (Array.isArray(targetIds) ? targetIds : [targetIds]) : Array.from(this.selectedElementIds);
        if (idsToDelete.length === 0) return;

        const activePage = this.getActivePage();
        idsToDelete.forEach(id => {
            delete this.document.elementsMap[id];
            const idx = activePage.elements.indexOf(id);
            if (idx !== -1) {
                activePage.elements.splice(idx, 1);
            }
            this.selectedElementIds.delete(id);
        });

        this.syncZIndices();
        this.document.touch();
        this.setSaveStatus('unsaved');
        events.emit('selection:change', { selectedIds: Array.from(this.selectedElementIds) });
        events.emit('state:change', { type: 'element:delete', deletedIds: idsToDelete });
    }

    /**
     * Synchronize zIndex property of elements based on activePage.elements order
     */
    syncZIndices() {
        const activePage = this.getActivePage();
        if (!activePage) return;
        activePage.elements.forEach((id, index) => {
            const el = this.document.elementsMap[id];
            if (el) {
                el.zIndex = (index + 1) * 5;
            }
        });
    }

    /**
     * Reorder z-index of an element
     */
    reorderElement(elementId, action) {
        const activePage = this.getActivePage();
        const index = activePage.elements.indexOf(elementId);
        if (index === -1) return;

        if (action === 'to_front') {
            activePage.elements.splice(index, 1);
            activePage.elements.push(elementId);
        } else if (action === 'to_back') {
            activePage.elements.splice(index, 1);
            activePage.elements.unshift(elementId);
        } else if (action === 'forward' && index < activePage.elements.length - 1) {
            const temp = activePage.elements[index];
            activePage.elements[index] = activePage.elements[index + 1];
            activePage.elements[index + 1] = temp;
        } else if (action === 'backward' && index > 0) {
            const temp = activePage.elements[index];
            activePage.elements[index] = activePage.elements[index - 1];
            activePage.elements[index - 1] = temp;
        }

        this.syncZIndices();
        this.document.touch();
        this.setSaveStatus('unsaved');
        events.emit('state:change', { type: 'element:reorder', pageId: activePage.id });
    }

    /**
     * Set a new order of element IDs for the active page (for drag-and-drop layer reordering)
     */
    reorderElementsList(newElementsOrder) {
        const activePage = this.getActivePage();
        if (!activePage) return;
        activePage.elements = [...newElementsOrder];
        this.syncZIndices();
        this.document.touch();
        this.setSaveStatus('unsaved');
        events.emit('state:change', { type: 'element:reorder', pageId: activePage.id });
    }

    /**
     * Zoom Controls
     */
    setZoom(level) {
        const clamped = Math.max(this.minZoom, Math.min(this.maxZoom, level));
        this.zoomLevel = clamped;
        events.emit('zoom:change', { zoomLevel: this.zoomLevel });
    }
}

const state = new StateStore();
