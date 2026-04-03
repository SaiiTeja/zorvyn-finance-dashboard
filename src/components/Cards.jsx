import React from "react";
import { formatCurrency } from "../utils/helpers";

export default function Card({ title, value, subtitle, tone = "default" }) {
  const displayValue =
    typeof value === "number" ? formatCurrency(value) : String(value);

  return (
    <div className={`summary-card summary-card--${tone}`}>
      <div className="summary-card__title">{title}</div>
      <div className="summary-card__value">{displayValue}</div>
      {subtitle ? <div className="summary-card__subtitle">{subtitle}</div> : null}
    </div>
  );
}