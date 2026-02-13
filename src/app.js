// app.js - Main application controller

import { renderDashboard } from './dashboard.js';
import { renderTransactions } from './transactions.js';
import { renderReports } from './reports.js';
import { destroyAllCharts } from './charts.js';

let currentPage = 'dashboard';

function navigate(page) {
    if (page === currentPage) return;
    currentPage = page;

    // Update active nav
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.page === page);
    });

    // Destroy existing charts before rendering new page
    destroyAllCharts();

    // Add fade animation
    const main = document.getElementById('main-content');
    main.classList.add('fade-out');

    setTimeout(() => {
        renderPage(page);
        main.classList.remove('fade-out');
        main.classList.add('fade-in');
        setTimeout(() => main.classList.remove('fade-in'), 300);
    }, 150);
}

function renderPage(page) {
    switch (page) {
        case 'dashboard':
            renderDashboard();
            break;
        case 'transactions':
            renderTransactions();
            break;
        case 'reports':
            renderReports();
            break;
        default:
            renderDashboard();
    }
}

export function initApp() {
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            navigate(item.dataset.page);

            // Close mobile sidebar
            document.querySelector('.sidebar')?.classList.remove('open');
            document.querySelector('.sidebar-overlay')?.classList.remove('show');
        });
    });

    // Mobile menu toggle
    document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
        document.querySelector('.sidebar')?.classList.toggle('open');
        document.querySelector('.sidebar-overlay')?.classList.toggle('show');
    });

    document.querySelector('.sidebar-overlay')?.addEventListener('click', () => {
        document.querySelector('.sidebar')?.classList.remove('open');
        document.querySelector('.sidebar-overlay')?.classList.remove('show');
    });

    // Render initial page
    renderPage('dashboard');
}
