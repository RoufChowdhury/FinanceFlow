// reports.js - Reports view with monthly trends, category breakdowns, comparisons

import { store } from './store.js';
import { createLineChart, createBarChart, createDoughnutChart } from './charts.js';

function formatCurrency(amount) {
    return '$' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function renderReports() {
    const monthly = store.getMonthlyTotals(6);
    const allTransactions = store.getAll();
    const expenseCategories = store.getByCategory('expense');
    const incomeCategories = store.getByCategory('income');

    const totalIncome = store.getTotalIncome();
    const totalExpenses = store.getTotalExpenses();
    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome * 100).toFixed(1) : 0;

    // Find biggest expense category
    const sortedExpenses = Object.entries(expenseCategories).sort((a, b) => b[1] - a[1]);
    const maxExpense = sortedExpenses[0] || ['N/A', 0];

    const container = document.getElementById('main-content');
    container.innerHTML = `
    <div class="reports-page">
      <div class="reports-header">
        <h2 class="page-title">Reports</h2>
        <span class="subtitle">Financial overview of the last 6 months</span>
      </div>

      <div class="report-highlights">
        <div class="highlight-card">
          <span class="highlight-label">Savings Rate</span>
          <span class="highlight-value ${parseFloat(savingsRate) >= 0 ? 'positive' : 'negative'}">${savingsRate}%</span>
        </div>
        <div class="highlight-card">
          <span class="highlight-label">Avg. Monthly Income</span>
          <span class="highlight-value">${formatCurrency(totalIncome / Math.max(monthly.length, 1))}</span>
        </div>
        <div class="highlight-card">
          <span class="highlight-label">Avg. Monthly Expenses</span>
          <span class="highlight-value">${formatCurrency(totalExpenses / Math.max(monthly.length, 1))}</span>
        </div>
        <div class="highlight-card">
          <span class="highlight-label">Top Expense Category</span>
          <span class="highlight-value highlight-category">${maxExpense[0]}</span>
        </div>
      </div>

      <div class="charts-row">
        <div class="chart-card chart-wide">
          <h3 class="chart-title">Monthly Trend</h3>
          <div class="chart-container line-container">
            <canvas id="monthly-trend-line"></canvas>
          </div>
        </div>
      </div>

      <div class="charts-row">
        <div class="chart-card">
          <h3 class="chart-title">Expense Breakdown</h3>
          <div class="chart-container doughnut-container">
            <canvas id="expense-breakdown-doughnut"></canvas>
          </div>
        </div>

        <div class="chart-card">
          <h3 class="chart-title">Income Sources</h3>
          <div class="chart-container doughnut-container">
            <canvas id="income-breakdown-doughnut"></canvas>
          </div>
        </div>
      </div>

      <div class="category-breakdown">
        <h3 class="chart-title">Category Details</h3>
        <div class="breakdown-grid">
          <div class="breakdown-section">
            <h4 class="breakdown-subtitle expense-color">Expenses</h4>
            ${sortedExpenses.map(([cat, amount]) => {
        const pct = totalExpenses > 0 ? (amount / totalExpenses * 100).toFixed(1) : 0;
        return `
                <div class="breakdown-item">
                  <div class="breakdown-info">
                    <span class="breakdown-name">${cat}</span>
                    <span class="breakdown-amount">${formatCurrency(amount)}</span>
                  </div>
                  <div class="progress-bar">
                    <div class="progress-fill expense" style="width: ${pct}%"></div>
                  </div>
                  <span class="breakdown-pct">${pct}%</span>
                </div>
              `;
    }).join('')}
          </div>

          <div class="breakdown-section">
            <h4 class="breakdown-subtitle income-color">Income</h4>
            ${Object.entries(incomeCategories).sort((a, b) => b[1] - a[1]).map(([cat, amount]) => {
        const pct = totalIncome > 0 ? (amount / totalIncome * 100).toFixed(1) : 0;
        return `
                <div class="breakdown-item">
                  <div class="breakdown-info">
                    <span class="breakdown-name">${cat}</span>
                    <span class="breakdown-amount">${formatCurrency(amount)}</span>
                  </div>
                  <div class="progress-bar">
                    <div class="progress-fill income" style="width: ${pct}%"></div>
                  </div>
                  <span class="breakdown-pct">${pct}%</span>
                </div>
              `;
    }).join('')}
          </div>
        </div>
      </div>
    </div>
  `;

    // Charts
    setTimeout(() => {
        createLineChart('monthly-trend-line', monthly.map(m => m.label), [
            { label: 'Income', data: monthly.map(m => m.income) },
            { label: 'Expenses', data: monthly.map(m => m.expenses) },
        ]);

        const expLabels = Object.keys(expenseCategories);
        const expValues = Object.values(expenseCategories);
        if (expLabels.length > 0) {
            createDoughnutChart('expense-breakdown-doughnut', expLabels, expValues);
        }

        const incLabels = Object.keys(incomeCategories);
        const incValues = Object.values(incomeCategories);
        if (incLabels.length > 0) {
            createDoughnutChart('income-breakdown-doughnut', incLabels, incValues);
        }
    }, 200);
}
