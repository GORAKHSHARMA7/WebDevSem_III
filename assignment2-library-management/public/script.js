const API_URL = '/books';

let allBooks = [];
let toastTimer = null;

// DOM Elements
const bookForm = document.getElementById('bookForm');
const bookIdInput = document.getElementById('bookId');
const titleInput = document.getElementById('title');
const authorInput = document.getElementById('author');
const genreInput = document.getElementById('genre');
const yearInput = document.getElementById('year');
const statusInput = document.getElementById('status');

const formTitle = document.getElementById('formTitle');
const modeBadge = document.getElementById('modeBadge');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');

const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');
const booksTableBody = document.getElementById('booksTableBody');
const catalogCount = document.getElementById('catalogCount');

const statTotal = document.getElementById('statTotal');
const statAvailable = document.getElementById('statAvailable');
const statIssued = document.getElementById('statIssued');
const statGenres = document.getElementById('statGenres');
const toast = document.getElementById('toast');

function showToast(message, type = 'success') {
  toast.textContent = message;
  toast.className = `toast show ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2800);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function updateStats(books) {
  statTotal.textContent = books.length;
  statAvailable.textContent = books.filter((b) => b.status === 'Available').length;
  statIssued.textContent = books.filter((b) => b.status === 'Issued').length;
  const genres = new Set(books.map((b) => b.genre.toLowerCase()));
  statGenres.textContent = genres.size;
}

function getFilteredBooks() {
  const query = searchInput.value.trim().toLowerCase();
  const status = statusFilter.value;

  return allBooks.filter((book) => {
    const matchesStatus = status === 'All' || book.status === status;
    const matchesQuery =
      !query ||
      book.title.toLowerCase().includes(query) ||
      book.author.toLowerCase().includes(query) ||
      book.genre.toLowerCase().includes(query);
    return matchesStatus && matchesQuery;
  });
}

function renderBooks() {
  const filtered = getFilteredBooks();
  catalogCount.textContent = `Showing ${filtered.length} of ${allBooks.length} book${allBooks.length === 1 ? '' : 's'}`;

  if (filtered.length === 0) {
    booksTableBody.innerHTML = `
      <tr>
        <td colspan="6" class="empty-cell">No matching books found.</td>
      </tr>
    `;
    return;
  }

  booksTableBody.innerHTML = filtered
    .map((book) => {
      const badgeClass = book.status === 'Available' ? 'badge-available' : 'badge-issued';
      return `
        <tr>
          <td>#${book.id}</td>
          <td>
            <div class="book-title">${escapeHtml(book.title)}</div>
            <div class="book-author">${escapeHtml(book.author)}</div>
          </td>
          <td><span class="genre-tag">${escapeHtml(book.genre)}</span></td>
          <td>${book.year}</td>
          <td><span class="badge ${badgeClass}">${escapeHtml(book.status)}</span></td>
          <td class="actions-col">
            <div class="action-group">
              <button class="btn btn-sm btn-edit" data-action="edit" data-id="${book.id}">Edit</button>
              <button class="btn btn-sm btn-delete" data-action="delete" data-id="${book.id}">Delete</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');
}

function resetForm() {
  bookForm.reset();
  bookIdInput.value = '';
  formTitle.textContent = 'Add New Book';
  modeBadge.textContent = 'POST /books';
  submitBtn.textContent = 'Add Book';
  cancelBtn.classList.add('hidden');
}

function enterEditMode(book) {
  bookIdInput.value = book.id;
  titleInput.value = book.title;
  authorInput.value = book.author;
  genreInput.value = book.genre;
  yearInput.value = book.year;
  statusInput.value = book.status;

  formTitle.textContent = `Edit Book #${book.id}`;
  modeBadge.textContent = `PUT /books/${book.id}`;
  submitBtn.textContent = 'Update Book';
  cancelBtn.classList.remove('hidden');
  titleInput.focus();
}

// GET /books
async function fetchBooks() {
  try {
    const response = await fetch(API_URL);
    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Failed to load books');
    }

    allBooks = result.data;
    updateStats(allBooks);
    renderBooks();
  } catch (error) {
    booksTableBody.innerHTML = `
      <tr>
        <td colspan="6" class="empty-cell">Error loading books: ${escapeHtml(error.message)}</td>
      </tr>
    `;
    showToast(error.message, 'error');
  }
}

// POST /books or PUT /books/:id
bookForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const id = bookIdInput.value;
  const payload = {
    title: titleInput.value.trim(),
    author: authorInput.value.trim(),
    genre: genreInput.value.trim(),
    year: Number(yearInput.value),
    status: statusInput.value
  };

  const isEditing = Boolean(id);
  const url = isEditing ? `${API_URL}/${id}` : API_URL;
  const method = isEditing ? 'PUT' : 'POST';

  try {
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Operation failed');
    }

    showToast(result.message, 'success');
    resetForm();
    await fetchBooks();
  } catch (error) {
    showToast(error.message, 'error');
  }
});

// DELETE /books/:id & Edit handler
booksTableBody.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const action = button.dataset.action;
  const id = Number(button.dataset.id);
  const book = allBooks.find((b) => b.id === id);

  if (action === 'edit' && book) {
    enterEditMode(book);
    return;
  }

  if (action === 'delete' && book) {
    const confirmed = window.confirm(`Delete "${book.title}" by ${book.author}?`);
    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to delete book');
      }

      if (Number(bookIdInput.value) === id) {
        resetForm();
      }

      showToast(result.message, 'success');
      await fetchBooks();
    } catch (error) {
      showToast(error.message, 'error');
    }
  }
});

cancelBtn.addEventListener('click', resetForm);
searchInput.addEventListener('input', renderBooks);
statusFilter.addEventListener('change', renderBooks);

// Initial load
fetchBooks();
