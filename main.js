// Use an IIFE or just direct script since it's defer
document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'BOOKSHELF_APP_STORAGE';
  let books = [];

  // DOM Elements
  const bookForm = document.getElementById('bookForm');
  const searchBookForm = document.getElementById('searchBook');
  const incompleteBookList = document.getElementById('incompleteBookList');
  const completeBookList = document.getElementById('completeBookList');
  const isCompleteCheckbox = document.getElementById('bookFormIsComplete');
  const submitButtonText = document.querySelector('#bookFormSubmit span');

  // Load data from localStorage
  function loadDataFromStorage() {
    const serializedData = localStorage.getItem(STORAGE_KEY);
    if (serializedData) {
      books = JSON.parse(serializedData);
    }
    renderBooks();
  }

  // Save data to localStorage
  function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
    renderBooks();
  }

  // Generate unique ID using timestamp
  function generateId() {
    return +new Date();
  }

  // Render books to the shelf
  function renderBooks(filteredBooks = null) {
    const dataSource = filteredBooks || books;

    incompleteBookList.innerHTML = '';
    completeBookList.innerHTML = '';

    dataSource.forEach((book) => {
      const bookElement = createBookElement(book);
      if (book.isComplete) {
        completeBookList.append(bookElement);
      } else {
        incompleteBookList.append(bookElement);
      }
    });

    // Handle empty states
    checkEmptyState(incompleteBookList, 'Belum ada buku di rak ini.');
    checkEmptyState(completeBookList, 'Belum ada buku yang selesai dibaca.');
  }

  function checkEmptyState(container, message) {
    if (container.children.length === 0) {
      const emptyMsg = document.createElement('p');
      emptyMsg.className = 'empty-state';
      emptyMsg.innerText = message;
      container.append(emptyMsg);
    }
  }

  // Create book item element based on template
  function createBookElement(book) {
    const container = document.createElement('div');
    container.setAttribute('data-bookid', book.id);
    container.setAttribute('data-testid', 'bookItem');

    const title = document.createElement('h3');
    title.setAttribute('data-testid', 'bookItemTitle');
    title.innerText = book.title;

    const author = document.createElement('p');
    author.setAttribute('data-testid', 'bookItemAuthor');
    author.innerText = `Penulis: ${book.author}`;

    const year = document.createElement('p');
    year.setAttribute('data-testid', 'bookItemYear');
    year.innerText = `Tahun: ${book.year}`;

    const actionContainer = document.createElement('div');
    actionContainer.className = 'action-buttons';

    const completeButton = document.createElement('button');
    completeButton.setAttribute('data-testid', 'bookItemIsCompleteButton');
    completeButton.innerText = book.isComplete ? 'Belum selesai dibaca' : 'Selesai dibaca';
    completeButton.addEventListener('click', () => toggleBookStatus(book.id));

    const deleteButton = document.createElement('button');
    deleteButton.setAttribute('data-testid', 'bookItemDeleteButton');
    deleteButton.innerText = 'Hapus Buku';
    deleteButton.addEventListener('click', () => deleteBook(book.id));

    const editButton = document.createElement('button');
    editButton.setAttribute('data-testid', 'bookItemEditButton');
    editButton.innerText = 'Edit Buku';
    editButton.addEventListener('click', () => editBook(book.id));

    actionContainer.append(completeButton, deleteButton, editButton);
    container.append(title, author, year, actionContainer);

    return container;
  }

  // Handle Form Submission
  bookForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const title = document.getElementById('bookFormTitle').value;
    const author = document.getElementById('bookFormAuthor').value;
    const year = parseInt(document.getElementById('bookFormYear').value);
    const isComplete = isCompleteCheckbox.checked;

    const newBook = {
      id: generateId(),
      title,
      author,
      year,
      isComplete
    };

    books.push(newBook);
    saveData();
    bookForm.reset();
    updateSubmitButtonText();
  });

  // Toggle Checkbox Label
  isCompleteCheckbox.addEventListener('change', updateSubmitButtonText);

  function updateSubmitButtonText() {
    submitButtonText.innerText = isCompleteCheckbox.checked ? 'Selesai dibaca' : 'Belum selesai dibaca';
  }

  // Modal Helpers
  const modalOverlay = document.getElementById('modalOverlay');
  const modalContent = document.getElementById('modalContent');

  function openModal(htmlContent) {
    modalContent.innerHTML = htmlContent;
    modalOverlay.classList.add('active');
  }

  function closeModal() {
    modalOverlay.classList.remove('active');
    setTimeout(() => {
      modalContent.innerHTML = '';
    }, 300);
  }

  // Close modal on escape key
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
      closeModal();
    }
  });

  // Change Book Status
  function toggleBookStatus(id) {
    const bookIndex = books.findIndex((b) => b.id === id);
    if (bookIndex !== -1) {
      books[bookIndex].isComplete = !books[bookIndex].isComplete;
      saveData();
    }
  }

  // Delete Book with Custom Modal
  function deleteBook(id) {
    openModal(`
      <h2>Hapus Buku?</h2>
      <p>Apakah Anda yakin ingin menghapus buku ini dari rak?</p>
      <div class="modal-footer">
        <button class="btn-cancel" id="cancelDelete">Batal</button>
        <button class="btn-confirm" id="confirmDelete">Ya, Hapus</button>
      </div>
    `);

    document.getElementById('cancelDelete').addEventListener('click', closeModal);
    document.getElementById('confirmDelete').addEventListener('click', () => {
      books = books.filter((b) => b.id !== id);
      saveData();
      closeModal();
    });
  }

  // Edit Book with Custom Modal
  function editBook(id) {
    const book = books.find((b) => b.id === id);
    if (!book) return;

    openModal(`
      <h2>Edit Buku</h2>
      <div class="modal-form">
        <div class="form-group">
          <label>Judul</label>
          <input type="text" id="editTitle" value="${book.title}">
        </div>
        <div class="form-group">
          <label>Penulis</label>
          <input type="text" id="editAuthor" value="${book.author}">
        </div>
        <div class="form-group">
          <label>Tahun</label>
          <input type="number" id="editYear" value="${book.year}">
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn-cancel" id="cancelEdit">Batal</button>
        <button class="btn-confirm" id="saveEdit">Simpan</button>
      </div>
    `);

    document.getElementById('cancelEdit').addEventListener('click', closeModal);
    document.getElementById('saveEdit').addEventListener('click', () => {
      const newTitle = document.getElementById('editTitle').value;
      const newAuthor = document.getElementById('editAuthor').value;
      const newYear = parseInt(document.getElementById('editYear').value);

      if (newTitle && newAuthor && !isNaN(newYear)) {
        book.title = newTitle;
        book.author = newAuthor;
        book.year = newYear;
        saveData();
        closeModal();
      } else {
        alert('Mohon isi semua data dengan benar!');
      }
    });
  }

  // Search Functionality
  searchBookForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = document.getElementById('searchBookTitle').value.toLowerCase();

    if (query) {
      const filtered = books.filter((b) => b.title.toLowerCase().includes(query));
      renderBooks(filtered);
    } else {
      renderBooks();
    }
  });

  // Initial Load
  loadDataFromStorage();
});
