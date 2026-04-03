import React, { useMemo, useState } from "react";
import Cards from "../components/Cards";
import Charts from "../components/Charts";
import RoleSwitch from "../components/RoleSwitch";
import Table from "../components/Table";
import { useAppStore } from "../store/store";
import {
  filterAndSortTransactions,
  formatCurrency,
  getCategoryBreakdown,
  getInsights,
  getMonthlyTrend,
  getSummary,
  getUniqueCategories,
} from "../utils/helpers";

const emptyForm = {
  date: new Date().toISOString().slice(0, 10),
  amount: "",
  category: "Food",
  type: "expense",
  description: "",
};

export default function Dashboard() {
  const {
    transactions,
    role,
    search,
    typeFilter,
    categoryFilter,
    sortBy,
    darkMode,
    setRole,
    setSearch,
    setTypeFilter,
    setCategoryFilter,
    setSortBy,
    toggleDarkMode,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    resetFilters,
  } = useAppStore();

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const categories = useMemo(() => getUniqueCategories(transactions), [transactions]);
  const summary = useMemo(() => getSummary(transactions), [transactions]);
  const trendData = useMemo(() => getMonthlyTrend(transactions), [transactions]);
  const categoryData = useMemo(() => getCategoryBreakdown(transactions), [transactions]);
  const insights = useMemo(() => getInsights(transactions), [transactions]);

  const filteredTransactions = useMemo(
    () =>
      filterAndSortTransactions(transactions, {
        search,
        typeFilter,
        categoryFilter,
        sortBy,
      }),
    [transactions, search, typeFilter, categoryFilter, sortBy]
  );

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  function handleSubmit(e) {
    e.preventDefault();

    const payload = {
      id: editingId || `tx-${Date.now()}`,
      date: form.date,
      amount: Number(form.amount),
      category: form.category.trim() || "Other",
      type: form.type,
      description: form.description.trim(),
    };

    if (!payload.date || !payload.amount || payload.amount <= 0) return;

    if (editingId) {
      updateTransaction(payload);
    } else {
      addTransaction(payload);
    }

    resetForm();
  }

  function handleEdit(tx) {
    setEditingId(tx.id);
    setForm({
      date: tx.date,
      amount: String(tx.amount),
      category: tx.category,
      type: tx.type,
      description: tx.description || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleDelete(id) {
    const ok = window.confirm("Delete this transaction?");
    if (ok) deleteTransaction(id);
  }

  const formCategories = categories.length ? categories : ["Food", "Bills", "Travel", "Shopping"];

  return (
    <div className="page-shell">
      <header className="dashboard-header">
        <div>
          <div className="eyebrow">Finance Dashboard UI</div>
          <h1>Overview</h1>
          <p className="muted">
            View balances, track transactions, understand spending, and switch roles to
            simulate access.
          </p>
        </div>

        <div className="header-actions">
          <RoleSwitch role={role} onChange={setRole} />

          <button className="btn btn-secondary" onClick={toggleDarkMode}>
            {darkMode ? "Light mode" : "Dark mode"}
          </button>
        </div>
      </header>

      <section className="summary-grid">
        <Cards title="Total Balance" value={summary.balance} subtitle="Income minus expenses" tone="primary" />
        <Cards title="Income" value={summary.income} subtitle="Total money received" tone="success" />
        <Cards title="Expenses" value={summary.expenses} subtitle="Total money spent" tone="danger" />
        <Cards title="Transactions" value={summary.transactionCount} subtitle="Total entries" tone="neutral" />
      </section>

      <Charts trendData={trendData} categoryData={categoryData} />

      <section className="panel">
        <div className="panel__header">
          <div>
            <h3>Transactions</h3>
            <p>Search, filter, and sort your data</p>
          </div>

          <button className="btn btn-secondary" onClick={resetFilters}>
            Reset filters
          </button>
        </div>

        <div className="controls">
          <div className="control-block grow">
            <label className="control-label" htmlFor="search">
              Search
            </label>
            <input
              id="search"
              className="control-input"
              type="text"
              placeholder="Search by category, amount, date, or description"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="control-block">
            <label className="control-label" htmlFor="type">
              Type
            </label>
            <select
              id="type"
              className="control-input"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">All</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>

          <div className="control-block">
            <label className="control-label" htmlFor="category">
              Category
            </label>
            <select
              id="category"
              className="control-input"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">All categories</option>
              {formCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="control-block">
            <label className="control-label" htmlFor="sort">
              Sort by
            </label>
            <select
              id="sort"
              className="control-input"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="amount-high">Amount: High to Low</option>
              <option value="amount-low">Amount: Low to High</option>
            </select>
          </div>
        </div>

        <Table
          transactions={filteredTransactions}
          role={role}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </section>

      <section className="panel">
        <div className="panel__header">
          <div>
            <h3>Insights</h3>
            <p>Simple observations from the current data</p>
          </div>
        </div>

        <div className="insight-grid">
          {insights.map((item) => (
            <div key={item.title} className="insight-card">
              <div className="insight-card__title">{item.title}</div>
              <div className="insight-card__value">{item.value}</div>
              <div className="insight-card__note">{item.note}</div>
            </div>
          ))}
        </div>
      </section>

      {role === "admin" ? (
        <section className="panel">
          <div className="panel__header">
            <div>
              <h3>{editingId ? "Edit Transaction" : "Add Transaction"}</h3>
              <p>Admin-only action area</p>
            </div>
          </div>

          <form className="transaction-form" onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="control-block">
                <label className="control-label" htmlFor="date">
                  Date
                </label>
                <input
                  id="date"
                  name="date"
                  className="control-input"
                  type="date"
                  value={form.date}
                  onChange={handleChange}
                />
              </div>

              <div className="control-block">
                <label className="control-label" htmlFor="amount">
                  Amount
                </label>
                <input
                  id="amount"
                  name="amount"
                  className="control-input"
                  type="number"
                  min="1"
                  placeholder="Enter amount"
                  value={form.amount}
                  onChange={handleChange}
                />
              </div>

              <div className="control-block">
                <label className="control-label" htmlFor="categoryForm">
                  Category
                </label>
                <select
                  id="categoryForm"
                  name="category"
                  className="control-input"
                  value={form.category}
                  onChange={handleChange}
                >
                  {formCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="control-block">
                <label className="control-label" htmlFor="typeForm">
                  Type
                </label>
                <select
                  id="typeForm"
                  name="type"
                  className="control-input"
                  value={form.type}
                  onChange={handleChange}
                >
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
              </div>

              <div className="control-block control-block--full">
                <label className="control-label" htmlFor="description">
                  Description
                </label>
                <input
                  id="description"
                  name="description"
                  className="control-input"
                  type="text"
                  placeholder="Short note for this transaction"
                  value={form.description}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-actions">
              <button className="btn btn-primary" type="submit">
                {editingId ? "Update Transaction" : "Add Transaction"}
              </button>
              {editingId ? (
                <button type="button" className="btn btn-secondary" onClick={resetForm}>
                  Cancel edit
                </button>
              ) : null}
            </div>

            <div className="notice">
              Admin can add, edit, and delete transactions. Viewer role stays read-only.
            </div>
          </form>
        </section>
      ) : (
        <section className="panel">
          <div className="notice">
            You are in <strong>Viewer</strong> mode. Switch to <strong>Admin</strong> to
            add or edit transactions.
          </div>
        </section>
      )}

      <section className="panel">
        <div className="panel__header">
          <div>
            <h3>Quick stats</h3>
            <p>Helpful at-a-glance numbers</p>
          </div>
        </div>

        <div className="mini-stats">
          <div className="mini-stat">
            <span>Average transaction</span>
            <strong>
              {transactions.length
                ? formatCurrency(
                    transactions.reduce((sum, tx) => sum + Number(tx.amount || 0), 0) /
                      transactions.length
                  )
                : formatCurrency(0)}
            </strong>
          </div>

          <div className="mini-stat">
            <span>Income ratio</span>
            <strong>
              {summary.income + summary.expenses > 0
                ? `${Math.round((summary.income / (summary.income + summary.expenses)) * 100)}%`
                : "0%"}
            </strong>
          </div>

          <div className="mini-stat">
            <span>Expense ratio</span>
            <strong>
              {summary.income + summary.expenses > 0
                ? `${Math.round((summary.expenses / (summary.income + summary.expenses)) * 100)}%`
                : "0%"}
            </strong>
          </div>
        </div>
      </section>
    </div>
  );
}