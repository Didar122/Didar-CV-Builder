/**
 * core/storage.js
 * IndexedDB Persistence Engine with Debounced Autosave.
 */
const DB_NAME = 'DidarCVDB';
const DB_VERSION = 1;
const STORE_DOCUMENTS = 'documents';
const STORE_SETTINGS = 'settings';

class StorageEngine {
    constructor() {
        this.db = null;
        this.autosaveTimer = null;
        this.debounceDelay = 1200; // 1.2 seconds debounce
        this.currentDocId = null;
    }

    /**
     * Initialize IndexedDB instance
     */
    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains(STORE_DOCUMENTS)) {
                    const docStore = db.createObjectStore(STORE_DOCUMENTS, { keyPath: 'id' });
                    docStore.createIndex('updated', 'metadata.updated', { unique: false });
                }
                if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
                    db.createObjectStore(STORE_SETTINGS, { keyPath: 'key' });
                }
            };

            request.onsuccess = (e) => {
                this.db = e.target.result;
                this.setupAutosaveListener();
                resolve(this.db);
            };

            request.onerror = (e) => {
                console.error('[StorageEngine] IndexedDB Initialization Error:', e.target.error);
                reject(e.target.error);
            };
        });
    }

    /**
     * Listen to state updates and debounce autosave
     */
    setupAutosaveListener() {
        events.on('state:change', () => {
            if (this.autosaveTimer) {
                clearTimeout(this.autosaveTimer);
            }
            state.setSaveStatus('saving');
            this.autosaveTimer = setTimeout(() => {
                this.autoSaveCurrentDocument();
            }, this.debounceDelay);
        });
    }

    /**
     * Save current document to IndexedDB
     */
    async autoSaveCurrentDocument() {
        if (!this.db || !state.document) return;
        try {
            const jsonDoc = state.document.toJSON();
            await this.saveDocument(jsonDoc);
            state.setSaveStatus('saved');
        } catch (err) {
            console.error('[StorageEngine] AutoSave Failed:', err);
            state.setSaveStatus('unsaved');
        }
    }

    /**
     * Save document object directly
     */
    async saveDocument(jsonDoc) {
        if (!this.db) await this.init();
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([STORE_DOCUMENTS], 'readwrite');
            const store = transaction.objectStore(STORE_DOCUMENTS);
            const request = store.put(jsonDoc);

            request.onsuccess = () => resolve(true);
            request.onerror = (e) => reject(e.target.error);
        });
    }

    /**
     * Load document by ID from IndexedDB
     */
    async loadDocument(id) {
        if (!this.db) await this.init();
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([STORE_DOCUMENTS], 'readonly');
            const store = transaction.objectStore(STORE_DOCUMENTS);
            const request = store.get(id);

            request.onsuccess = (e) => {
                if (e.target.result) {
                    const validation = CVDocument.validate(e.target.result);
                    if (validation.valid) {
                        resolve(new CVDocument(e.target.result));
                    } else {
                        reject(new Error(validation.error));
                    }
                } else {
                    resolve(null);
                }
            };
            request.onerror = (e) => reject(e.target.error);
        });
    }

    /**
     * Get list of all saved documents for document manager
     */
    async listDocuments() {
        if (!this.db) await this.init();
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([STORE_DOCUMENTS], 'readonly');
            const store = transaction.objectStore(STORE_DOCUMENTS);
            const request = store.getAll();

            request.onsuccess = (e) => resolve(e.target.result || []);
            request.onerror = (e) => reject(e.target.error);
        });
    }
}

const storage = new StorageEngine();
