"use client";

import { useState } from "react";

const DEFAULT_CHECKOUT_URL = process.env.NEXT_PUBLIC_CHECKOUT_URL || "";
const BILLING_PROVIDER =
  process.env.NEXT_PUBLIC_BILLING_PROVIDER || "Lemon Squeezy / Paddle";

export default function CheckoutModal({ tier, brandName = "OpenSaaS", onClose }) {
  const [customerEmail, setCustomerEmail] = useState("");
  const [copied, setCopied] = useState(false);

  if (!tier) return null;

  const baseUrl = tier.checkoutUrl || DEFAULT_CHECKOUT_URL;

  function buildCheckoutHref() {
    if (!baseUrl) return "";
    try {
      const url = new URL(baseUrl);
      if (customerEmail.trim()) {
        url.searchParams.set("checkout[email]", customerEmail.trim());
        url.searchParams.set("email", customerEmail.trim());
      }
      url.searchParams.set("plan", tier.name.toLowerCase().replace(/\s+/g, "-"));
      return url.toString();
    } catch {
      return baseUrl;
    }
  }

  const checkoutHref = buildCheckoutHref();

  function handleProceed(e) {
    e.preventDefault();
    if (!checkoutHref) return;
    window.open(checkoutHref, "_blank", "noopener,noreferrer");
  }

  function handleCopyEnv() {
    navigator.clipboard?.writeText(
      "NEXT_PUBLIC_CHECKOUT_URL=https://your-store.lemonsqueezy.com/checkout/buy/your-variant-id"
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <div className="relative w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close billing modal"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
        >
          ✕
        </button>

        <span className="inline-flex items-center rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-300">
          Secure Global Card Checkout · {BILLING_PROVIDER}
        </span>

        <h3 id="checkout-modal-title" className="mt-3 text-xl font-bold text-white">
          Upgrade to {brandName} {tier.name}
        </h3>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-3xl font-extrabold text-white">{tier.price}</span>
          <span className="text-sm text-slate-400">/ {tier.period}</span>
        </div>
        <p className="mt-2 text-xs text-slate-400">{tier.description}</p>

        <ul className="mt-4 space-y-1.5 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-xs text-slate-300">
          {(tier.features || []).map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span className="text-emerald-400">✓</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <form onSubmit={handleProceed} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Billing Email (pre-filled at checkout)
            </label>
            <input
              type="email"
              required
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="founder@company.com"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {checkoutHref ? (
            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-400"
            >
              Continue to Card Checkout →
            </button>
          ) : (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
              <p className="font-semibold">Checkout link not configured yet</p>
              <p className="mt-1 text-amber-200/80">
                Set <code className="font-mono">NEXT_PUBLIC_CHECKOUT_URL</code> in{" "}
                <code className="font-mono">.env.local</code> to your Lemon Squeezy or Paddle
                hosted checkout URL to accept international &amp; local card payments.
              </p>
              <button
                type="button"
                onClick={handleCopyEnv}
                className="mt-2.5 rounded-lg border border-amber-400/40 bg-amber-500/20 px-3 py-1.5 text-[11px] font-medium text-amber-100 transition hover:bg-amber-500/30"
              >
                {copied ? "Copied env example!" : "Copy .env.local snippet"}
              </button>
            </div>
          )}
        </form>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3 text-[11px] text-slate-500">
          <span>Visa · Mastercard · Apple Pay · Local Cards</span>
          <span>Merchant of Record Tax Handled</span>
        </div>
      </div>
    </div>
  );
}
