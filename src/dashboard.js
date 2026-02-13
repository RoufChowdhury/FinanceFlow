// dashboard.js - Dashboard view with summary cards, charts, recent transactions

import { store } from './store.js';
import { createDoughnutChart, createBarChart } from './charts.js';

function formatCurrency(amount) {
    return '$' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function animateValue(el, start, end, duration = 1200) {
    const startTime = performance.now();
    const diff = end - start;

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
        const current = start + diff * eased;
        el.textContent = formatCurrency(current);
        if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
}

export function renderDashboard() {
    const now = new Date();
    const monthData = store.getByMonth(now.getFullYear(), now.getMonth());
    const totalIncome = store.getTotalIncome(monthData);
    const totalExpenses = store.getTotalExpenses(monthData);
    const balance = totalIncome - totalExpenses;
    const transactionCount = monthData.length;

    const monthName = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const recentTransactions = store.getAll().slice(0, 5);

    const container = document.getElementById('main-content');
    container.innerHTML = `
    <div class="dashboard">
      <div class="dashboard-header">
        <h2 class="page-title">Dashboard</h2>
        <span class="month-badge">${monthName}</span>
      </div>

      <div class="summary-cards">
        <div class="summary-card card-income">
          <div class="card-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="23,6 13.5,15.5 8.5,10.5 1,18"></polyline>
              <polyline points="17,6 23,6 23,12"></polyline>
            </svg>
          </div>
          <div class="card-content">
            <span class="card-label">Total Income</span>
            <span class="card-value" id="income-value">${formatCurrency(0)}</span>
          </div>
        </div>

        <div class="summary-card card-expense">
          <div class="card-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="23,18 13.5,8.5 8.5,13.5 1,6"></polyline>
              <polyline points="17,18 23,18 23,12"></polyline>
            </svg>
          </div>
          <div class="card-content">
            <span class="card-label">Total Expenses</span>
            <span class="card-value" id="expense-value">${formatCurrency(0)}</span>
          </div>
        </div>

        <div class="summary-card card-balance ${balance >= 0 ? 'positive' : 'negative'}">
          <div class="card-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="12" y1="1" x2="12" y2="23"></line>
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
            </svg>
          </div>
          <div class="card-content">
            <span class="card-label">Net Balance</span>
            <span class="card-value" id="balance-value">${formatCurrency(0)}</span>
          </div>
        </div>

        <div class="summary-card card-count">
          <div class="card-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="3" y1="9" x2="21" y2="9"></line>
              <line x1="9" y1="21" x2="9" y2="9"></line>
            </svg>
          </div>
          <div class="card-content">
            <span class="card-label">Transactions</span>
            <span class="card-value" id="count-value">0</span>
          </div>
        </div>
      </div>

      <div class="charts-row">
        <div class="chart-card">
          <h3 class="chart-title">Expenses by Category</h3>
          <div class="chart-container doughnut-container">
            <canvas id="expense-doughnut"></canvas>
          </div>
        </div>

        <div class="chart-card">
          <h3 class="chart-title">Income vs Expenses</h3>
          <div class="chart-container bar-container">
            <canvas id="income-expense-bar"></canvas>
          </div>
        </div>
      </div>

      <div class="recent-section">
        <div class="section-header">
          <h3 class="chart-title">Recent Transactions</h3>
          <button class="btn-link" id="view-all-btn">View All →</button>
        </div>
        <div class="recent-list">
          ${recentTransactions.map(t => `
            <div class="recent-item">
              <div class="recent-item-left">
                <div class="recent-icon ${t.type}">
                  ${t.type === 'income' ? '↗' : '↘'}
                </div>
                <div class="recent-info">
                  <span class="recent-desc">${t.description}</span>
                  <span class="recent-meta">${t.category} · ${new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                </div>
              </div>
              <span class="recent-amount ${t.type}">${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;

    // Animate values
    setTimeout(() => {
        animateValue(document.getElementById('income-value'), 0, totalIncome);
        animateValue(document.getElementById('expense-value'), 0, totalExpenses);
        animateValue(document.getElementById('balance-value'), 0, balance);
        // Count animation
        const countEl = document.getElementById('count-value');
        const startTime = performance.now();
        function animateCount(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / 1200, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            countEl.textContent = Math.round(transactionCount * eased);
            if (progress < 1) requestAnimationFrame(animateCount);
        }
        requestAnimationFrame(animateCount);
    }, 100);

    // Charts
    setTimeout(() => {
        const expenseByCategory = store.getByCategory('expense', monthData);
        const catLabels = Object.keys(expenseByCategory);
        const catValues = Object.values(expenseByCategory);
        if (catLabels.length > 0) {
            createDoughnutChart('expense-doughnut', catLabels, catValues);
        }

        const monthly = store.getMonthlyTotals(6);
        createBarChart(
            'income-expense-bar',
            monthly.map(m => m.label),
            monthly.map(m => m.income),
            monthly.map(m => m.expenses)
        );
    }, 200);

    // View all button
    document.getElementById('view-all-btn')?.addEventListener('click', () => {
        document.querySelector('[data-page="transactions"]')?.click();
    });
}
