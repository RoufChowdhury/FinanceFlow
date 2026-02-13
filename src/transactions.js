// transactions.js - Transaction list, form, filters, search, CRUD

import { store, INCOME_CATEGORIES, EXPENSE_CATEGORIES } from './store.js';

function formatCurrency(amount) {
    return '$' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function getCategoryOptions(type) {
    const cats = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    return cats.map(c => `<option value="${c}">${c}</option>`).join('');
}

function showModal(editId = null) {
    const existing = editId ? store.getById(editId) : null;

    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3>${existing ? 'Edit' : 'Add'} Transaction</h3>
        <button class="modal-close" id="modal-close">&times;</button>
      </div>
      <form id="transaction-form">
        <div class="form-group">
          <label>Type</label>
          <div class="type-toggle">
            <button type="button" class="toggle-btn ${!existing || existing.type === 'income' ? 'active' : ''}" data-type="income">
              <span class="toggle-icon">↗</span> Income
            </button>
            <button type="button" class="toggle-btn ${existing?.type === 'expense' ? 'active' : ''}" data-type="expense">
              <span class="toggle-icon">↘</span> Expense
            </button>
          </div>
          <input type="hidden" name="type" value="${existing?.type || 'income'}" id="type-input">
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="amount">Amount ($)</label>
            <input type="number" id="amount" name="amount" step="0.01" min="0.01" required value="${existing?.amount || ''}" placeholder="0.00">
          </div>

          <div class="form-group">
            <label for="date">Date</label>
            <input type="date" id="date" name="date" required value="${existing?.date || new Date().toISOString().split('T')[0]}">
          </div>
        </div>

        <div class="form-group">
          <label for="category">Category</label>
          <select id="category" name="category" required>
            ${getCategoryOptions(existing?.type || 'income')}
          </select>
        </div>

        <div class="form-group">
          <label for="description">Description</label>
          <input type="text" id="description" name="description" required value="${existing?.description || ''}" placeholder="What's this transaction for?">
        </div>

        <div class="form-actions">
          <button type="button" class="btn btn-secondary" id="cancel-btn">Cancel</button>
          <button type="submit" class="btn btn-primary">${existing ? 'Update' : 'Add'} Transaction</button>
        </div>
      </form>
    </div>
  `;

    document.body.appendChild(modal);
    requestAnimationFrame(() => modal.classList.add('show'));

    // Type toggle
    modal.querySelectorAll('.toggle-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            modal.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const type = btn.dataset.type;
            document.getElementById('type-input').value = type;
            const catSelect = document.getElementById('category');
            catSelect.innerHTML = getCategoryOptions(type);
        });
    });

    // Set selected category
    if (existing) {
        setTimeout(() => {
            document.getElementById('category').value = existing.category;
        }, 0);
    }

    // Close
    const closeModal = () => {
        modal.classList.remove('show');
        setTimeout(() => modal.remove(), 300);
    };
    modal.querySelector('#modal-close').addEventListener('click', closeModal);
    modal.querySelector('#cancel-btn').addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    // Submit
    modal.querySelector('#transaction-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = {
            type: formData.get('type'),
            amount: parseFloat(formData.get('amount')),
            date: formData.get('date'),
            category: formData.get('category'),
            description: formData.get('description'),
        };

        if (existing) {
            store.update(editId, data);
        } else {
            store.add(data);
        }

        closeModal();
        renderTransactions();
    });

    // Focus first input
    setTimeout(() => document.getElementById('amount').focus(), 300);
}

function confirmDelete(id) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
    <div class="modal modal-small">
      <div class="modal-header">
        <h3>Delete Transaction</h3>
        <button class="modal-close" id="modal-close">&times;</button>
      </div>
      <p class="modal-body-text">Are you sure you want to delete this transaction? This action cannot be undone.</p>
      <div class="form-actions">
        <button class="btn btn-secondary" id="cancel-delete">Cancel</button>
        <button class="btn btn-danger" id="confirm-delete">Delete</button>
      </div>
    </div>
  `;

    document.body.appendChild(modal);
    requestAnimationFrame(() => modal.classList.add('show'));

    const closeModal = () => {
        modal.classList.remove('show');
        setTimeout(() => modal.remove(), 300);
    };

    modal.querySelector('#modal-close').addEventListener('click', closeModal);
    modal.querySelector('#cancel-delete').addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

    modal.querySelector('#confirm-delete').addEventListener('click', () => {
        store.delete(id);
        closeModal();
        renderTransactions();
    });
}

let currentFilter = 'all';
let currentSearch = '';

export function renderTransactions() {
    let transactions = store.getAll();

    if (currentFilter !== 'all') {
        transactions = transactions.filter(t => t.type === currentFilter);
    }
    if (currentSearch) {
        const q = currentSearch.toLowerCase();
        transactions = transactions.filter(t =>
            t.description.toLowerCase().includes(q) ||
            t.category.toLowerCase().includes(q)
        );
    }

    const container = document.getElementById('main-content');
    container.innerHTML = `
    <div class="transactions-page">
      <div class="transactions-header">
        <h2 class="page-title">Transactions</h2>
        <div class="header-actions">
          <button class="btn btn-outline" id="export-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            Export CSV
          </button>
          <button class="btn btn-primary" id="add-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Add Transaction
          </button>
        </div>
      </div>

      <div class="filters-bar">
        <div class="filter-tabs">
          <button class="filter-tab ${currentFilter === 'all' ? 'active' : ''}" data-filter="all">All</button>
          <button class="filter-tab ${currentFilter === 'income' ? 'active' : ''}" data-filter="income">Income</button>
          <button class="filter-tab ${currentFilter === 'expense' ? 'active' : ''}" data-filter="expense">Expenses</button>
        </div>
        <div class="search-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input type="text" id="search-input" placeholder="Search transactions..." value="${currentSearch}">
        </div>
      </div>

      <div class="transactions-list">
        ${transactions.length === 0 ? `
          <div class="empty-state">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" class="empty-icon">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
            </svg>
            <p>No transactions found</p>
            <button class="btn btn-primary" id="add-first-btn">Add your first transaction</button>
          </div>
        ` : `
          <div class="table-wrapper">
            <table class="transactions-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th class="text-right">Amount</th>
                  <th class="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${transactions.map(t => `
                  <tr class="transaction-row" data-id="${t.id}">
                    <td class="date-cell">${new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                    <td class="desc-cell">${t.description}</td>
                    <td><span class="category-badge">${t.category}</span></td>
                    <td><span class="type-badge ${t.type}">${t.type === 'income' ? 'Income' : 'Expense'}</span></td>
                    <td class="amount-cell ${t.type}">${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}</td>
                    <td class="actions-cell">
                      <button class="action-btn edit-btn" data-id="${t.id}" title="Edit">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                      </button>
                      <button class="action-btn delete-btn" data-id="${t.id}" title="Delete">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>

      <div class="transactions-footer">
        <span class="transaction-count">${transactions.length} transaction${transactions.length !== 1 ? 's' : ''}</span>
      </div>
    </div>
  `;

    // Event listeners
    document.getElementById('add-btn')?.addEventListener('click', () => showModal());
    document.getElementById('add-first-btn')?.addEventListener('click', () => showModal());
    document.getElementById('export-btn')?.addEventListener('click', () => store.exportCSV());

    document.querySelectorAll('.filter-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            currentFilter = tab.dataset.filter;
            renderTransactions();
        });
    });

    document.getElementById('search-input')?.addEventListener('input', (e) => {
        currentSearch = e.target.value;
        renderTransactions();
    });

    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            showModal(btn.dataset.id);
        });
    });

    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            confirmDelete(btn.dataset.id);
        });
    });
}
