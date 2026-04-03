import React from "react";
import { formatCurrency, formatDate } from "../utils/helpers";

export default function Table({ transactions = [], role, onEdit, onDelete }) {
  if (!transactions.length) {
    return <div className="empty-state">No transactions found.</div>;
  }

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Description</th>
            <th>Category</th>
            <th>Type</th>
            <th>Amount</th>
            {role === "admin" ? <th>Actions</th> : null}
          </tr>
        </thead>

        <tbody>
          {transactions.map((tx) => (
            <tr key={tx.id}>
              <td>{formatDate(tx.date)}</td>
              <td>
                <div className="tx-main">
                  <strong>{tx.description || "-"}</strong>
                  <span className="tx-subtext">{tx.id}</span>
                </div>
              </td>
              <td>{tx.category}</td>
              <td>
                <span
                  className={`tx-badge tx-badge--${tx.type === "income" ? "income" : "expense"}`}
                >
                  {tx.type}
                </span>
              </td>
              <td className={tx.type === "income" ? "amount-positive" : "amount-negative"}>
                {tx.type === "income" ? "+" : "-"}
                {formatCurrency(tx.amount)}
              </td>
              {role === "admin" ? (
                <td>
                  <div className="table-actions">
                    <button className="btn btn-sm" onClick={() => onEdit(tx)}>
                      Edit
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => onDelete(tx.id)}>
                      Delete
                    </button>
                  </div>
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}