console.log('Renderer process loaded.');

// --- STATE ---
let notes = [];
let currentNoteIndex = 0;

// --- DOM ELEMENTS ---
const clockElement = document.getElementById('clock');
const duckContainer = document.getElementById('duck-container');
const speechBubble = document.getElementById('speech-bubble');
const noteText = document.getElementById('note-text');
const addNoteForm = document.getElementById('add-note-form');
const noteInput = document.getElementById('note-input');
const saveNoteBtn = document.getElementById('save-note');
const prevNoteBtn = document.getElementById('prev-note');
const nextNoteBtn = document.getElementById('next-note');
const deleteNoteBtn = document.getElementById('delete-note');

// --- CLOCK LOGIC ---
function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    clockElement.textContent = `${hours}:${minutes}:${seconds}`;
}
setInterval(updateClock, 1000);
updateClock();

// --- NOTES LOGIC ---
function renderNotes() {
    if (notes.length === 0) {
        speechBubble.classList.add('hidden');
        return;
    }

    speechBubble.classList.remove('hidden');
    // Ensure index is within bounds
    if (currentNoteIndex >= notes.length) {
        currentNoteIndex = notes.length - 1;
    }
    if (currentNoteIndex < 0) {
        currentNoteIndex = 0;
    }

    noteText.textContent = notes[currentNoteIndex].text;
}

async function loadNotes() {
    notes = await window.electronAPI.getNotes();
    renderNotes();
}

// --- EVENT LISTENERS ---

// Context Menu
duckContainer.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    window.electronAPI.showContextMenu();
});

// Handle commands from Main process context menu
window.electronAPI.onContextMenuCommand((command) => {
    if (command === 'add-note') {
        addNoteForm.classList.remove('hidden');
        noteInput.focus();
    }
});

// Save new note
saveNoteBtn.addEventListener('click', async () => {
    const newNoteText = noteInput.value;
    if (newNoteText) {
        notes = await window.electronAPI.addNote(newNoteText);
        noteInput.value = '';
        addNoteForm.classList.add('hidden');
        currentNoteIndex = notes.length - 1; // Go to the new note
        renderNotes();
    }
});

// Navigate notes
nextNoteBtn.addEventListener('click', () => {
    if (notes.length > 0) {
        currentNoteIndex = (currentNoteIndex + 1) % notes.length;
        renderNotes();
    }
});

prevNoteBtn.addEventListener('click', () => {
    if (notes.length > 0) {
        currentNoteIndex = (currentNoteIndex - 1 + notes.length) % notes.length;
        renderNotes();
    }
});

// Delete note
deleteNoteBtn.addEventListener('click', async () => {
    if (notes.length > 0) {
        const noteIdToDelete = notes[currentNoteIndex].id;
        notes = await window.electronAPI.deleteNote(noteIdToDelete);
        // The index might be out of bounds now, renderNotes will fix it
        renderNotes();
    }
});


// --- INITIALIZATION ---
loadNotes();
