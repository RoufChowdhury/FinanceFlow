// store.js - Data layer with localStorage persistence

const STORAGE_KEY = 'finance_tracker_data';

const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Investments', 'Gifts', 'Other Income'];
const EXPENSE_CATEGORIES = ['Housing', 'Food & Dining', 'Transport', 'Entertainment', 'Shopping', 'Bills & Utilities', 'Health', 'Education', 'Travel', 'Other'];

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

function getSampleData() {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();

    return [
        { id: generateId(), date: new Date(y, m, 1).toISOString().split('T')[0], type: 'income', category: 'Salary', amount: 5200, description: 'Monthly salary' },
        { id: generateId(), date: new Date(y, m, 1).toISOString().split('T')[0], type: 'income', category: 'Freelance', amount: 800, description: 'Web design project' },
        { id: generateId(), date: new Date(y, m, 2).toISOString().split('T')[0], type: 'expense', category: 'Housing', amount: 1500, description: 'Rent payment' },
        { id: generateId(), date: new Date(y, m, 3).toISOString().split('T')[0], type: 'expense', category: 'Bills & Utilities', amount: 180, description: 'Electricity & internet' },
        { id: generateId(), date: new Date(y, m, 5).toISOString().split('T')[0], type: 'expense', category: 'Food & Dining', amount: 85, description: 'Grocery shopping' },
        { id: generateId(), date: new Date(y, m, 6).toISOString().split('T')[0], type: 'expense', category: 'Transport', amount: 60, description: 'Gas & parking' },
        { id: generateId(), date: new Date(y, m, 7).toISOString().split('T')[0], type: 'expense', category: 'Entertainment', amount: 35, description: 'Movie night' },
        { id: generateId(), date: new Date(y, m, 8).toISOString().split('T')[0], type: 'expense', category: 'Shopping', amount: 120, description: 'New shoes' },
        { id: generateId(), date: new Date(y, m, 10).toISOString().split('T')[0], type: 'income', category: 'Investments', amount: 320, description: 'Dividend payout' },
        { id: generateId(), date: new Date(y, m, 10).toISOString().split('T')[0], type: 'expense', category: 'Health', amount: 50, description: 'Pharmacy' },
        { id: generateId(), date: new Date(y, m, 12).toISOString().split('T')[0], type: 'expense', category: 'Food & Dining', amount: 95, description: 'Restaurant dinner' },
        { id: generateId(), date: new Date(y, m, 13).toISOString().split('T')[0], type: 'expense', category: 'Education', amount: 200, description: 'Online course subscription' },
        // Previous months
        { id: generateId(), date: new Date(y, m - 1, 1).toISOString().split('T')[0], type: 'income', category: 'Salary', amount: 5200, description: 'Monthly salary' },
        { id: generateId(), date: new Date(y, m - 1, 5).toISOString().split('T')[0], type: 'expense', category: 'Housing', amount: 1500, description: 'Rent payment' },
        { id: generateId(), date: new Date(y, m - 1, 8).toISOString().split('T')[0], type: 'expense', category: 'Food & Dining', amount: 340, description: 'Monthly groceries' },
        { id: generateId(), date: new Date(y, m - 1, 15).toISOString().split('T')[0], type: 'expense', category: 'Shopping', amount: 250, description: 'Winter jacket' },
        { id: generateId(), date: new Date(y, m - 1, 20).toISOString().split('T')[0], type: 'income', category: 'Freelance', amount: 1200, description: 'Logo design' },
        { id: generateId(), date: new Date(y, m - 2, 1).toISOString().split('T')[0], type: 'income', category: 'Salary', amount: 5200, description: 'Monthly salary' },
        { id: generateId(), date: new Date(y, m - 2, 3).toISOString().split('T')[0], type: 'expense', category: 'Housing', amount: 1500, description: 'Rent payment' },
        { id: generateId(), date: new Date(y, m - 2, 10).toISOString().split('T')[0], type: 'expense', category: 'Travel', amount: 800, description: 'Weekend getaway' },
        { id: generateId(), date: new Date(y, m - 2, 18).toISOString().split('T')[0], type: 'expense', category: 'Bills & Utilities', amount: 200, description: 'Phone & internet' },
        { id: generateId(), date: new Date(y, m - 3, 1).toISOString().split('T')[0], type: 'income', category: 'Salary', amount: 5000, description: 'Monthly salary' },
        { id: generateId(), date: new Date(y, m - 3, 5).toISOString().split('T')[0], type: 'expense', category: 'Housing', amount: 1500, description: 'Rent payment' },
        { id: generateId(), date: new Date(y, m - 3, 12).toISOString().split('T')[0], type: 'expense', category: 'Food & Dining', amount: 280, description: 'Groceries' },
        { id: generateId(), date: new Date(y, m - 4, 1).toISOString().split('T')[0], type: 'income', category: 'Salary', amount: 5000, description: 'Monthly salary' },
        { id: generateId(), date: new Date(y, m - 4, 4).toISOString().split('T')[0], type: 'expense', category: 'Housing', amount: 1500, description: 'Rent payment' },
        { id: generateId(), date: new Date(y, m - 4, 8).toISOString().split('T')[0], type: 'expense', category: 'Entertainment', amount: 150, description: 'Concert tickets' },
        { id: generateId(), date: new Date(y, m - 5, 1).toISOString().split('T')[0], type: 'income', category: 'Salary', amount: 5000, description: 'Monthly salary' },
        { id: generateId(), date: new Date(y, m - 5, 3).toISOString().split('T')[0], type: 'expense', category: 'Housing', amount: 1500, description: 'Rent payment' },
        { id: generateId(), date: new Date(y, m - 5, 15).toISOString().split('T')[0], type: 'expense', category: 'Health', amount: 300, description: 'Dental checkup' },
        { id: generateId(), date: new Date(y, m - 5, 20).toISOString().split('T')[0], type: 'income', category: 'Investments', amount: 450, description: 'Stock dividends' },
    ];
}

class Store {
    constructor() {
        this.transactions = this.load();
        this.listeners = [];
    }

    load() {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            if (data) {
                return JSON.parse(data);
            }
        } catch (e) {
            console.warn('Failed to load data from localStorage', e);
        }
        const sample = getSampleData();
        this.save(sample);
        return sample;
    }

    save(data) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data || this.transactions));
        } catch (e) {
            console.warn('Failed to save to localStorage', e);
        }
    }

    onChange(listener) {
        this.listeners.push(listener);
    }

    notify() {
        this.save();
        this.listeners.forEach(fn => fn(this.transactions));
    }

    getAll() {
        return [...this.transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    getById(id) {
        return this.transactions.find(t => t.id === id);
    }

    add(transaction) {
        const t = { ...transaction, id: generateId() };
        this.transactions.push(t);
        this.notify();
        return t;
    }

    update(id, updates) {
        const idx = this.transactions.findIndex(t => t.id === id);
        if (idx !== -1) {
            this.transactions[idx] = { ...this.transactions[idx], ...updates };
            this.notify();
            return this.transactions[idx];
        }
        return null;
    }

    delete(id) {
        this.transactions = this.transactions.filter(t => t.id !== id);
        this.notify();
    }

    getByMonth(year, month) {
        return this.transactions.filter(t => {
            const d = new Date(t.date);
            return d.getFullYear() === year && d.getMonth() === month;
        });
    }

    getByDateRange(startDate, endDate) {
        return this.transactions.filter(t => {
            return t.date >= startDate && t.date <= endDate;
        });
    }

    getTotalIncome(transactions = null) {
        const data = transactions || this.transactions;
        return data.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    }

    getTotalExpenses(transactions = null) {
        const data = transactions || this.transactions;
        return data.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    }

    getByCategory(type, transactions = null) {
        const data = transactions || this.transactions;
        const grouped = {};
        data.filter(t => t.type === type).forEach(t => {
            grouped[t.category] = (grouped[t.category] || 0) + t.amount;
        });
        return grouped;
    }

    getMonthlyTotals(months = 6) {
        const result = [];
        const now = new Date();
        for (let i = months - 1; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const monthData = this.getByMonth(d.getFullYear(), d.getMonth());
            result.push({
                label: d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
                month: d.getMonth(),
                year: d.getFullYear(),
                income: this.getTotalIncome(monthData),
                expenses: this.getTotalExpenses(monthData),
            });
        }
        return result;
    }

    exportCSV() {
        const sorted = this.getAll();
        const headers = ['Date', 'Type', 'Category', 'Amount', 'Description'];
        const rows = sorted.map(t => [t.date, t.type, t.category, t.amount.toFixed(2), `"${t.description}"`]);
        const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `finance_tracker_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    }

    static getIncomeCategories() {
        return INCOME_CATEGORIES;
    }

    static getExpenseCategories() {
        return EXPENSE_CATEGORIES;
    }
}

export const store = new Store();
export { INCOME_CATEGORIES, EXPENSE_CATEGORIES };
