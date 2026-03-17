// ===== CATEGORIES =====
const CATEGORIES = [
  { name: 'Food & Dining',      color: '#f6ad55', bg: '#fef3e2' },
  { name: 'Transport',          color: '#63b3ed', bg: '#ebf8ff' },
  { name: 'Shopping',           color: '#f687b3', bg: '#fff0f6' },
  { name: 'Bills & Utilities',  color: '#fc8181', bg: '#fff5f5' },
  { name: 'Home Rent',          color: '#68d391', bg: '#f0fff4' },
  { name: 'Car EMI',            color: '#76e4f7', bg: '#e6fffa' },
  { name: 'Education',          color: '#9f7aea', bg: '#faf5ff' },
  { name: 'Entertainment',      color: '#f6e05e', bg: '#fffff0' },
  { name: 'Health & Medical',   color: '#fc8181', bg: '#fff5f5' },
  { name: 'Travel',             color: '#4fd1c5', bg: '#e6fffa' },
  { name: 'Subscriptions',      color: '#b794f4', bg: '#faf5ff' },
  { name: 'Other',              color: '#a0aec0', bg: '#f7fafc' },
];

// ===== STATE =====
let expenses = [];
let editingId = null;

// ===== DOM REFS =====
const form = document.getElementById('expenseForm');
const titleInput = document.getElementById('expenseTitle');
const amountInput = document.getElementById('expenseAmount');
const categorySelect = document.getElementById('expenseCategory');
const dateInput = document.getElementById('expenseDate');
const editIdInput = document.getElementById('editId');
const submitBtn = document.getElementById('submitBtn');
const cancelEditBtn = document.getElementById('cancelEdit');
const formTitle = document.getElementById('formTitle');
const tableBody = document.getElementById('expenseTableBody');
const emptyState = document.getElementById('emptyState');
const searchInput = document.getElementById('searchInput');
const filterCategory = document.getElementById('filterCategory');
const filterMonth = document.getElementById('filterMonth');
const themeToggle = document.getElementById('themeToggle');
const currentMonthEl = document.getElementById('currentMonth');

// ===== INIT =====
function init() {
  populateCategoryDropdowns();
  setDefaultDate();
  setCurrentMonth();
  loadExpensesFromLocalStorage();
  renderAll();
  bindEvents();
}

function setCurrentMonth() {
  const now = new Date();
  currentMonthEl.textContent = now.toLocaleString('default', { month: 'long', year: 'numeric' });
  filterMonth.value = now.toISOString().slice(0, 7);
}

function setDefaultDate() {
  dateInput.value = new Date().toISOString().split('T')[0];
}

function populateCategoryDropdowns() {
  CATEGORIES.forEach(cat => {
    const opt1 = new Option(cat.name, cat.name);
    categorySelect.appendChild(opt1);
    const opt2 = new Option(cat.name, cat.name);
    filterCategory.appendChild(opt2);
  });
}

// ===== LOCALSTORAGE =====
function saveExpensesToLocalStorage() {
  localStorage.setItem('budgetBuddyExpenses', JSON.stringify(expenses));
}

function loadExpensesFromLocalStorage() {
  const data = localStorage.getItem('budgetBuddyExpenses');
  expenses = data ? JSON.parse(data) : [];
}

// ===== ADD / EDIT =====
function addExpense(title, amount, category, date) {
  const expense = {
    id: Date.now().toString(),
    title,
    amount: parseFloat(amount),
    category,
    date,
  };
  expenses.unshift(expense);
  saveExpensesToLocalStorage();
}

function editExpense(id, title, amount, category, date) {
  const idx = expenses.findIndex(e => e.id === id);
  if (idx === -1) return;
  expenses[idx] = { ...expenses[idx], title, amount: parseFloat(amount), category, date };
  saveExpensesToLocalStorage();
}

function deleteExpense(id) {
  if (!confirm('Delete this expense?')) return;
  expenses = expenses.filter(e => e.id !== id);
  saveExpensesToLocalStorage();
  renderAll();
}

// ===== FORM SUBMIT =====
form.addEventListener('submit', e => {
  e.preventDefault();
  if (!validateForm()) return;

  const title = titleInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const category = categorySelect.value;
  const date = dateInput.value;

  if (editingId) {
    editExpense(editingId, title, amount, category, date);
    cancelEditMode();
  } else {
    addExpense(title, amount, category, date);
  }

  form.reset();
  setDefaultDate();
  renderAll();
});

function validateForm() {
  let valid = true;
  document.getElementById('titleError').textContent = '';
  document.getElementById('amountError').textContent = '';

  if (!titleInput.value.trim()) {
    document.getElementById('titleError').textContent = 'Title is required.';
    valid = false;
  }
  if (!amountInput.value || parseFloat(amountInput.value) <= 0) {
    document.getElementById('amountError').textContent = 'Amount must be greater than 0.';
    valid = false;
  }
  return valid;
}

// ===== EDIT MODE =====
function startEditMode(id) {
  const expense = expenses.find(e => e.id === id);
  if (!expense) return;
  editingId = id;
  titleInput.value = expense.title;
  amountInput.value = expense.amount;
  categorySelect.value = expense.category;
  dateInput.value = expense.date;
  submitBtn.textContent = 'Update Expense';
  formTitle.textContent = 'Edit Expense';
  cancelEditBtn.style.display = 'inline-flex';
  titleInput.focus();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function cancelEditMode() {
  editingId = null;
  form.reset();
  setDefaultDate();
  submitBtn.textContent = 'Add Expense';
  formTitle.textContent = 'Add Expense';
  cancelEditBtn.style.display = 'none';
}

cancelEditBtn.addEventListener('click', cancelEditMode);

// ===== FILTER =====
function filterExpenses() {
  const search = searchInput.value.toLowerCase();
  const cat = filterCategory.value;
  const month = filterMonth.value;

  return expenses.filter(e => {
    const matchSearch = e.title.toLowerCase().includes(search);
    const matchCat = cat ? e.category === cat : true;
    const matchMonth = month ? e.date.startsWith(month) : true;
    return matchSearch && matchCat && matchMonth;
  });
}

// ===== RENDER TABLE =====
function renderTable(filtered) {
  tableBody.innerHTML = '';
  document.getElementById('listCount').textContent = filtered.length;

  if (filtered.length === 0) {
    emptyState.style.display = 'flex';
    return;
  }
  emptyState.style.display = 'none';

  filtered.forEach(e => {
    const cat = CATEGORIES.find(c => c.name === e.category) || CATEGORIES[CATEGORIES.length - 1];
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(e.title)}</td>
      <td><span class="badge" style="background:${cat.bg};color:${cat.color}">${e.category}</span></td>
      <td class="amount-cell">₹${e.amount.toFixed(2)}</td>
      <td>${formatDate(e.date)}</td>
      <td>
        <button class="action-btn edit-btn" title="Edit" data-id="${e.id}">✏️</button>
        <button class="action-btn delete-btn" title="Delete" data-id="${e.id}">🗑️</button>
      </td>
    `;
    tableBody.appendChild(tr);
  });

  // Delegate events
  tableBody.querySelectorAll('.edit-btn').forEach(btn =>
    btn.addEventListener('click', () => startEditMode(btn.dataset.id))
  );
  tableBody.querySelectorAll('.delete-btn').forEach(btn =>
    btn.addEventListener('click', () => deleteExpense(btn.dataset.id))
  );
}

// ===== DASHBOARD SUMMARY =====
function updateDashboardSummary(filtered) {
  const total = filtered.reduce((s, e) => s + e.amount, 0);
  const count = filtered.length;
  const highest = filtered.length ? Math.max(...filtered.map(e => e.amount)) : 0;

  // Top category
  const catTotals = {};
  filtered.forEach(e => { catTotals[e.category] = (catTotals[e.category] || 0) + e.amount; });
  const topCat = Object.keys(catTotals).sort((a, b) => catTotals[b] - catTotals[a])[0] || '—';

  animateValue('totalExpenses', `₹${total.toFixed(2)}`);
  animateValue('expenseCount', count);
  animateValue('highestExpense', `₹${highest.toFixed(2)}`);
  animateValue('topCategory', topCat);
}

function animateValue(id, value) {
  const el = document.getElementById(id);
  el.style.animation = 'none';
  el.offsetHeight; // reflow
  el.style.animation = '';
  el.textContent = value;
}

// ===== CHART =====
function renderChart(filtered) {
  const canvas = document.getElementById('expenseChart');
  const ctx = canvas.getContext('2d');
  const legend = document.getElementById('chartLegend');

  const catTotals = {};
  filtered.forEach(e => { catTotals[e.category] = (catTotals[e.category] || 0) + e.amount; });

  const labels = Object.keys(catTotals);
  const values = labels.map(l => catTotals[l]);
  const total = values.reduce((a, b) => a + b, 0);
  const colors = labels.map(l => {
    const cat = CATEGORIES.find(c => c.name === l);
    return cat ? cat.color : '#a0aec0';
  });

  const size = 200;
  canvas.width = size;
  canvas.height = size;
  ctx.clearRect(0, 0, size, size);

  if (total === 0) {
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--border') || '#e2e8f0';
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 10, 0, Math.PI * 2);
    ctx.fill();
    legend.innerHTML = '<span style="font-size:0.8rem;color:var(--text-muted)">No data</span>';
    return;
  }

  let startAngle = -Math.PI / 2;
  values.forEach((val, i) => {
    const slice = (val / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(size / 2, size / 2);
    ctx.arc(size / 2, size / 2, size / 2 - 10, startAngle, startAngle + slice);
    ctx.closePath();
    ctx.fillStyle = colors[i];
    ctx.fill();
    startAngle += slice;
  });

  // Donut hole
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2 - 50, 0, Math.PI * 2);
  ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('background-color') ||
    (document.documentElement.getAttribute('data-theme') === 'dark' ? '#1a1d27' : '#ffffff');
  ctx.fill();

  // Legend
  legend.innerHTML = labels.map((l, i) => `
    <div class="legend-item">
      <span class="legend-dot" style="background:${colors[i]}"></span>
      <span>${l} (${((values[i] / total) * 100).toFixed(1)}%)</span>
    </div>
  `).join('');
}

// ===== RENDER ALL =====
function renderAll() {
  const filtered = filterExpenses();
  renderTable(filtered);
  updateDashboardSummary(filtered);
  renderChart(filtered);
}

// ===== EVENTS =====
function bindEvents() {
  searchInput.addEventListener('input', renderAll);
  filterCategory.addEventListener('change', renderAll);
  filterMonth.addEventListener('change', renderAll);

  document.getElementById('clearFilters').addEventListener('click', () => {
    searchInput.value = '';
    filterCategory.value = '';
    filterMonth.value = new Date().toISOString().slice(0, 7);
    renderAll();
  });

  document.getElementById('clearAll').addEventListener('click', () => {
    if (!confirm('Clear ALL expenses? This cannot be undone.')) return;
    expenses = [];
    saveExpensesToLocalStorage();
    renderAll();
  });

  document.getElementById('exportCSV').addEventListener('click', exportCSV);

  themeToggle.addEventListener('click', () => {
    const html = document.documentElement;
    const isDark = html.getAttribute('data-theme') === 'dark';
    html.setAttribute('data-theme', isDark ? 'light' : 'dark');
    themeToggle.textContent = isDark ? '🌙' : '☀️';
    renderChart(filterExpenses()); // re-render chart with new bg
  });
}

// ===== EXPORT CSV =====
function exportCSV() {
  const filtered = filterExpenses();
  if (!filtered.length) { alert('No expenses to export.'); return; }
  const header = ['Title', 'Category', 'Amount', 'Date'];
  const rows = filtered.map(e => [
    `"${e.title.replace(/"/g, '""')}"`,
    `"${e.category}"`,
    e.amount.toFixed(2),
    e.date
  ]);
  const csv = [header, ...rows].map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `budget-buddy-${filterMonth.value || 'all'}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ===== HELPERS =====
function formatDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ===== START =====
init();
