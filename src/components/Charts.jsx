import React from "react";
import {
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

const PIE_COLORS = ["#2563eb", "#7c3aed", "#f59e0b", "#10b981", "#ef4444", "#14b8a6"];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip__label">{label}</div>
      {payload.map((item) => (
        <div key={item.dataKey} className="chart-tooltip__row">
          <span>{item.name || item.dataKey}</span>
          <strong>{item.value}</strong>
        </div>
      ))}
    </div>
  );
}

export default function Chart({ trendData = [], categoryData = [] }) {
  const hasTrendData = trendData.length > 0;
  const hasCategoryData = categoryData.length > 0;

  return (
    <div className="charts-grid">
      <section className="panel">
        <div className="panel__header">
          <h3>Balance trend</h3>
          <p>Income, expense, and balance over time</p>
        </div>

        <div className="chart-box">
          {hasTrendData ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="income"
                  name="Income"
                  stroke="#16a34a"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="expense"
                  name="Expense"
                  stroke="#dc2626"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="balance"
                  name="Balance"
                  stroke="#2563eb"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">No trend data available.</div>
          )}
        </div>
      </section>

      <section className="panel">
        <div className="panel__header">
          <h3>Spending breakdown</h3>
          <p>Expense distribution by category</p>
        </div>

        <div className="chart-box">
          {hasCategoryData ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="total"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label
                >
                  {categoryData.map((entry, index) => (
                    <Cell
                      key={`cell-${entry.category}`}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">No expense data available.</div>
          )}
        </div>
      </section>
    </div>
  );
}