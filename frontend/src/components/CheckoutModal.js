"use client";

import { useState } from "react";

const DEFAULT_CHECKOUT_URL = process.env.NEXT_PUBLIC_CHECKOUT_URL || "";
const BILLING_PROVIDER =
  process.env.NEXT_PUBLIC_BILLING_PROVIDER || "Lemon Squeezy / Paddle";

export default function CheckoutModal({ tier, brandName = "LeadLoop", onClose }) {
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <div
        className="relative w-full max-w-md rounded-2xl border p-6 shadow-2xl"
        style={{
          backgroundColor: "var(--ll-surface)",
          borderColor: "var(--ll-border)",
          color: "var(--ll-text)",
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close billing modal"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-sm transition hover:opacity-80"
          style={{ color: "var(--ll-muted)" }}
        >
          ✕
        </button>

        <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-500">
          Secure Global Card Checkout · {BILLING_PROVIDER}
        </span>

        <h3 id="checkout-modal-title" className="mt-3 text-xl font-bold">
          Upgrade to {brandName} {tier.name}
        </h3>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-3xl font-extrabold">{tier.price}</span>
          <span className="text-sm" style={{ color: "var(--ll-muted)" }}>
            / {tier.period}
          </span>
        </div>
        <p className="mt-2 text-xs" style={{ color: "var(--ll-muted)" }}>
          {tier.description}
        </p>

        <ul
          className="mt-4 space-y-1.5 rounded-xl border p-3.5 text-xs"
          style={{
            backgroundColor: "var(--ll-surface-alt)",
            borderColor: "var(--ll-border)",
          }}
        >
          {(tier.features || []).map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span className="text-emerald-500">✓</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <form onSubmit={handleProceed} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium">
              Billing Email (pre-filled at checkout)
            </label>
            <input
              type="email"
              required
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="agent@agency.com"
              className="ll-input w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          {checkoutHref ? (
            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-500"
            >
              Continue to Card Checkout →
            </button>
          ) : (
            <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs text-amber-500">
              <p className="font-semibold">Checkout link not configured yet</p>
              <p className="mt-1 opacity-90">
                Set <code className="font-mono">NEXT_PUBLIC_CHECKOUT_URL</code> in your
                environment variables to connect Lemon Squeezy or Paddle card billing.
              </p>
              <button
                type="button"
                onClick={handleCopyEnv}
                className="mt-2.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-[11px] font-semibold transition hover:bg-amber-500/25"
              >
                {copied ? "Copied env example!" : "Copy .env snippet"}
              </button>
            </div>
          )}
        </form>

        <div
          className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-[11px]"
          style={{ borderColor: "var(--ll-border)", color: "var(--ll-muted)" }}
        >
          <span>Visa · Mastercard · Apple Pay</span>
          <span>Merchant of Record Tax Handled</span>
        </div>
      </div>
    </div>
  );
}
