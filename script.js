 // Initialize
     // ===============================
// LOAD SAVED DATA FROM LOCAL STORAGE
// ===============================

// Get saved expenses from localStorage.
// If nothing is saved yet, use an empty array.
let expenses = JSON.parse(localStorage.getItem('expenses')) || [];

// Get saved monthly budget from localStorage.
// If nothing is saved yet, default to 0.
let budget = parseFloat(localStorage.getItem('budget')) || 0;


// ===============================
// SET DEFAULT DATES (CURRENT MONTH & TODAY)
// ===============================

// Get the month picker input element
const monthPicker = document.getElementById('monthPicker');

// Get today's date
const today = new Date();

// Set the month picker to the current month (format: YYYY-MM)
monthPicker.value = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;

// Set the expense date input to today
document.getElementById('expenseDate').valueAsDate = today;


// ===============================
// LOAD SAVED BUDGET INTO INPUT FIELD
// ===============================

// Show the saved budget inside the budget input field
document.getElementById('budgetAmount').value = budget || '';


// ===============================
// HELPER FUNCTIONS
// ===============================

// Returns the currently selected month (format: YYYY-MM)
function getCurrentMonth() {
    return monthPicker.value;
}

// Filters expenses and returns only the ones from the selected month
function filterExpensesByMonth(month) {
    return expenses.filter(expense => expense.date.startsWith(month));
}

// Saves the expenses array into localStorage
function saveExpenses() {
    localStorage.setItem('expenses', JSON.stringify(expenses));
}

// Saves the current budget into localStorage
function saveBudget() {
    localStorage.setItem('budget', budget);
}


// ===============================
// BUDGET FUNCTION
// ===============================

// Updates the budget when user changes it
function setBudget() {
    const budgetInput = document.getElementById('budgetAmount');

    // Convert input value to number
    budget = parseFloat(budgetInput.value) || 0;

    // Save updated budget
    saveBudget();

    // Refresh dashboard values
    updateDashboard();
}


// ===============================
// ADD NEW EXPENSE
// ===============================

function addExpense(e) {
    e.preventDefault(); // Prevent page refresh when form submits

    // Create new expense object
    const expense = {
        id: Date.now(), // Unique ID based on current time
        name: document.getElementById('expenseName').value,
        amount: parseFloat(document.getElementById('expenseAmount').value),
        category: document.getElementById('expenseCategory').value,
        date: document.getElementById('expenseDate').value
    };

    // Add expense to array
    expenses.push(expense);

    // Save updated array
    saveExpenses();
    
    // Reset form fields
    e.target.reset();

    // Set date back to today after reset
    document.getElementById('expenseDate').valueAsDate = new Date();
    
    // Re-render UI
    renderExpenses();
    updateDashboard();
}


// ===============================
// DELETE EXPENSE
// ===============================

function deleteExpense(id) {
    // Remove expense with matching ID
    expenses = expenses.filter(expense => expense.id !== id);

    // Save updated list
    saveExpenses();

    // Refresh UI
    renderExpenses();
    updateDashboard();
}


// ===============================
// RENDER EXPENSE LIST ON SCREEN
// ===============================

function renderExpenses() {
    const month = getCurrentMonth();
    const monthExpenses = filterExpensesByMonth(month);
    const expenseList = document.getElementById('expenseList');

    // If no expenses for selected month, show empty state message
    if (monthExpenses.length === 0) {
        expenseList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📊</div>
                <p>No expenses recorded yet</p>
            </div>
        `;
        return;
    }

    // Sort expenses by date (newest first)
    monthExpenses.sort((a, b) => new Date(b.date) - new Date(a.date));

    // Generate HTML for each expense
    expenseList.innerHTML = monthExpenses.map(expense => `
        <div class="expense-item">
            <div class="expense-details">
                <h3>${expense.name}</h3>
                <div class="expense-category">
                    ${expense.category} • 
                    ${new Date(expense.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                    })}
                </div>
            </div>
            <div class="expense-amount">
                $${expense.amount.toFixed(2)}
            </div>
            <button class="delete-btn" onclick="deleteExpense(${expense.id})">
                <span>Delete</span>
            </button>
        </div>
    `).join('');
}


// ===============================
// UPDATE DASHBOARD STATISTICS
// ===============================

function updateDashboard() {
    const month = getCurrentMonth();
    const monthExpenses = filterExpensesByMonth(month);

    // Calculate total spent this month
    const total = monthExpenses.reduce((sum, expense) => sum + expense.amount, 0);

    // Calculate remaining budget
    const remaining = budget - total;

    // Update UI values
    document.getElementById('totalExpenses').textContent = `$${total.toFixed(2)}`;
    document.getElementById('monthlyBudget').textContent = `$${budget.toFixed(2)}`;
    document.getElementById('transactionCount').textContent = monthExpenses.length;
    
    const remainingElement = document.getElementById('remaining');
    remainingElement.textContent = `$${remaining.toFixed(2)}`;

    // Change color based on whether remaining is positive or negative
    remainingElement.className =
        remaining >= 0 ? 'stat-value positive' : 'stat-value negative';
}


// ===============================
// EVENT LISTENERS
// ===============================

// When expense form is submitted → add expense
document.getElementById('expenseForm')
    .addEventListener('submit', addExpense);

// When user changes selected month → refresh data
monthPicker.addEventListener('change', () => {
    renderExpenses();
    updateDashboard();
});


// ===============================
// INITIAL PAGE LOAD
// ===============================

// Render expenses and dashboard when page loads
renderExpenses();
updateDashboard();
