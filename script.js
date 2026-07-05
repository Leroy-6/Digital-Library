let books = JSON.parse(localStorage.getItem('warmLibrary')) || [];

function saveBooks() {
    localStorage.setItem('warmLibrary', JSON.stringify(books));
}

function renderBooks(filteredBooks) {
    const container = document.getElementById('booksContainer');
    container.innerHTML = '';

    if (filteredBooks.length === 0) {
        document.getElementById('emptyState').style.display = 'block';
        return;
    }
    document.getElementById('emptyState').style.display = 'none';

    filteredBooks.forEach(book => {
        const card = document.createElement('div');
        card.className = "book-card";
        card.innerHTML = `
            <div class="cover">
                ${book.cover ? 
                    `<img src="${book.cover}" alt="cover">` : 
                    `<div class="no-cover">📕</div>`
                }
            </div>
            <div class="book-info">
                <h3>${book.title}</h3>
                <p>${book.author}</p>
                
                <div class="actions">
                    <span onclick="toggleRead(${book.id}); event.stopImmediatePropagation()" 
                          class="status ${book.read ? 'read' : 'unread'}">
                        ${book.read ? '✓ Read' : 'Unread'}
                    </span>
                    
                    ${book.pdfData ? 
                        `<button onclick="viewBook(${book.id}); event.stopImmediatePropagation()" class="read-btn">
                            <i class="fa-solid fa-book-open"></i> Read Now
                        </button>` : ''}
                    
                    <button onclick="deleteBook(${book.id}); event.stopImmediatePropagation()" class="delete-btn">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

function showAddModal() {
    document.getElementById('addModal').style.display = 'flex';
    document.getElementById('titleInput').value = '';
    document.getElementById('authorInput').value = '';
    document.getElementById('coverPreview').classList.add('hidden');
    document.getElementById('pdfName').textContent = '';
}

function hideModal() {
    document.getElementById('addModal').style.display = 'none';
}

let tempCover = null;
let tempPDF = null;

document.getElementById('coverInput').addEventListener('change', e => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = ev => {
            tempCover = ev.target.result;
            const preview = document.getElementById('coverPreview');
            preview.src = tempCover;
            preview.classList.remove('hidden');
        };
        reader.readAsDataURL(file);
    }
});

document.getElementById('pdfInput').addEventListener('change', e => {
    const file = e.target.files[0];
    if (file) {
        document.getElementById('pdfName').textContent = file.name;
        const reader = new FileReader();
        reader.onload = ev => tempPDF = ev.target.result;
        reader.readAsDataURL(file);
    }
});

function addBook() {
    const title = document.getElementById('titleInput').value.trim();
    const author = document.getElementById('authorInput').value.trim();
    if (!title || !author) return alert("Title and author are required");

    books.unshift({
        id: Date.now(),
        title,
        author,
        cover: tempCover,
        pdfData: tempPDF,
        read: false
    });

    saveBooks();
    hideModal();
    renderBooks(books);
    tempCover = null;
    tempPDF = null;
}

function deleteBook(id) {
    if (confirm("Delete this book?")) {
        books = books.filter(b => b.id !== id);
        saveBooks();
        renderBooks(books);
    }
}

function toggleRead(id) {
    const book = books.find(b => b.id === id);
    if (book) {
        book.read = !book.read;
        saveBooks();
        renderBooks(books);
    }
}

function viewBook(id) {
    const book = books.find(b => b.id === id);
    if (book?.pdfData) {
        document.getElementById('viewerTitle').textContent = book.title;
        document.getElementById('pdfViewer').src = book.pdfData;
        document.getElementById('viewerModal').style.display = 'flex';
    }
}

function closeViewer() {
    document.getElementById('viewerModal').style.display = 'none';
    document.getElementById('pdfViewer').src = '';
}

function searchBooks() {
    const term = document.getElementById('searchInput').value.toLowerCase();
    const filtered = books.filter(b => 
        b.title.toLowerCase().includes(term) || b.author.toLowerCase().includes(term)
    );
    renderBooks(filtered);
}

// Initialize
renderBooks(books);