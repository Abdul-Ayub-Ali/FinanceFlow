// ================= HELPERS =================
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// ================= DOM ELEMENTS =================
const balanceEl = $('#total-balance');
const incomeEl = $('#total-income');
const expenseEl = $('#total-expense');
const listEl = $('#transaction-list');
const form = $('#transaction-form');
const modal = $('#modalOverlay');
const openModalBtn = $('#openModal');
const closeModalBtn = $('#close-btn');
const searchInput = document.querySelector('.search-bar input');
const filterBtns = $$('.filter-btn');

const textInput = form.querySelector('input[placeholder="e.g. Salary, Groceries"]');
const amountInput = $('#amount');
const categorySelect = $('#category');

// ================= CATEGORY ICONS =================
const categoryIcons = {
  salary: '💰',
  food: '🍔',
  entertainment: '🎬',
  shopping: '🛍️',
  utilities: '⚡',
  other: '📦'
};

// ================= STATE =================
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let currentFilter = 'all';

// ================= ADD TRANSACTION =================
function addTransaction(e) {
  e.preventDefault();

  const text = textInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const type = $('input[name="transaction-type"]:checked').value;
  const category = categorySelect.value;

  if (!text || isNaN(amount)) return;

  const transaction = {
    id: Date.now(),
    text,
    amount: type === 'expense'
      ? -Math.abs(amount)
      : Math.abs(amount),
    type,
    category,
    date: new Date().toLocaleDateString()
  };

  // 🔥 IMPORTANT CHANGE (NEWEST ON TOP)
  transactions.unshift(transaction);

  updateLocalStorage();
  init();

  form.reset();
  modal.classList.remove('active');
}

// ================= REMOVE =================
function removeTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  updateLocalStorage();
  init();
}

// ================= STORAGE =================
function updateLocalStorage() {
  localStorage.setItem('transactions', JSON.stringify(transactions));
}

// ================= UPDATE TOTALS =================
function updateValues() {
  const amounts = transactions.map(t => t.amount);

  const total = amounts.reduce((acc, val) => acc + val, 0);
  const income = amounts
    .filter(a => a > 0)
    .reduce((acc, val) => acc + val, 0);
  const expense = amounts
    .filter(a => a < 0)
    .reduce((acc, val) => acc + val, 0);

  balanceEl.innerText = `$${total.toFixed(2)}`;
  incomeEl.innerText = `$${income.toFixed(2)}`;
  expenseEl.innerText = `$${Math.abs(expense).toFixed(2)}`;
}

// ================= RENDER =================
function renderTransactions() {
  listEl.innerHTML = '';

  let filtered = transactions;

  // Search
  const query = searchInput.value.toLowerCase();
  if (query) {
    filtered = filtered.filter(t =>
      t.text.toLowerCase().includes(query)
    );
  }

  // Filter
  if (currentFilter !== 'all') {
    filtered = filtered.filter(t => t.type === currentFilter);
  }

  filtered.forEach(t => {
    const sign = t.amount < 0 ? '-' : '+';
    const amountClass = t.amount < 0
      ? 'amount-expense'
      : 'amount-income';

    const li = document.createElement('li');
    li.classList.add('transaction-item');

    li.innerHTML = `
      <div class="item-details">
        <p>${categoryIcons[t.category] || '📦'} ${t.text}</p>
        <span>${t.date}</span>
      </div>

      <div class="${amountClass}">
        ${sign}$${Math.abs(t.amount).toFixed(2)}
      </div>

      <button class="delete-btn">🗑️</button>
    `;

    li.querySelector('.delete-btn')
      .addEventListener('click', () => removeTransaction(t.id));

    listEl.appendChild(li);
  });
}

// ================= INIT =================
function init() {
  renderTransactions();
  updateValues();
}

// ================= EVENTS =================
form.addEventListener('submit', addTransaction);

openModalBtn.addEventListener('click', () =>
  modal.classList.add('active')
);

closeModalBtn.addEventListener('click', () =>
  modal.classList.remove('active')
);

window.addEventListener('click', (e) => {
  if (e.target === modal) modal.classList.remove('active');
});

searchInput.addEventListener('input', renderTransactions);

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderTransactions();
  });
});

// ================= START =================
init();