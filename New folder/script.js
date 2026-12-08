/* ==========================================================================
           FINPULSE — VANILLA JAVASCRIPT APPLICATION ENGINE
           ========================================================================== */

        // 1. CONSTANTS & CONFIGURATION
        const CURRENCIES = {
            USD: { symbol: '$', code: 'USD', name: 'US Dollar' },
            EUR: { symbol: '€', code: 'EUR', name: 'Euro' },
            GBP: { symbol: '£', code: 'GBP', name: 'British Pound' },
            NPR: { symbol: '₨', code: 'NPR', name: 'Nepalese Rupee' },
            INR: { symbol: '₹', code: 'INR', name: 'Indian Rupee' }
        };

        const CATEGORIES = [
            { name: 'Food & Dining', type: 'expense', icon: 'fa-utensils', color: '#f97316', bg: 'rgba(249, 115, 22, 0.14)' },
            { name: 'Groceries', type: 'expense', icon: 'fa-basket-shopping', color: '#84cc16', bg: 'rgba(132, 204, 22, 0.14)' },
            { name: 'Transport', type: 'expense', icon: 'fa-car', color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.14)' },
            { name: 'Housing & Rent', type: 'expense', icon: 'fa-house', color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.14)' },
            { name: 'Utilities', type: 'expense', icon: 'fa-bolt', color: '#06b6d4', bg: 'rgba(6, 182, 212, 0.14)' },
            { name: 'Entertainment', type: 'expense', icon: 'fa-film', color: '#ec4899', bg: 'rgba(236, 72, 153, 0.14)' },
            { name: 'Shopping', type: 'expense', icon: 'fa-bag-shopping', color: '#eab308', bg: 'rgba(234, 179, 8, 0.14)' },
            { name: 'Healthcare', type: 'expense', icon: 'fa-heart-pulse', color: '#ef4444', bg: 'rgba(239, 68, 68, 0.14)' },
            { name: 'Salary/Freelance', type: 'income', icon: 'fa-briefcase', color: '#10b981', bg: 'rgba(16, 185, 129, 0.14)' },
            { name: 'Investments', type: 'income', icon: 'fa-chart-line', color: '#6366f1', bg: 'rgba(99, 102, 241, 0.14)' }
        ];

        const STORAGE_KEYS = {
            TRANSACTIONS: 'finpulse_v2_transactions',
            BUDGETS: 'finpulse_v2_budgets',
            CURRENCY: 'finpulse_v2_currency',
            THEME: 'finpulse_v2_theme',
            BOOTSTRAPPED: 'finpulse_v2_bootstrapped'
        };

        const DEFAULT_BUDGETS = {
            'Food & Dining': 350,
            'Groceries': 400,
            'Transport': 180,
            'Housing & Rent': 1400,
            'Utilities': 200,
            'Entertainment': 150,
            'Shopping': 250,
            'Healthcare': 150
        };

        // 2. APPLICATION STATE
        let state = {
            transactions: [],
            budgets: {},
            currency: 'USD',
            theme: 'light',
            activeMonth: new Date().toISOString().slice(0, 7),
            activeView: 'dashboard'
        };

        let doughnutChart = null;
        let trendChart = null;

        // 3. DEMO DATA GENERATOR
        function createDemoTransactions() {
            const now = new Date();
            const curY = now.getFullYear();
            const curM = String(now.getMonth() + 1).padStart(2, '0');

            const getPastYM = (offset) => {
                const d = new Date(curY, now.getMonth() - offset, 1);
                return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            };

            const m1 = getPastYM(1);
            const m2 = getPastYM(2);
            const m3 = getPastYM(3);

            return [
                // Current Month
                { id: 'tx_101', title: 'Monthly Engineering Salary', amount: 5200.00, type: 'income', category: 'Salary/Freelance', method: 'Bank Transfer', date: `${curY}-${curM}-01`, recurring: true, notes: 'Primary payroll deposit' },
                { id: 'tx_102', title: 'Apartment Lease & HOA', amount: 1350.00, type: 'expense', category: 'Housing & Rent', method: 'Bank Transfer', date: `${curY}-${curM}-02`, recurring: true, notes: 'Monthly apartment rent' },
                { id: 'tx_103', title: 'Organic Supermarket Run', amount: 164.50, type: 'expense', category: 'Groceries', method: 'Debit Card', date: `${curY}-${curM}-04`, recurring: false, notes: 'Weekly produce and pantry essentials' },
                { id: 'tx_104', title: 'Fiber Internet & Electric', amount: 142.00, type: 'expense', category: 'Utilities', method: 'Credit Card', date: `${curY}-${curM}-06`, recurring: true, notes: '1Gbps fiber + power bill' },
                { id: 'tx_105', title: 'Dividend Payout — Index ETF', amount: 420.00, type: 'income', category: 'Investments', method: 'Bank Transfer', date: `${curY}-${curM}-08`, recurring: false, notes: 'Quarterly S&P 500 dividend' },
                { id: 'tx_106', title: 'Artisan Bistro Dinner', amount: 88.40, type: 'expense', category: 'Food & Dining', method: 'Credit Card', date: `${curY}-${curM}-10`, recurring: false, notes: 'Friday dinner with friends' },
                { id: 'tx_107', title: 'City Transit & Ride Share', amount: 68.00, type: 'expense', category: 'Transport', method: 'Digital Wallet', date: `${curY}-${curM}-12`, recurring: false, notes: 'Metro pass + airport ride' },
                { id: 'tx_108', title: 'Noise-Canceling Headphones', amount: 199.00, type: 'expense', category: 'Shopping', method: 'Credit Card', date: `${curY}-${curM}-14`, recurring: false, notes: 'Work from home audio upgrade' },
                { id: 'tx_109', title: 'Streaming & Cloud Bundle', amount: 44.99, type: 'expense', category: 'Entertainment', method: 'Credit Card', date: `${curY}-${curM}-15`, recurring: true, notes: 'Music, movies & 2TB cloud storage' },
                { id: 'tx_110', title: 'Annual Dental Checkup', amount: 110.00, type: 'expense', category: 'Healthcare', method: 'Debit Card', date: `${curY}-${curM}-17`, recurring: false, notes: 'Routine cleaning & co-pay' },

                // Previous Month (m1)
                { id: 'tx_201', title: 'Monthly Engineering Salary', amount: 5200.00, type: 'income', category: 'Salary/Freelance', method: 'Bank Transfer', date: `${m1}-01`, recurring: true, notes: 'Primary payroll deposit' },
                { id: 'tx_202', title: 'Apartment Lease & HOA', amount: 1350.00, type: 'expense', category: 'Housing & Rent', method: 'Bank Transfer', date: `${m1}-02`, recurring: true, notes: 'Monthly apartment rent' },
                { id: 'tx_203', title: 'Monthly Groceries & Meal Prep', amount: 345.00, type: 'expense', category: 'Groceries', method: 'Debit Card', date: `${m1}-11`, recurring: false, notes: 'Supermarket purchases' },
                { id: 'tx_204', title: 'Weekend Coffee & Dining', amount: 215.00, type: 'expense', category: 'Food & Dining', method: 'Credit Card', date: `${m1}-19`, recurring: false, notes: 'Cafes & restaurants' },

                // 2 Months Ago (m2)
                { id: 'tx_301', title: 'Salary + Product Advisory', amount: 5850.00, type: 'income', category: 'Salary/Freelance', method: 'Bank Transfer', date: `${m2}-01`, recurring: false, notes: 'Salary + advisory retainer' },
                { id: 'tx_302', title: 'Rent & Home Utilities', amount: 1510.00, type: 'expense', category: 'Housing & Rent', method: 'Bank Transfer', date: `${m2}-03`, recurring: true, notes: 'Housing & electricity' },
                { id: 'tx_303', title: 'Running Shoes & Activewear', amount: 260.00, type: 'expense', category: 'Shopping', method: 'Credit Card', date: `${m2}-16`, recurring: false, notes: 'Marathon training gear' },

                // 3 Months Ago (m3)
                { id: 'tx_401', title: 'Monthly Engineering Salary', amount: 5200.00, type: 'income', category: 'Salary/Freelance', method: 'Bank Transfer', date: `${m3}-01`, recurring: true, notes: 'Primary payroll deposit' },
                { id: 'tx_402', title: 'Rent & Utilities Bundle', amount: 1490.00, type: 'expense', category: 'Housing & Rent', method: 'Bank Transfer', date: `${m3}-02`, recurring: true, notes: 'Fixed housing costs' },
                { id: 'tx_403', title: 'Train & Flight Tickets', amount: 410.00, type: 'expense', category: 'Transport', method: 'Credit Card', date: `${m3}-20`, recurring: false, notes: 'Regional conference travel' }
            ];
        }

        // 4. STORAGE & INITIALIZATION
        function loadState() {
            try {
                const isBootstrapped = localStorage.getItem(STORAGE_KEYS.BOOTSTRAPPED);
                if (!isBootstrapped) {
                    state.transactions = createDemoTransactions();
                    state.budgets = { ...DEFAULT_BUDGETS };
                    state.currency = 'USD';
                    state.theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                    saveState();
                    localStorage.setItem(STORAGE_KEYS.BOOTSTRAPPED, 'true');
                } else {
                    state.transactions = JSON.parse(localStorage.getItem(STORAGE_KEYS.TRANSACTIONS)) || [];
                    state.budgets = JSON.parse(localStorage.getItem(STORAGE_KEYS.BUDGETS)) || { ...DEFAULT_BUDGETS };
                    state.currency = localStorage.getItem(STORAGE_KEYS.CURRENCY) || 'USD';
                    state.theme = localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
                }
            } catch (err) {
                console.error('Storage load failed:', err);
                state.transactions = createDemoTransactions();
                state.budgets = { ...DEFAULT_BUDGETS };
            }
        }

        function saveState() {
            try {
                localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(state.transactions));
                localStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(state.budgets));
                localStorage.setItem(STORAGE_KEYS.CURRENCY, state.currency);
                localStorage.setItem(STORAGE_KEYS.THEME, state.theme);
            } catch (err) {
                showToast('Unable to persist data to localStorage.', 'error');
            }
        }

        document.addEventListener('DOMContentLoaded', () => {
            loadState();
            applyTheme(state.theme);
            initControls();
            bindEvents();
            renderAll();
        });

        // 5. CONTROLS & EVENT BINDING
        function initControls() {
            // Set month & currency selectors
            document.getElementById('globalMonthInput').value = state.activeMonth;
            document.getElementById('currencySelect').value = state.currency;
            document.getElementById('modalCurrencySymbol').textContent = CURRENCIES[state.currency].symbol;

            // Populate category selects
            const txCatSelect = document.getElementById('txCategory');
            const filterCatSelect = document.getElementById('filterCategory');

            const catOptions = CATEGORIES.map(c => `<option value="${c.name}">${c.name}</option>`).join('');
            txCatSelect.innerHTML = catOptions;
            filterCatSelect.innerHTML = `<option value="all">All Categories</option>` + catOptions;
        }

        function bindEvents() {
            // View Navigation (Sidebar + Mobile Bottom Nav)
            document.querySelectorAll('[data-view]').forEach(btn => {
                btn.addEventListener('click', () => switchView(btn.dataset.view));
            });

            // Theme Toggle
            document.getElementById('themeToggleBtn').addEventListener('click', () => {
                state.theme = state.theme === 'dark' ? 'light' : 'dark';
                applyTheme(state.theme);
                saveState();
                renderCharts();
            });

            // Currency Selector
            document.getElementById('currencySelect').addEventListener('change', (e) => {
                state.currency = e.target.value;
                document.getElementById('modalCurrencySymbol').textContent = CURRENCIES[state.currency].symbol;
                saveState();
                renderAll();
                showToast(`Currency switched to ${CURRENCIES[state.currency].name} (${CURRENCIES[state.currency].symbol})`);
            });

            // Active Month Selector
            document.getElementById('globalMonthInput').addEventListener('change', (e) => {
                if (!e.target.value) return;
                state.activeMonth = e.target.value;
                renderAll();
            });

            // Modal Open / Close
            document.getElementById('openAddModalBtn').addEventListener('click', () => openTxModal());
            document.getElementById('closeTxModalBtn').addEventListener('click', closeTxModal);
            document.getElementById('cancelTxModalBtn').addEventListener('click', closeTxModal);
            document.getElementById('txModal').addEventListener('click', (e) => {
                if (e.target.id === 'txModal') closeTxModal();
            });

            // Auto-switch default category on Type radio change
            document.querySelectorAll('input[name="txType"]').forEach(radio => {
                radio.addEventListener('change', (e) => {
                    const catSelect = document.getElementById('txCategory');
                    catSelect.value = e.target.value === 'income' ? 'Salary/Freelance' : 'Food & Dining';
                });
            });

            // Transaction Form Submit (Add & Edit)
            document.getElementById('txForm').addEventListener('submit', handleTxFormSubmit);

            // Transaction Filters & Sorting
            ['filterSearch', 'filterType', 'filterCategory', 'filterMonth', 'sortOrder'].forEach(id => {
                document.getElementById(id).addEventListener('input', renderFullTransactionsTable);
            });

            document.getElementById('clearFiltersBtn').addEventListener('click', () => {
                document.getElementById('filterSearch').value = '';
                document.getElementById('filterType').value = 'all';
                document.getElementById('filterCategory').value = 'all';
                document.getElementById('filterMonth').value = '';
                document.getElementById('sortOrder').value = 'date-desc';
                renderFullTransactionsTable();
            });

            // Export CSV Buttons
            document.getElementById('exportCsvSidebarBtn').addEventListener('click', exportTransactionsCSV);
            document.getElementById('exportCsvTopBtn').addEventListener('click', exportTransactionsCSV);

            // Reset Demo Data Buttons
            const triggerReset = () => {
                openConfirmModal(
                    'Reset Demo Data?',
                    'This will replace your current transactions and budgets with the pre-populated demo dataset.',
                    () => {
                        state.transactions = createDemoTransactions();
                        state.budgets = { ...DEFAULT_BUDGETS };
                        saveState();
                        renderAll();
                        showToast('Demo dataset restored successfully.', 'success');
                    }
                );
            };
            document.getElementById('resetDemoSidebarBtn').addEventListener('click', triggerReset);
            document.getElementById('resetDemoTopBtn').addEventListener('click', triggerReset);
        }

        function applyTheme(theme) {
            document.documentElement.setAttribute('data-theme', theme);
            const icon = document.getElementById('themeIcon');
            icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
        }

        function switchView(viewName) {
            state.activeView = viewName;

            // Update active buttons in sidebar & mobile nav
            document.querySelectorAll('[data-view]').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.view === viewName);
            });

            // Show target view section
            document.querySelectorAll('.view-section').forEach(sec => {
                sec.classList.toggle('hidden', sec.id !== `view-${viewName}`);
            });

            // Update header title
            const titles = {
                dashboard: 'Financial Overview',
                transactions: 'Transaction History',
                budgets: 'Category Budget Planner'
            };
            document.getElementById('headerPageTitle').textContent = titles[viewName] || 'FinPulse';

            if (viewName === 'dashboard') {
                renderCharts();
            }
        }

        // 6. TRANSACTION CRUD & MODAL HANDLERS
        function openTxModal(editId = null) {
            const modal = document.getElementById('txModal');
            const titleEl = document.getElementById('txModalTitle');
            const saveBtn = document.getElementById('saveTxBtn');

            if (editId) {
                const tx = state.transactions.find(t => t.id === editId);
                if (!tx) return;
                titleEl.innerHTML = `<i class="fa-solid fa-pen-to-square" style="color: var(--brand-primary);"></i> Edit Transaction`;
                saveBtn.textContent = 'Update Transaction';

                document.getElementById('txId').value = tx.id;
                document.querySelector(`input[name="txType"][value="${tx.type}"]`).checked = true;
                document.getElementById('txTitle').value = tx.title;
                document.getElementById('txAmount').value = tx.amount;
                document.getElementById('txDate').value = tx.date;
                document.getElementById('txCategory').value = tx.category;
                document.getElementById('txMethod').value = tx.method;
                document.getElementById('txNotes').value = tx.notes || '';
                document.getElementById('txRecurring').checked = !!tx.recurring;
            } else {
                titleEl.innerHTML = `<i class="fa-solid fa-circle-plus" style="color: var(--brand-primary);"></i> Add Transaction`;
                saveBtn.textContent = 'Save Transaction';

                document.getElementById('txForm').reset();
                document.getElementById('txId').value = '';
                document.querySelector('input[name="txType"][value="expense"]').checked = true;
                document.getElementById('txCategory').value = 'Food & Dining';
                document.getElementById('txDate').value = new Date().toISOString().split('T')[0];
            }

            modal.classList.add('open');
        }

        function closeTxModal() {
            document.getElementById('txModal').classList.remove('open');
        }

        function handleTxFormSubmit(e) {
            e.preventDefault();
            const id = document.getElementById('txId').value;
            const type = document.querySelector('input[name="txType"]:checked').value;
            const title = document.getElementById('txTitle').value.trim();
            const amount = parseFloat(document.getElementById('txAmount').value);
            const date = document.getElementById('txDate').value;
            const category = document.getElementById('txCategory').value;
            const method = document.getElementById('txMethod').value;
            const notes = document.getElementById('txNotes').value.trim();
            const recurring = document.getElementById('txRecurring').checked;

            if (!title || isNaN(amount) || amount <= 0 || !date) {
                showToast('Please complete all required fields with valid values.', 'error');
                return;
            }

            if (id) {
                const idx = state.transactions.findIndex(t => t.id === id);
                if (idx !== -1) {
                    state.transactions[idx] = { id, title, amount, type, category, method, date, recurring, notes };
                    showToast('Transaction updated.', 'success');
                }
            } else {
                const newTx = {
                    id: 'tx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
                    title,
                    amount,
                    type,
                    category,
                    method,
                    date,
                    recurring,
                    notes
                };
                state.transactions.unshift(newTx);
                // Sync active month to the new transaction's month so KPIs reflect it immediately
                state.activeMonth = date.slice(0, 7);
                document.getElementById('globalMonthInput').value = state.activeMonth;
                showToast(`${type === 'income' ? 'Income' : 'Expense'} added (${formatMoney(amount)}).`, 'success');
            }

            saveState();
            closeTxModal();
            renderAll();
        }

        function deleteTransaction(id) {
            openConfirmModal(
                'Delete Transaction?',
                'Are you sure you want to permanently remove this transaction?',
                () => {
                    state.transactions = state.transactions.filter(t => t.id !== id);
                    saveState();
                    renderAll();
                    showToast('Transaction deleted.');
                }
            );
        }

        // 7. RENDERING PIPELINE
        function renderAll() {
            document.getElementById('sidebarTxCount').textContent = state.transactions.length;
            renderKPIs();
            renderSmartInsights();
            renderCharts();
            renderRecentTransactionsTable();
            renderFullTransactionsTable();
            renderBudgetPlanner();
        }

        // KPI Summary Cards & Dynamic Budget Progress Bar
        function renderKPIs() {
            const allIncome = state.transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
            const allExpense = state.transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
            const netBalance = allIncome - allExpense;

            const netEl = document.getElementById('kpiNetBalance');
            netEl.textContent = formatMoney(netBalance);
            netEl.className = `kpi-value ${netBalance < 0 ? 'negative' : ''}`;

            const monthTxs = state.transactions.filter(t => t.date.startsWith(state.activeMonth));
            const incTxs = monthTxs.filter(t => t.type === 'income');
            const expTxs = monthTxs.filter(t => t.type === 'expense');

            const monthIncome = incTxs.reduce((s, t) => s + t.amount, 0);
            const monthExpense = expTxs.reduce((s, t) => s + t.amount, 0);

            document.getElementById('kpiMonthlyIncome').textContent = formatMoney(monthIncome);
            document.getElementById('kpiIncomeCount').textContent = `${incTxs.length} income ${incTxs.length === 1 ? 'entry' : 'entries'}`;

            document.getElementById('kpiMonthlyExpense').textContent = formatMoney(monthExpense);
            document.getElementById('kpiExpenseCount').textContent = `${expTxs.length} expense ${expTxs.length === 1 ? 'entry' : 'entries'}`;

            // Monthly Budget Progress & Warning Alerts (80% Amber, >100% Red)
            const totalBudget = Object.values(state.budgets).reduce((s, v) => s + (Number(v) || 0), 0);
            const remaining = totalBudget - monthExpense;
            const rawPct = totalBudget > 0 ? (monthExpense / totalBudget) * 100 : (monthExpense > 0 ? 100 : 0);
            const clampedPct = Math.min(rawPct, 100);

            const budgetCard = document.getElementById('kpiBudgetCard');
            const budgetBadge = document.getElementById('kpiBudgetBadge');
            const budgetRemEl = document.getElementById('kpiBudgetRemaining');
            const budgetBar = document.getElementById('kpiBudgetBar');

            budgetRemEl.textContent = remaining >= 0 ? formatMoney(remaining) : `-${formatMoney(Math.abs(remaining))}`;
            budgetBar.style.width = `${clampedPct}%`;
            document.getElementById('kpiBudgetFraction').textContent = `${formatMoney(monthExpense, 0)} of ${formatMoney(totalBudget, 0)}`;
            document.getElementById('kpiBudgetPct').textContent = `${Math.round(rawPct)}%`;

            // Reset classes
            budgetCard.classList.remove('alert-warning', 'alert-danger');
            budgetBar.classList.remove('warn', 'over');
            budgetRemEl.classList.remove('negative');

            if (rawPct > 100) {
                budgetCard.classList.add('alert-danger');
                budgetBar.classList.add('over');
                budgetRemEl.classList.add('negative');
                budgetBadge.className = 'status-pill over';
                budgetBadge.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> Over Budget`;
            } else if (rawPct >= 80) {
                budgetCard.classList.add('alert-warning');
                budgetBar.classList.add('warn');
                budgetBadge.className = 'status-pill warn';
                budgetBadge.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> Near Limit`;
            } else {
                budgetBadge.className = 'status-pill ok';
                budgetBadge.innerHTML = `<i class="fa-solid fa-circle-check"></i> On Track`;
            }
        }

        // Smart Insights Engine
        function renderSmartInsights() {
            const monthTxs = state.transactions.filter(t => t.date.startsWith(state.activeMonth));
            const income = monthTxs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
            const expenses = monthTxs.filter(t => t.type === 'expense');
            const totalExpense = expenses.reduce((s, t) => s + t.amount, 0);
            const totalBudget = Object.values(state.budgets).reduce((s, v) => s + (Number(v) || 0), 0);

            document.getElementById('insightsPeriodLabel').textContent = `Period: ${formatMonthYear(state.activeMonth)}`;

            // 1. Top Spending Category %
            const catTotals = {};
            expenses.forEach(e => { catTotals[e.category] = (catTotals[e.category] || 0) + e.amount; });
            const topEntry = Object.entries(catTotals).sort((a, b) => b[1] - a[1])[0];
            const topCatShare = topEntry && totalExpense > 0 ? Math.round((topEntry[1] / totalExpense) * 100) : 0;

            // 2. Monthly Savings Rate %
            const savingsRate = income > 0 ? Math.round(((income - totalExpense) / income) * 100) : 0;

            // 3. Budget Health Status
            const budgetUsedPct = totalBudget > 0 ? Math.round((totalExpense / totalBudget) * 100) : 0;
            let healthLabel = 'Healthy';
            let healthDesc = `You've utilized ${budgetUsedPct}% of your monthly cap.`;
            if (budgetUsedPct > 100) {
                healthLabel = 'Exceeded';
                healthDesc = `Spending is ${budgetUsedPct - 100}% over your monthly budget target.`;
            } else if (budgetUsedPct >= 80) {
                healthLabel = 'Caution';
                healthDesc = `Approaching ceiling at ${budgetUsedPct}% of monthly budget.`;
            }

            // 4. Recurring Expense Total
            const recurringExpenses = expenses.filter(e => e.recurring);
            const recurringSum = recurringExpenses.reduce((s, e) => s + e.amount, 0);

            const cards = [
                {
                    icon: 'fa-fire',
                    label: 'Top Spending Category',
                    metric: topEntry ? `${topEntry[0]} (${topCatShare}%)` : 'No Spend',
                    desc: topEntry ? `${formatMoney(topEntry[1])} spent in your highest category.` : 'Log an expense to detect spending patterns.'
                },
                {
                    icon: 'fa-piggy-bank',
                    label: 'Monthly Savings Rate',
                    metric: `${savingsRate}%`,
                    desc: income > 0
                        ? (savingsRate >= 20 ? 'Great job! Exceeding the 20% savings benchmark.' : 'Aim for 20%+ savings by trimming discretionary spend.')
                        : 'Add monthly income to calculate your savings rate.'
                },
                {
                    icon: 'fa-shield-heart',
                    label: 'Budget Health Status',
                    metric: healthLabel,
                    desc: healthDesc
                },
                {
                    icon: 'fa-arrows-rotate',
                    label: 'Recurring Expenses',
                    metric: formatMoney(recurringSum),
                    desc: `${recurringExpenses.length} fixed monthly ${recurringExpenses.length === 1 ? 'bill' : 'bills'} active this period.`
                }
            ];

            document.getElementById('insightsGrid').innerHTML = cards.map(c => `
                <div class="insight-card">
                    <div class="insight-card-head">
                        <i class="fa-solid ${c.icon}"></i>
                        <span>${c.label}</span>
                    </div>
                    <div class="insight-card-metric">${c.metric}</div>
                    <div class="insight-card-desc">${c.desc}</div>
                </div>
            `).join('');
        }

        // Interactive Charts (Chart.js)
        function renderCharts() {
            const isDark = state.theme === 'dark';
            const labelColor = isDark ? '#cbd5e1' : '#475569';
            const gridColor = isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(15, 23, 42, 0.06)';

            // 1. Doughnut Chart: Expense Breakdown by Category
            const monthExpenses = state.transactions.filter(t => t.type === 'expense' && t.date.startsWith(state.activeMonth));
            const catMap = {};
            monthExpenses.forEach(t => { catMap[t.category] = (catMap[t.category] || 0) + t.amount; });

            const labels = Object.keys(catMap);
            const values = Object.values(catMap);
            const colors = labels.map(name => getCategoryMeta(name).color);

            const doughnutCanvas = document.getElementById('categoryDoughnutChart');
            const emptyState = document.getElementById('doughnutEmptyState');

            if (doughnutChart) doughnutChart.destroy();

            if (labels.length === 0) {
                doughnutCanvas.classList.add('hidden');
                emptyState.classList.remove('hidden');
            } else {
                doughnutCanvas.classList.remove('hidden');
                emptyState.classList.add('hidden');

                doughnutChart = new Chart(doughnutCanvas, {
                    type: 'doughnut',
                    data: {
                        labels,
                        datasets: [{
                            data: values,
                            backgroundColor: colors,
                            borderWidth: 2,
                            borderColor: isDark ? '#111827' : '#ffffff',
                            hoverOffset: 6
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        cutout: '66%',
                        plugins: {
                            legend: {
                                position: 'bottom',
                                labels: {
                                    color: labelColor,
                                    usePointStyle: true,
                                    pointStyle: 'circle',
                                    padding: 12,
                                    font: { family: 'Inter', size: 11, weight: '600' }
                                }
                            },
                            tooltip: {
                                callbacks: {
                                    label: (ctx) => ` ${ctx.label}: ${formatMoney(ctx.raw)}`
                                }
                            }
                        }
                    }
                });
            }

            // 2. Bar/Line Combo Chart: 6-Month Income vs Expenses Trend
            const [baseY, baseM] = state.activeMonth.split('-').map(Number);
            const months = [];
            for (let i = 5; i >= 0; i--) {
                const d = new Date(baseY, baseM - 1 - i, 1);
                months.push({
                    ym: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
                    label: d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
                });
            }

            const incomeData = months.map(m =>
                state.transactions.filter(t => t.type === 'income' && t.date.startsWith(m.ym)).reduce((s, t) => s + t.amount, 0)
            );
            const expenseData = months.map(m =>
                state.transactions.filter(t => t.type === 'expense' && t.date.startsWith(m.ym)).reduce((s, t) => s + t.amount, 0)
            );
            const netTrendData = months.map((_, idx) => incomeData[idx] - expenseData[idx]);

            const trendCanvas = document.getElementById('trendBarChart');
            if (trendChart) trendChart.destroy();

            trendChart = new Chart(trendCanvas, {
                type: 'bar',
                data: {
                    labels: months.map(m => m.label),
                    datasets: [
                        {
                            type: 'line',
                            label: 'Net Cashflow',
                            data: netTrendData,
                            borderColor: '#6366f1',
                            backgroundColor: '#6366f1',
                            borderWidth: 2.5,
                            tension: 0.35,
                            pointRadius: 3.5,
                            order: 0
                        },
                        {
                            type: 'bar',
                            label: 'Income',
                            data: incomeData,
                            backgroundColor: '#10b981',
                            borderRadius: 6,
                            barPercentage: 0.65,
                            order: 1
                        },
                        {
                            type: 'bar',
                            label: 'Expenses',
                            data: expenseData,
                            backgroundColor: '#ef4444',
                            borderRadius: 6,
                            barPercentage: 0.65,
                            order: 2
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        x: {
                            grid: { display: false },
                            ticks: { color: labelColor, font: { family: 'Inter', size: 11, weight: '600' } }
                        },
                        y: {
                            grid: { color: gridColor },
                            ticks: {
                                color: labelColor,
                                font: { family: 'Inter', size: 11 },
                                callback: (v) => CURRENCIES[state.currency].symbol + v
                            }
                        }
                    },
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                color: labelColor,
                                usePointStyle: true,
                                pointStyle: 'circle',
                                padding: 12,
                                font: { family: 'Inter', size: 11, weight: '600' }
                            }
                        },
                        tooltip: {
                            callbacks: {
                                label: (ctx) => ` ${ctx.dataset.label}: ${formatMoney(ctx.raw)}`
                            }
                        }
                    }
                }
            });
        }

        // Recent Transactions Table (Dashboard)
        function renderRecentTransactionsTable() {
            const tbody = document.getElementById('recentTxTableBody');
            const recent = [...state.transactions]
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .slice(0, 5);

            if (recent.length === 0) {
                tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; padding: 2rem; color: var(--text-muted);">No transactions recorded yet. Click "Add Transaction" to begin.</td></tr>`;
                return;
            }

            tbody.innerHTML = recent.map(tx => buildTransactionRowHTML(tx, false)).join('');
        }

        // Full Transactions Table (Searchable, Filterable, Sortable)
        function renderFullTransactionsTable() {
            const search = document.getElementById('filterSearch').value.trim().toLowerCase();
            const typeFilter = document.getElementById('filterType').value;
            const catFilter = document.getElementById('filterCategory').value;
            const monthFilter = document.getElementById('filterMonth').value;
            const sortOrder = document.getElementById('sortOrder').value;

            let list = state.transactions.filter(tx => {
                if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
                if (catFilter !== 'all' && tx.category !== catFilter) return false;
                if (monthFilter && !tx.date.startsWith(monthFilter)) return false;
                if (search) {
                    const haystack = `${tx.title} ${tx.category} ${tx.method} ${tx.notes || ''}`.toLowerCase();
                    if (!haystack.includes(search)) return false;
                }
                return true;
            });

            list.sort((a, b) => {
                if (sortOrder === 'date-desc') return new Date(b.date) - new Date(a.date);
                if (sortOrder === 'date-asc') return new Date(a.date) - new Date(b.date);
                if (sortOrder === 'amount-desc') return b.amount - a.amount;
                if (sortOrder === 'amount-asc') return a.amount - b.amount;
                return 0;
            });

            const tbody = document.getElementById('fullTxTableBody');
            const emptyState = document.getElementById('txEmptyState');

            if (list.length === 0) {
                tbody.innerHTML = '';
                emptyState.classList.remove('hidden');
            } else {
                emptyState.classList.add('hidden');
                tbody.innerHTML = list.map(tx => buildTransactionRowHTML(tx, true)).join('');
            }
        }

        function buildTransactionRowHTML(tx, includeActions) {
            const cat = getCategoryMeta(tx.category);
            const isInc = tx.type === 'income';
            return `
                <tr>
                    <td>
                        <div class="tx-title-cell">
                            <div class="cat-avatar" style="background: ${cat.bg}; color: ${cat.color};">
                                <i class="fa-solid ${cat.icon}"></i>
                            </div>
                            <div>
                                <div class="tx-name">
                                    <span>${escapeHtml(tx.title)}</span>
                                    ${tx.recurring ? '<span class="tag-recurring"><i class="fa-solid fa-arrows-rotate"></i> Recurring</span>' : ''}
                                </div>
                                ${tx.notes ? `<div class="tx-note">${escapeHtml(tx.notes)}</div>` : ''}
                            </div>
                        </div>
                    </td>
                    <td>
                        <span class="cat-badge" style="background: ${cat.bg}; color: ${cat.color};">
                            ${tx.category}
                        </span>
                    </td>
                    <td style="color: var(--text-secondary); white-space: nowrap;">${escapeHtml(tx.method)}</td>
                    <td style="color: var(--text-secondary); white-space: nowrap;">${formatDisplayDate(tx.date)}</td>
                    <td class="amount-cell ${isInc ? 'income' : 'expense'}">
                        ${isInc ? '+' : '-'}${formatMoney(tx.amount)}
                    </td>
                    ${includeActions ? `
                        <td>
                            <div class="row-actions">
                                <button class="action-btn" onclick="openTxModal('${tx.id}')" title="Edit Transaction" aria-label="Edit">
                                    <i class="fa-solid fa-pen"></i>
                                </button>
                                <button class="action-btn delete" onclick="deleteTransaction('${tx.id}')" title="Delete Transaction" aria-label="Delete">
                                    <i class="fa-solid fa-trash"></i>
                                </button>
                            </div>
                        </td>
                    ` : ''}
                </tr>
            `;
        }

        // Category Budget Planner
        function renderBudgetPlanner() {
            const expenseCategories = CATEGORIES.filter(c => c.type === 'expense');
            const monthExpenses = state.transactions.filter(t => t.type === 'expense' && t.date.startsWith(state.activeMonth));

            document.getElementById('plannerActiveMonthText').textContent = formatMonthYear(state.activeMonth);
            const totalCap = expenseCategories.reduce((s, c) => s + (Number(state.budgets[c.name]) || 0), 0);
            document.getElementById('totalBudgetCapDisplay').textContent = formatMoney(totalCap);

            const grid = document.getElementById('budgetPlannerGrid');
            grid.innerHTML = expenseCategories.map(cat => {
                const limit = Number(state.budgets[cat.name]) || 0;
                const spent = monthExpenses.filter(t => t.category === cat.name).reduce((s, t) => s + t.amount, 0);
                const rawPct = limit > 0 ? (spent / limit) * 100 : (spent > 0 ? 100 : 0);
                const barPct = Math.min(rawPct, 100);

                let statusClass = 'ok';
                let statusText = `${Math.round(rawPct)}% used`;
                let barClass = '';

                if (rawPct > 100 && limit > 0) {
                    statusClass = 'over';
                    statusText = `Over by ${formatMoney(spent - limit)}`;
                    barClass = 'over';
                } else if (rawPct >= 80 && limit > 0) {
                    statusClass = 'warn';
                    statusText = `${Math.round(rawPct)}% (Near Limit)`;
                    barClass = 'warn';
                }

                return `
                    <div class="budget-item">
                        <div class="budget-item-top">
                            <div class="budget-cat-info">
                                <div class="cat-avatar" style="background: ${cat.bg}; color: ${cat.color};">
                                    <i class="fa-solid ${cat.icon}"></i>
                                </div>
                                <div>
                                    <div style="font-weight: 700; font-size: 0.9rem;">${cat.name}</div>
                                    <div style="font-size: 0.75rem; color: var(--text-muted);">${formatMoney(spent)} spent</div>
                                </div>
                            </div>
                            <span class="status-pill ${statusClass}">${statusText}</span>
                        </div>

                        <div class="progress-track" style="margin: 0.2rem 0;">
                            <div class="progress-fill ${barClass}" style="width: ${barPct}%;"></div>
                        </div>

                        <div class="budget-input-wrap">
                            <label for="budget_${cat.name.replace(/\W+/g, '_')}">Monthly Limit (${CURRENCIES[state.currency].symbol})</label>
                            <input
                                type="number"
                                id="budget_${cat.name.replace(/\W+/g, '_')}"
                                class="budget-input"
                                min="0"
                                step="10"
                                value="${limit}"
                                onchange="updateCategoryBudget('${cat.name}', this.value)"
                            >
                        </div>
                    </div>
                `;
            }).join('');
        }

        function updateCategoryBudget(categoryName, val) {
            const amount = Math.max(0, parseFloat(val) || 0);
            state.budgets[categoryName] = amount;
            saveState();
            renderAll();
            showToast(`Budget for ${categoryName} updated to ${formatMoney(amount)}.`, 'success');
        }

        // 8. CSV EXPORT
        function exportTransactionsCSV() {
            if (state.transactions.length === 0) {
                showToast('No transactions available to export.', 'error');
                return;
            }

            const headers = ['ID', 'Title', 'Type', 'Category', 'Amount', 'Currency', 'Payment Method', 'Date', 'Recurring', 'Notes'];
            const rows = state.transactions.map(t => [
                t.id,
                `"${t.title.replace(/"/g, '""')}"`,
                t.type,
                `"${t.category}"`,
                t.amount.toFixed(2),
                state.currency,
                `"${t.method}"`,
                t.date,
                t.recurring ? 'Yes' : 'No',
                `"${(t.notes || '').replace(/"/g, '""')}"`
            ]);

            const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);

            const a = document.createElement('a');
            a.href = url;
            a.download = `finpulse_export_${new Date().toISOString().slice(0, 10)}.csv`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            showToast('Transactions exported to CSV.', 'success');
        }

        // 9. HELPERS, TOASTS & CUSTOM CONFIRM MODAL
        function getCategoryMeta(name) {
            return CATEGORIES.find(c => c.name === name) || CATEGORIES[0];
        }

        function formatMoney(value, decimals = 2) {
            const sym = CURRENCIES[state.currency]?.symbol || '$';
            const num = Number(value) || 0;
            return `${sym}${num.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
        }

        function formatDisplayDate(dateStr) {
            if (!dateStr) return '';
            const [y, m, d] = dateStr.split('-').map(Number);
            return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        }

        function formatMonthYear(ym) {
            const [y, m] = ym.split('-').map(Number);
            return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        }

        function escapeHtml(str) {
            const div = document.createElement('div');
            div.textContent = str;
            return div.innerHTML;
        }

        function showToast(message, type = 'default') {
            const container = document.getElementById('toastContainer');
            const toast = document.createElement('div');
            toast.className = `toast ${type}`;
            const icon = type === 'success' ? 'fa-circle-check' : (type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-info');
            toast.innerHTML = `<i class="fa-solid ${icon}"></i><span>${escapeHtml(message)}</span>`;
            container.appendChild(toast);

            setTimeout(() => {
                toast.style.opacity = '0';
                toast.style.transform = 'translateY(8px)';
                toast.style.transition = 'all 0.25s ease';
                setTimeout(() => toast.remove(), 250);
            }, 3000);
        }

        function openConfirmModal(title, text, onConfirm) {
            const modal = document.getElementById('confirmModal');
            document.getElementById('confirmModalTitle').innerHTML = `<i class="fa-solid fa-triangle-exclamation" style="color: var(--warning);"></i> ${escapeHtml(title)}`;
            document.getElementById('confirmModalText').textContent = text;

            const cancelBtn = document.getElementById('confirmCancelBtn');
            const okBtn = document.getElementById('confirmOkBtn');

            const close = () => {
                modal.classList.remove('open');
                cancelBtn.onclick = null;
                okBtn.onclick = null;
            };

            cancelBtn.onclick = close;
            okBtn.onclick = () => {
                close();
                onConfirm();
            };

            modal.classList.add('open');
        }
