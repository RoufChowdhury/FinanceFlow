// charts.js - Chart.js wrapper utilities with consistent dark theming

import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

const CHART_COLORS = {
    income: { main: '#10b981', gradient: ['#10b981', '#059669'] },
    expense: { main: '#f43f5e', gradient: ['#f43f5e', '#e11d48'] },
    categories: [
        '#8b5cf6', '#06b6d4', '#f59e0b', '#10b981', '#f43f5e',
        '#ec4899', '#3b82f6', '#14b8a6', '#f97316', '#a855f7',
        '#6366f1', '#84cc16'
    ]
};

const defaultOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {
            labels: {
                color: '#b0b3b8',
                font: { family: "'Inter', sans-serif", size: 12 },
                padding: 16,
                usePointStyle: true,
                pointStyleWidth: 10,
            }
        },
        tooltip: {
            backgroundColor: 'rgba(24, 25, 26, 0.95)',
            titleColor: '#e4e6eb',
            bodyColor: '#b0b3b8',
            borderColor: 'rgba(255,255,255,0.1)',
            borderWidth: 1,
            cornerRadius: 8,
            padding: 12,
            titleFont: { family: "'Inter', sans-serif", size: 13, weight: '600' },
            bodyFont: { family: "'Inter', sans-serif", size: 12 },
            callbacks: {
                label: function (context) {
                    const value = context.parsed.y ?? context.parsed;
                    return ` ${context.label || context.dataset.label}: $${typeof value === 'number' ? value.toLocaleString() : value}`;
                }
            }
        }
    },
    scales: {}
};

function getAxisDefaults() {
    return {
        x: {
            grid: { color: 'rgba(255,255,255,0.05)', drawBorder: false },
            ticks: { color: '#8a8d91', font: { family: "'Inter', sans-serif", size: 11 } },
            border: { display: false }
        },
        y: {
            grid: { color: 'rgba(255,255,255,0.05)', drawBorder: false },
            ticks: {
                color: '#8a8d91',
                font: { family: "'Inter', sans-serif", size: 11 },
                callback: function (value) { return '$' + value.toLocaleString(); }
            },
            border: { display: false }
        }
    };
}

const chartInstances = {};

function destroyChart(id) {
    if (chartInstances[id]) {
        chartInstances[id].destroy();
        delete chartInstances[id];
    }
}

export function createDoughnutChart(canvasId, labels, data, title = '') {
    destroyChart(canvasId);
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');

    const chart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels,
            datasets: [{
                data,
                backgroundColor: CHART_COLORS.categories.slice(0, data.length),
                borderColor: 'rgba(30, 32, 34, 1)',
                borderWidth: 3,
                hoverOffset: 8
            }]
        },
        options: {
            ...defaultOptions,
            cutout: '68%',
            plugins: {
                ...defaultOptions.plugins,
                legend: {
                    ...defaultOptions.plugins.legend,
                    position: 'bottom'
                },
                tooltip: {
                    ...defaultOptions.plugins.tooltip,
                    callbacks: {
                        label: function (context) {
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const pct = ((context.parsed / total) * 100).toFixed(1);
                            return ` ${context.label}: $${context.parsed.toLocaleString()} (${pct}%)`;
                        }
                    }
                }
            }
        }
    });

    chartInstances[canvasId] = chart;
    return chart;
}

export function createBarChart(canvasId, labels, incomeData, expenseData) {
    destroyChart(canvasId);
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');

    const chart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [
                {
                    label: 'Income',
                    data: incomeData,
                    backgroundColor: 'rgba(16, 185, 129, 0.7)',
                    borderColor: '#10b981',
                    borderWidth: 1,
                    borderRadius: 6,
                    borderSkipped: false,
                },
                {
                    label: 'Expenses',
                    data: expenseData,
                    backgroundColor: 'rgba(244, 63, 94, 0.7)',
                    borderColor: '#f43f5e',
                    borderWidth: 1,
                    borderRadius: 6,
                    borderSkipped: false,
                }
            ]
        },
        options: {
            ...defaultOptions,
            scales: getAxisDefaults(),
            plugins: {
                ...defaultOptions.plugins,
                legend: {
                    ...defaultOptions.plugins.legend,
                    position: 'top',
                }
            }
        }
    });

    chartInstances[canvasId] = chart;
    return chart;
}

export function createLineChart(canvasId, labels, datasets) {
    destroyChart(canvasId);
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');

    const colors = [CHART_COLORS.income.main, CHART_COLORS.expense.main, '#8b5cf6', '#06b6d4'];

    const chartDatasets = datasets.map((ds, i) => ({
        label: ds.label,
        data: ds.data,
        borderColor: colors[i % colors.length],
        backgroundColor: colors[i % colors.length] + '20',
        fill: true,
        tension: 0.4,
        borderWidth: 2.5,
        pointRadius: 4,
        pointHoverRadius: 7,
        pointBackgroundColor: colors[i % colors.length],
        pointBorderColor: '#1e2022',
        pointBorderWidth: 2,
    }));

    const chart = new Chart(ctx, {
        type: 'line',
        data: { labels, datasets: chartDatasets },
        options: {
            ...defaultOptions,
            scales: getAxisDefaults(),
            plugins: {
                ...defaultOptions.plugins,
                legend: {
                    ...defaultOptions.plugins.legend,
                    position: 'top',
                }
            }
        }
    });

    chartInstances[canvasId] = chart;
    return chart;
}

export function destroyAllCharts() {
    Object.keys(chartInstances).forEach(destroyChart);
}
