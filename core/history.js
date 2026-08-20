/**
 * core/history.js
 * Command Pattern History Stack: Intelligent Undo / Redo with Transaction Grouping.
 */
class HistoryEngine {
    constructor() {
        this.undoStack = [];
        this.redoStack = [];
        this.maxHistory = 50;
        this.isBatching = false;
        this.isRestoring = false;
        this.currentBatch = null;
    }

    mount() {
        // Record state snapshot on state changes
        events.on('state:change', (e) => {
            if (this.isRestoring || this.isBatching) return;

            if (e.type === 'document:load') {
                // If initial document load, start history fresh
                if (this.undoStack.length === 0) {
                    this.pushSnapshot(false);
                }
                return;
            }

            if (e.type !== 'undo' && e.type !== 'redo') {
                this.pushSnapshot(true);
            }
        });

        // Top Undo / Redo buttons
        const undoBtn = document.getElementById('btn-undo');
        const redoBtn = document.getElementById('btn-redo');

        if (undoBtn) undoBtn.addEventListener('click', () => this.undo());
        if (redoBtn) redoBtn.addEventListener('click', () => this.redo());
    }

    startBatch() {
        if (this.isBatching || this.isRestoring) return;
        this.pushSnapshot(true);
        this.isBatching = true;
    }

    endBatch() {
        if (!this.isBatching) return;
        this.isBatching = false;
        this.pushSnapshot(true);
    }

    pushSnapshot(clearRedo = true) {
        const snapshot = JSON.stringify(state.document.toJSON());
        
        // Don't push duplicate identical state
        if (this.undoStack.length > 0 && this.undoStack[this.undoStack.length - 1] === snapshot) {
            return;
        }

        this.undoStack.push(snapshot);
        if (this.undoStack.length > this.maxHistory) {
            this.undoStack.shift();
        }
        if (clearRedo) {
            this.redoStack = []; // Clear redo stack on new edit
        }
        this.updateButtons();
    }

    undo() {
        if (this.undoStack.length <= 1) return;

        this.isRestoring = true;

        // Current state moves to redo
        const current = this.undoStack.pop();
        this.redoStack.push(current);

        const previousJSON = this.undoStack[this.undoStack.length - 1];
        state.setDocument(JSON.parse(previousJSON));
        events.emit('state:change', { type: 'undo' });

        this.isRestoring = false;
        this.updateButtons();
    }

    redo() {
        if (this.redoStack.length === 0) return;

        this.isRestoring = true;

        const nextJSON = this.redoStack.pop();
        this.undoStack.push(nextJSON);

        state.setDocument(JSON.parse(nextJSON));
        events.emit('state:change', { type: 'redo' });

        this.isRestoring = false;
        this.updateButtons();
    }

    updateButtons() {
        const undoBtn = document.getElementById('btn-undo');
        const redoBtn = document.getElementById('btn-redo');

        if (undoBtn) undoBtn.disabled = this.undoStack.length <= 1;
        if (redoBtn) redoBtn.disabled = this.redoStack.length === 0;
    }
}

const historyEngine = new HistoryEngine();
