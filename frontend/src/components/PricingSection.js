"use client";

import { useState } from "react";
import Link from "next/link";
import CheckoutModal from "./CheckoutModal";

export default function PricingSection({
  tiers = [],
  brandName = "OpenSaaS",
  subtitle = "Start free and upgrade anytime with global card billing via Lemon Squeezy or Paddle.",
}) {
  const [selectedTier, setSelectedTier] = useState(null);

  function isFreeTier(price) {
    const clean = String(price || "").trim().toLowerCase();
    return clean === "$0" || clean === "0" || clean === "free";
  }

  return (
    <section id="pricing" className="border-t border-slate-800/80 px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Simple, Transparent Pricing
          </h2>
          <p className="mt-4 text-slate-400">{subtitle}</p>
        </div>

        <div className="mt-16 grid gap-8 lg:grid-cols-3">
          {tiers.map((tier) => {
            const free = isFreeTier(tier.price);
            return (
              <div
                key={tier.name}
                className={`flex flex-col justify-between rounded-2xl border p-8 ${
                  tier.highlighted
                    ? "border-indigo-500 bg-indigo-950/30 shadow-xl shadow-indigo-500/10"
                    : "border-slate-800 bg-slate-900/60"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-semibold text-white">{tier.name}</h3>
                    {tier.highlighted && (
                      <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-medium text-indigo-300">
                        Recommended
                      </span>
                    )}
                  </div>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="text-4xl font-extrabold text-white">{tier.price}</span>
                    <span className="text-sm text-slate-400">/ {tier.period}</span>
                  </div>
                  <p className="mt-3 text-sm text-slate-400">{tier.description}</p>
                  <ul className="mt-6 space-y-3 text-sm text-slate-300">
                    {(tier.features || []).map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="mt-0.5 text-indigo-400">✓</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {free ? (
                  <Link
                    href="/login?mode=signup"
                    className="mt-8 block w-full rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-slate-800"
                  >
                    {tier.cta || "Start Free"}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedTier(tier)}
                    className={`mt-8 block w-full rounded-xl px-4 py-3 text-center text-sm font-semibold transition ${
                      tier.highlighted
                        ? "bg-indigo-500 text-white hover:bg-indigo-400"
                        : "border border-slate-700 bg-slate-800/80 text-white hover:bg-slate-800"
                    }`}
                  >
                    {tier.cta || `Choose ${tier.name}`}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <CheckoutModal
        tier={selectedTier}
        brandName={brandName}
        onClose={() => setSelectedTier(null)}
      />
    </section>
  );
}
