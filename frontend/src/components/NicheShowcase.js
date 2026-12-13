"use client";

import { useState } from "react";
import Link from "next/link";

const WORKFLOW_TABS = [
  {
    id: "qualify",
    label: "1. AI Lead Qualifier",
    headline: "Score Buyer Intent (0–100) Instantly",
    description:
      "Paste any WhatsApp, portal, or email inquiry. LeadLoop extracts budget, preferred location, timeline, and assigns a Hot / Warm / Cold score with 3 smart follow-up questions and a 1-click Save to CRM button.",
    sampleLabel: "Sample Buyer Inquiry",
    samplePrompt:
      "Hi, looking for a ready-to-move 3 BHK in Bandra or Khar under ₹4.5 Cr. Loan pre-approved, want to visit this Saturday.",
    outputPreview:
      "Score: 92/100 (Hot) · Budget: ₹4.5 Cr · Timeline: Immediate · Ready WhatsApp reply + 2 Saturday visit slots generated.",
  },
  {
    id: "inventory",
    label: "2. Property Inventory",
    headline: "Catalog Listings & Share on WhatsApp",
    description:
      "Maintain your active apartments, villas, commercial spaces, and plots in one searchable registry. Send a formatted property brochure directly to any buyer on WhatsApp in a single tap.",
    sampleLabel: "1-Click WhatsApp Brochure",
    samplePrompt:
      "🏢 Sea-View 3 BHK · Bandra West · 1,450 sq.ft · ₹4.2 Cr · Ready to Move · Reply to book a private site visit.",
    outputPreview:
      "Instant wa.me launch with pre-filled listing highlights — zero manual copy-pasting.",
  },
  {
    id: "followup",
    label: "3. Follow-Up Studio",
    headline: "Multi-Language WhatsApp & Email Packs",
    description:
      "Generate high-reply WhatsApp messages, professional emails, and Day-3 gentle nudges tailored to your buyer's scenario in English, Hindi, Marathi, Spanish, or Arabic.",
    sampleLabel: "Supported Scenarios",
    samplePrompt:
      "Post-Site Visit Follow-up · New Inquiry Welcome · Price Drop Alert · Cold Lead Re-Engagement · Site Visit Confirmation",
    outputPreview:
      "Generates 3 ready-to-send touchpoints in seconds with 1-click Copy.",
  },
  {
    id: "calculators",
    label: "4. EMI & Area Tools",
    headline: "Close Deals Faster On Site Visits",
    description:
      "Calculate exact monthly home loan EMIs, total interest payable, and convert property areas between Sq.ft, Sq.m, Sq.yd, Acre, and Guntha right from your phone during a client meeting.",
    sampleLabel: "Instant Offline Math",
    samplePrompt:
      "Loan: ₹1,00,00,000 · 8.5% p.a. · 20 Years → EMI: ₹86,782/mo · Area: 1,500 Sq.ft = 139.35 Sq.m = 166.67 Sq.yd",
    outputPreview:
      "100% instant client-side calculations — works even with weak basement/site signal.",
  },
];

export default function NicheShowcase() {
  const [activeId, setActiveId] = useState(WORKFLOW_TABS[0].id);
  const activeTab =
    WORKFLOW_TABS.find((t) => t.id === activeId) || WORKFLOW_TABS[0];

  return (
    <section
      className="border-t px-4 py-16 sm:px-6 sm:py-20"
      style={{ borderColor: "var(--ll-border)" }}
    >
      <div className="ll-card mx-auto max-w-5xl rounded-3xl p-5 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-500">
              Inside LeadLoop Real Estate OS
            </span>
            <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
              4 Built-In Modules for Modern Property Agents
            </h2>
          </div>
          <Link
            href="/dashboard"
            className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-500 transition hover:bg-emerald-500/20"
          >
            Open Live Dashboard →
          </Link>
        </div>

        <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1">
          {WORKFLOW_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveId(tab.id)}
              className={`shrink-0 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                tab.id === activeTab.id
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "border opacity-80 hover:opacity-100"
              }`}
              style={
                tab.id === activeTab.id
                  ? undefined
                  : {
                      backgroundColor: "var(--ll-surface-alt)",
                      borderColor: "var(--ll-border)",
                    }
              }
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div
          className="mt-6 grid gap-5 rounded-2xl border p-5 sm:p-6 md:grid-cols-2"
          style={{
            backgroundColor: "var(--ll-surface-alt)",
            borderColor: "var(--ll-border)",
          }}
        >
          <div>
            <h3 className="text-lg font-bold">{activeTab.headline}</h3>
            <p
              className="mt-2 text-sm leading-relaxed"
              style={{ color: "var(--ll-muted)" }}
            >
              {activeTab.description}
            </p>
            <div className="mt-4 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs font-medium text-emerald-500">
              {activeTab.outputPreview}
            </div>
          </div>
          <div
            className="rounded-xl border p-4"
            style={{
              backgroundColor: "var(--ll-surface)",
              borderColor: "var(--ll-border)",
            }}
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-500">
              {activeTab.sampleLabel}
            </p>
            <p className="mt-2 font-mono text-xs leading-relaxed">
              &ldquo;{activeTab.samplePrompt}&rdquo;
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
