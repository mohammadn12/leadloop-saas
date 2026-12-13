"use client";

import { useState } from "react";
import Link from "next/link";
import CheckoutModal from "./CheckoutModal";

export default function PricingSection({
  tiers = [],
  brandName = "LeadLoop",
  subtitle = "Start free and upgrade anytime with global card billing via Lemon Squeezy or Paddle.",
}) {
  const [selectedTier, setSelectedTier] = useState(null);

  function isFreeTier(price) {
    const clean = String(price || "").trim().toLowerCase();
    return clean === "$0" || clean === "0" || clean === "free";
  }

  return (
    <section
      id="pricing"
      className="border-t px-4 py-20 sm:px-6"
      style={{ borderColor: "var(--ll-border)" }}
    >
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Simple, Transparent Pricing
          </h2>
          <p className="mt-4 text-sm sm:text-base" style={{ color: "var(--ll-muted)" }}>
            {subtitle}
          </p>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {tiers.map((tier) => {
            const free = isFreeTier(tier.price);
            return (
              <div
                key={tier.name}
                className={`flex flex-col justify-between rounded-2xl border p-6 sm:p-8 ${
                  tier.highlighted ? "ring-2 ring-emerald-500/70" : ""
                }`}
                style={{
                  backgroundColor: "var(--ll-surface)",
                  borderColor: tier.highlighted ? "var(--ll-accent)" : "var(--ll-border)",
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xl font-bold">{tier.name}</h3>
                    {tier.highlighted && (
                      <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-500">
                        Recommended
                      </span>
                    )}
                  </div>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="text-4xl font-extrabold">{tier.price}</span>
                    <span className="text-sm" style={{ color: "var(--ll-muted)" }}>
                      / {tier.period}
                    </span>
                  </div>
                  <p className="mt-3 text-sm" style={{ color: "var(--ll-muted)" }}>
                    {tier.description}
                  </p>
                  <ul className="mt-6 space-y-3 text-sm">
                    {(tier.features || []).map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="mt-0.5 font-bold text-emerald-500">✓</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {free ? (
                  <Link
                    href="/login?mode=signup"
                    className="mt-8 block w-full rounded-xl border px-4 py-3 text-center text-sm font-semibold transition hover:opacity-90"
                    style={{
                      backgroundColor: "var(--ll-surface-alt)",
                      borderColor: "var(--ll-border)",
                    }}
                  >
                    {tier.cta || "Start Free"}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedTier(tier)}
                    className={`mt-8 block w-full rounded-xl px-4 py-3 text-center text-sm font-semibold transition ${
                      tier.highlighted
                        ? "bg-emerald-600 text-white hover:bg-emerald-500"
                        : "border hover:opacity-90"
                    }`}
                    style={
                      tier.highlighted
                        ? undefined
                        : {
                            backgroundColor: "var(--ll-surface-alt)",
                            borderColor: "var(--ll-border)",
                          }
                    }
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
