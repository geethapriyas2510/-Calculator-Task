document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('transaction-form');
  const list = document.getElementById('transaction-list');
  const totalIncomeEl = document.getElementById('total-income');
  const totalExpenseEl = document.getElementById('total-expense');
  const netBalanceEl = document.getElementById('net-balance');
  const resetBtn = document.getElementById('reset');
  const filters = document.getElementsByName('filter');

  let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
  let editId = null;

  function saveData() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
    renderList();
  }

  function calculateTotals() {
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    const expense = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    totalIncomeEl.textContent = income.toFixed(2);
    totalExpenseEl.textContent = expense.toFixed(2);
    netBalanceEl.textContent = (income - expense).toFixed(2);
  }

  function renderList() {
    const filter = [...filters].find(f => f.checked).value;
    list.innerHTML = '';
    transactions
      .filter(t => filter === 'all' || t.type === filter)
      .forEach((t, index) => {
        const item = document.createElement('li');
        item.classList.add(t.type);
        item.innerHTML = `
          <span>${t.description} - ₹${t.amount}</span>
          <div>
            <button class="edit" onclick="editTransaction(${index})">✏️</button>
            <button class="delete" onclick="deleteTransaction(${index})">🗑️</button>
          </div>
        `;
        list.appendChild(item);
      });
    calculateTotals();
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const description = document.getElementById('description').value.trim();
    const amount = parseFloat(document.getElementById('amount').value);
    const type = document.getElementById('type').value;

    if (!description || isNaN(amount)) return;

    if (editId !== null) {
      transactions[editId] = { description, amount, type };
      editId = null;
    } else {
      transactions.push({ description, amount, type });
    }

    form.reset();
    saveData();
  });

  resetBtn.onclick = () => form.reset();

  window.deleteTransaction = (index) => {
    transactions.splice(index, 1);
    saveData();
  };

  window.editTransaction = (index) => {
    const t = transactions[index];
    document.getElementById('description').value = t.description;
    document.getElementById('amount').value = t.amount;
    document.getElementById('type').value = t.type;
    editId = index;
  };

  filters.forEach(f => f.addEventListener('change', renderList));

  renderList();
});
