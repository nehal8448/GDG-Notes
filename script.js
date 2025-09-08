document.addEventListener('DOMContentLoaded', () => {
    const noteForm = document.getElementById('note-form');
    const noteInput = document.getElementById('note-input');
    const notesContainer = document.getElementById('notes-container');
    const searchInput = document.getElementById('search-bar');
    const darkModeToggle = document.getElementById('dark-mode-toggle');

    const loadNotes = () => {
        const notes = localStorage.getItem('notes');
        return notes ? JSON.parse(notes) : [];
    };

    const saveNotes = (notes) => {
        localStorage.setItem('notes', JSON.stringify(notes));
    };

    const renderNotes = () => {
        const notes = loadNotes();
        const searchTerm = searchInput.value.toLowerCase();

        const filteredNotes = notes.filter(note =>
            note.text.toLowerCase().includes(searchTerm)
        );

        filteredNotes.sort((a, b) => b.pinned - a.pinned);

        notesContainer.innerHTML = '';

        if (filteredNotes.length === 0) {
            notesContainer.innerHTML = '<p style="color:white;">No notes found...</p>';
            return;
        }

        filteredNotes.forEach(note => {
            const noteElement = document.createElement('div');
            noteElement.classList.add('note');
            if (note.pinned) {
                noteElement.classList.add('pinned');
            }
            noteElement.dataset.id = note.id;

            noteElement.innerHTML = `
                <div class="note-content">${note.text}</div>
                <div class="note-actions">
                    <button class="pin-btn" title="Pin note">📌</button>
                    <button class="edit-btn" title="Edit note">✏️</button>
                    <button class="delete-btn" title="Delete note">❌</button>
                </div>
            `;
            notesContainer.appendChild(noteElement);
        });
    };

    const addNote = (text) => {
        const notes = loadNotes();
        const newNote = {
            id: Date.now(),
            text: text,
            pinned: false 
        };
        notes.push(newNote);
        saveNotes(notes);
        renderNotes();
    };

    const deleteNote = (id) => {
        let notes = loadNotes();
        notes = notes.filter(note => note.id !== id);
        saveNotes(notes);
        renderNotes();
    };

    const togglePin = (id) => {
        let notes = loadNotes();
        const noteToPin = notes.find(note => note.id === id);
        if (noteToPin) {
            noteToPin.pinned = !noteToPin.pinned;
        }
        saveNotes(notes);
        renderNotes();
    };

    const startEditing = (noteElement) => {
        const noteContent = noteElement.querySelector('.note-content');
        const currentText = noteContent.innerText;

        noteContent.innerHTML = `<input type="text" class="edit-input" value="${currentText}">`;

        const editInput = noteContent.querySelector('.edit-input');
        editInput.focus();

        editInput.addEventListener('blur', () => {
            finishEditing(noteElement, editInput.value);
        });

        editInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                finishEditing(noteElement, editInput.value);
            }
        });
    };

    const finishEditing = (noteElement, newText) => {
        const id = Number(noteElement.dataset.id);
        let notes = loadNotes();
        const noteToUpdate = notes.find(note => note.id === id);
        if (noteToUpdate) {
            noteToUpdate.text = newText;
        }
        saveNotes(notes);
        renderNotes(); 
    };

    const applyTheme = () => {
        const isDarkMode = localStorage.getItem('darkMode') === 'true';
        document.body.classList.toggle('dark-mode', isDarkMode);
        darkModeToggle.textContent = isDarkMode ? '☀️' : '🌛';
    };

    const toggleDarkMode = () => {
        const isDarkMode = document.body.classList.toggle('dark-mode');
        localStorage.setItem('darkMode', isDarkMode);
        darkModeToggle.textContent = isDarkMode ? '☀️' : '🌛';
    };

    noteForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const newNoteText = noteInput.value.trim();
        if (newNoteText) {
            addNote(newNoteText);
            noteInput.value = '';
            noteInput.focus();
        }
    });

    searchInput.addEventListener('input', renderNotes); 

    darkModeToggle.addEventListener('click', toggleDarkMode);

    notesContainer.addEventListener('click', (event) => {
        const target = event.target;
        const noteElement = target.closest('.note');
        if (!noteElement) return;

        const id = Number(noteElement.dataset.id);

        if (target.classList.contains('delete-btn')) {
            deleteNote(id);
        } else if (target.classList.contains('pin-btn')) {
            togglePin(id);
        } else if (target.classList.contains('edit-btn')) {
            startEditing(noteElement);
        }
    });

    applyTheme();
    renderNotes(); 
});