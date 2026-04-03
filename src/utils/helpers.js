export const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatCurrency(value = 0) {
  const num = Number(value) || 0;
  return currencyFormatter.format(num);
}

export function formatDate(dateValue) {
  if (!dateValue) return "-";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function getSummary(transactions = []) {
  const income = transactions
    .filter((tx) => tx.type === "income")
    .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

  const expenses = transactions
    .filter((tx) => tx.type === "expense")
    .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

  return {
    income,
    expenses,
    balance: income - expenses,
    transactionCount: transactions.length,
  };
}

export function getMonthlyTrend(transactions = []) {
  const map = new Map();

  transactions.forEach((tx) => {
    const date = new Date(tx.date);
    if (Number.isNaN(date.getTime())) return;

    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
      2,
      "0"
    )}`;

    if (!map.has(key)) {
      map.set(key, {
        key,
        month: date.toLocaleString("en-IN", { month: "short" }),
        year: date.getFullYear(),
        income: 0,
        expense: 0,
      });
    }

    const item = map.get(key);
    const amount = Number(tx.amount || 0);

    if (tx.type === "income") item.income += amount;
    if (tx.type === "expense") item.expense += amount;
  });

  return Array.from(map.values())
    .sort((a, b) => a.key.localeCompare(b.key))
    .map((item) => ({
      ...item,
      balance: item.income - item.expense,
      label: `${item.month} ${String(item.year).slice(2)}`,
    }));
}

export function getCategoryBreakdown(transactions = []) {
  const map = new Map();

  transactions
    .filter((tx) => tx.type === "expense")
    .forEach((tx) => {
      const category = tx.category || "Other";
      const amount = Number(tx.amount || 0);

      map.set(category, (map.get(category) || 0) + amount);
    });

  return Array.from(map.entries())
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total);
}

export function getInsights(transactions = []) {
  const summary = getSummary(transactions);
  const trend = getMonthlyTrend(transactions);
  const breakdown = getCategoryBreakdown(transactions);

  const topCategory = breakdown[0];
  const currentMonth = trend[trend.length - 1];
  const previousMonth = trend[trend.length - 2];

  let monthlyNote = "Not enough data for a month-to-month comparison.";
  if (currentMonth && previousMonth) {
    const diff = currentMonth.balance - previousMonth.balance;
    const direction = diff >= 0 ? "improved" : "dropped";
    monthlyNote = `${currentMonth.label} ${direction} by ${formatCurrency(
      Math.abs(diff)
    )} compared with ${previousMonth.label}.`;
  }

  return [
    {
      title: "Highest spending category",
      value: topCategory?.category || "No data",
      note: topCategory
        ? `${formatCurrency(topCategory.total)} spent in this category.`
        : "Add expenses to see category insights.",
    },
    {
      title: "Monthly comparison",
      value: currentMonth?.label || "No data",
      note: monthlyNote,
    },
    {
      title: "Cash flow",
      value: summary.balance >= 0 ? "Positive" : "Negative",
      note: `Current balance is ${formatCurrency(summary.balance)}.`,
    },
  ];
}

export function filterAndSortTransactions(transactions = [], filters = {}) {
  const {
    search = "",
    typeFilter = "all",
    categoryFilter = "all",
    sortBy = "newest",
  } = filters;

  const query = search.trim().toLowerCase();

  const filtered = transactions.filter((tx) => {
    const text = `${tx.date} ${tx.amount} ${tx.category} ${tx.type} ${
      tx.description || ""
    }`.toLowerCase();

    const matchesSearch = !query || text.includes(query);
    const matchesType = typeFilter === "all" || tx.type === typeFilter;
    const matchesCategory =
      categoryFilter === "all" || tx.category === categoryFilter;

    return matchesSearch && matchesType && matchesCategory;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "oldest") return new Date(a.date) - new Date(b.date);
    if (sortBy === "amount-high") return Number(b.amount) - Number(a.amount);
    if (sortBy === "amount-low") return Number(a.amount) - Number(b.amount);
    return new Date(b.date) - new Date(a.date);
  });

  return sorted;
}

export function getUniqueCategories(transactions = []) {
  return Array.from(new Set(transactions.map((tx) => tx.category))).sort();
}