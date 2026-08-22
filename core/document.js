/**
 * core/document.js
 * Document Data Model factory, validation, migration, and page structure manager.
 */

const PAGE_SIZES = {
    A4: { width: 210, height: 297, unit: 'mm' },
    A4_LANDSCAPE: { width: 297, height: 210, unit: 'mm' },
    LETTER: { width: 215.9, height: 279.4, unit: 'mm' },
    LETTER_LANDSCAPE: { width: 279.4, height: 215.9, unit: 'mm' }
};

class CVDocument {
    constructor(data = {}) {
        this.version = data.version || 1;
        this.id = data.id || `doc_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
        
        this.metadata = {
            title: data.metadata?.title || 'سیڤی نوێ',
            author: data.metadata?.author || 'نووسەر',
            language: data.metadata?.language || 'ckb', // Kurdish Sorani default
            created: data.metadata?.created || new Date().toISOString(),
            updated: new Date().toISOString()
        };

        const pageSizeKey = data.settings?.pageSize || 'A4';
        const pageDimensions = PAGE_SIZES[pageSizeKey] || PAGE_SIZES.A4;

        this.settings = {
            pageSize: pageSizeKey,
            width: pageDimensions.width,
            height: pageDimensions.height,
            unit: pageDimensions.unit,
            orientation: data.settings?.orientation || 'portrait',
            defaultDirection: data.settings?.defaultDirection || 'rtl',
            defaultFont: data.settings?.defaultFont || 'Vazirmatn',
            gridSize: data.settings?.gridSize || 5, // in mm
            snapToGrid: data.settings?.snapToGrid ?? true,
            snapToGuides: data.settings?.snapToGuides ?? true,
            showGrid: data.settings?.showGrid ?? false,
            showRulers: data.settings?.showRulers ?? false,
            pageBackground: data.settings?.pageBackground
                ? JSON.parse(JSON.stringify(data.settings.pageBackground))
                : undefined
        };

        this.globalStyles = {
            colors: {
                primary: data.globalStyles?.colors?.primary || '#1e293b',
                secondary: data.globalStyles?.colors?.secondary || '#2563eb',
                accent: data.globalStyles?.colors?.accent || '#06b6d4',
                text: data.globalStyles?.colors?.text || '#0f172a',
                background: data.globalStyles?.colors?.background || '#ffffff',
                sidebar: data.globalStyles?.colors?.sidebar || '#f8fafc'
            },
            fonts: data.globalStyles?.fonts || ['Vazirmatn', 'Noto Naskh Arabic', 'Inter']
        };

        this.elementsMap = data.elementsMap || {};
        this.pages = (Array.isArray(data.pages) && data.pages.length > 0) 
            ? data.pages 
            : [this.createDefaultPage('page_1')];

        // Ensure page_1 contains all elements from elementsMap if page elements array was empty
        if (this.pages[0] && (!Array.isArray(this.pages[0].elements) || this.pages[0].elements.length === 0)) {
            this.pages[0].elements = Object.keys(this.elementsMap);
        }
    }

    /**
     * Create default blank page structure
     */
    createDefaultPage(id = null) {
        return {
            id: id || `page_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
            background: '#ffffff',
            guides: [],
            elements: [] // Array of element IDs in z-order
        };
    }

    /**
     * Add a new page to the document
     */
    addPage() {
        const newPage = this.createDefaultPage();
        this.pages.push(newPage);
        this.touch();
        return newPage;
    }

    /**
     * Remove a page by ID
     */
    deletePage(pageId) {
        if (this.pages.length <= 1) {
            throw new Error('ناتوانیت کۆتا پەڕە بسڕیتەوە.');
        }
        const index = this.pages.findIndex(p => p.id === pageId);
        if (index !== -1) {
            const page = this.pages[index];
            // Remove child elements from elementsMap
            page.elements.forEach(elemId => {
                delete this.elementsMap[elemId];
            });
            this.pages.splice(index, 1);
            this.touch();
        }
    }

    /**
     * Update metadata timestamp
     */
    touch() {
        this.metadata.updated = new Date().toISOString();
    }

    /**
     * Clone full document
     */
    clone() {
        return new CVDocument(JSON.parse(JSON.stringify(this.toJSON())));
    }

    /**
     * Serialize to JSON object
     */
    toJSON() {
        return {
            version: this.version,
            id: this.id,
            metadata: { ...this.metadata },
            settings: { ...this.settings },
            globalStyles: { ...this.globalStyles },
            pages: JSON.parse(JSON.stringify(this.pages)),
            elementsMap: JSON.parse(JSON.stringify(this.elementsMap))
        };
    }

    /**
     * Validate JSON document object schema
     */
    static validate(jsonObj) {
        if (!jsonObj || typeof jsonObj !== 'object') {
            return { valid: false, error: 'بەڵگەنامەکە بێکاریگەرە یاخود کێشەی هەیە.' };
        }
        if (!jsonObj.pages || !Array.isArray(jsonObj.pages) || jsonObj.pages.length === 0) {
            return { valid: false, error: 'هیچ پەڕەیەک لە بەڵگەنامەکەدا نەدۆزرایەوە.' };
        }
        if (!jsonObj.elementsMap || typeof jsonObj.elementsMap !== 'object') {
            return { valid: false, error: 'کێشە لە توخمەکانی بەڵگەنامەکەدا هەیە.' };
        }
        return { valid: true };
    }
}
