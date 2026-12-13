"use client";

import { useState } from "react";

const CURRENCIES = [
  { symbol: "₹", label: "INR (₹)", defaultLoan: 7500000 },
  { symbol: "$", label: "USD ($)", defaultLoan: 450000 },
  { symbol: "AED ", label: "AED", defaultLoan: 1500000 },
  { symbol: "£", label: "GBP (£)", defaultLoan: 350000 },
  { symbol: "€", label: "EUR (€)", defaultLoan: 400000 },
];

const AREA_UNITS = [
  { id: "sqft", label: "Sq. Feet (sq.ft)", toSqft: 1 },
  { id: "sqm", label: "Sq. Meters (sq.m)", toSqft: 10.7639104 },
  { id: "sqyd", label: "Sq. Yards (Gaj)", toSqft: 9 },
  { id: "acre", label: "Acres", toSqft: 43560 },
  { id: "guntha", label: "Guntha", toSqft: 1089 },
];

export default function CalculatorsTab() {
  const [currencyIdx, setCurrencyIdx] = useState(0);
  const [loanAmount, setLoanAmount] = useState("7500000");
  const [interestRate, setInterestRate] = useState("8.5");
  const [tenureYears, setTenureYears] = useState("20");

  const [areaValue, setAreaValue] = useState("1500");
  const [fromUnit, setFromUnit] = useState("sqft");

  const curr = CURRENCIES[currencyIdx] || CURRENCIES[0];

  const P = Math.max(0, parseFloat(loanAmount) || 0);
  const annualRate = Math.max(0, parseFloat(interestRate) || 0);
  const years = Math.max(1, parseFloat(tenureYears) || 1);
  const n = years * 12;
  const r = annualRate / 12 / 100;

  let emi = 0;
  if (P > 0 && n > 0) {
    if (r === 0) {
      emi = P / n;
    } else {
      const factor = Math.pow(1 + r, n);
      emi = (P * r * factor) / (factor - 1);
    }
  }
  const totalPayable = emi * n;
  const totalInterest = Math.max(0, totalPayable - P);
  const principalPct = totalPayable > 0 ? Math.round((P / totalPayable) * 100) : 100;

  const numArea = Math.max(0, parseFloat(areaValue) || 0);
  const baseUnit = AREA_UNITS.find((u) => u.id === fromUnit) || AREA_UNITS[0];
  const sqftValue = numArea * baseUnit.toSqft;

  function fmt(num) {
    if (!Number.isFinite(num)) return "0";
    return Math.round(num).toLocaleString();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Home Loan EMI Calculator */}
      <div className="ll-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold">🏦 Home Loan EMI Calculator</h2>
            <p className="text-xs" style={{ color: "var(--ll-muted)" }}>
              Instant monthly mortgage &amp; interest breakdown for buyers
            </p>
          </div>
          <select
            value={currencyIdx}
            onChange={(e) => {
              const idx = Number(e.target.value);
              setCurrencyIdx(idx);
              setLoanAmount(String(CURRENCIES[idx].defaultLoan));
            }}
            className="ll-input rounded-lg px-2.5 py-1.5 text-xs font-semibold"
          >
            {CURRENCIES.map((c, idx) => (
              <option key={c.label} value={idx}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium">
              Loan Amount ({curr.symbol.trim()})
            </label>
            <input
              type="number"
              min="0"
              value={loanAmount}
              onChange={(e) => setLoanAmount(e.target.value)}
              className="ll-input w-full rounded-xl px-3.5 py-2.5 text-sm font-semibold"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium">
                Interest Rate (% p.a.)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="30"
                value={interestRate}
                onChange={(e) => setInterestRate(e.target.value)}
                className="ll-input w-full rounded-xl px-3.5 py-2.5 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                Tenure (Years)
              </label>
              <input
                type="number"
                min="1"
                max="40"
                value={tenureYears}
                onChange={(e) => setTenureYears(e.target.value)}
                className="ll-input w-full rounded-xl px-3.5 py-2.5 text-sm font-semibold"
              />
            </div>
          </div>
        </div>

        <div
          className="mt-6 rounded-2xl border p-4 sm:p-5"
          style={{
            backgroundColor: "var(--ll-surface-alt)",
            borderColor: "var(--ll-border)",
          }}
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-500">
            Estimated Monthly EMI
          </p>
          <p className="mt-1 text-3xl font-extrabold">
            {curr.symbol}
            {fmt(emi)}
            <span className="text-sm font-normal" style={{ color: "var(--ll-muted)" }}>
              {" "}
              / month
            </span>
          </p>

          <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-amber-500/30">
            <div
              className="h-full bg-emerald-500 transition-all"
              style={{ width: `${principalPct}%` }}
            />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
            <div>
              <span style={{ color: "var(--ll-muted)" }}>Principal ({principalPct}%)</span>
              <p className="mt-0.5 text-sm font-bold">
                {curr.symbol}
                {fmt(P)}
              </p>
            </div>
            <div>
              <span style={{ color: "var(--ll-muted)" }}>
                Total Interest ({100 - principalPct}%)
              </span>
              <p className="mt-0.5 text-sm font-bold text-amber-500">
                {curr.symbol}
                {fmt(totalInterest)}
              </p>
            </div>
          </div>

          <div
            className="mt-3 flex items-center justify-between border-t pt-3 text-xs"
            style={{ borderColor: "var(--ll-border)" }}
          >
            <span style={{ color: "var(--ll-muted)" }}>Total Amount Payable</span>
            <span className="font-bold">
              {curr.symbol}
              {fmt(totalPayable)}
            </span>
          </div>
        </div>
      </div>

      {/* Real Estate Area Unit Converter */}
      <div className="ll-card rounded-2xl p-5 sm:p-6">
        <h2 className="text-lg font-bold">📐 Real Estate Area Converter</h2>
        <p className="text-xs" style={{ color: "var(--ll-muted)" }}>
          Convert property carpet &amp; plot dimensions instantly during site visits
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium">Area Value</label>
            <input
              type="number"
              min="0"
              value={areaValue}
              onChange={(e) => setAreaValue(e.target.value)}
              className="ll-input w-full rounded-xl px-3.5 py-2.5 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Input Unit</label>
            <select
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
              className="ll-input w-full rounded-xl px-3.5 py-2.5 text-sm font-semibold"
            >
              {AREA_UNITS.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 space-y-2.5">
          {AREA_UNITS.map((u) => {
            const converted = sqftValue / u.toSqft;
            const formatted =
              converted >= 100
                ? converted.toLocaleString(undefined, { maximumFractionDigits: 2 })
                : converted.toLocaleString(undefined, { maximumFractionDigits: 4 });
            const isActive = u.id === fromUnit;
            return (
              <div
                key={u.id}
                className="flex items-center justify-between rounded-xl border px-4 py-3 text-sm"
                style={{
                  backgroundColor: isActive
                    ? "rgba(16, 185, 129, 0.1)"
                    : "var(--ll-surface-alt)",
                  borderColor: isActive ? "var(--ll-accent)" : "var(--ll-border)",
                }}
              >
                <span className="font-medium">{u.label}</span>
                <span className="font-mono text-sm font-bold">{formatted}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
