"use client";

import { useState } from "react";
import Link from "next/link";

const BRAND_NAME = "LeadLoop";
const WORKFLOW_TABS = [
  {
    "id": "qualify",
    "label": "Qualify Buyer",
    "headline": "AI Qualifies Prospects",
    "description": "The assistant asks targeted questions to assess buyer readiness.",
    "samplePrompt": "Hi, I'm interested in a 3\u2011bedroom condo. Can you tell me more about my budget?"
  },
  {
    "id": "schedule",
    "label": "Schedule Visit",
    "headline": "Automated Appointment Booking",
    "description": "Once qualified, the AI proposes visit times and adds them to your calendar.",
    "samplePrompt": "Great! When would you like to see the property? Choose a slot."
  },
  {
    "id": "followup",
    "label": "Follow\u2011Up",
    "headline": "Smart Follow\u2011Up Messages",
    "description": "After the visit, the AI sends personalized follow\u2011ups to keep momentum.",
    "samplePrompt": "Thanks for visiting! Are you ready to discuss next steps?"
  }
];

export default function NicheShowcase() {
  const [activeId, setActiveId] = useState(WORKFLOW_TABS[0]?.id || "step-1");
  const activeTab =
    WORKFLOW_TABS.find((t) => t.id === activeId) || WORKFLOW_TABS[0];

  if (!activeTab) return null;

  return (
    <section className="border-t border-slate-800/80 px-6 py-20">
      <div className="mx-auto max-w-5xl rounded-3xl border border-slate-800 bg-slate-900/60 p-8 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
              Interactive {BRAND_NAME} Workflow
            </span>
            <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
              How {BRAND_NAME} Works in Practice
            </h2>
          </div>
          <Link
            href="/dashboard"
            className="rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-4 py-2 text-xs font-semibold text-indigo-300 transition hover:bg-indigo-500/20"
          >
            Try Live in Dashboard →
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {WORKFLOW_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveId(tab.id)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                tab.id === activeTab.id
                  ? "bg-indigo-500 text-white"
                  : "border border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-6 rounded-2xl border border-slate-800 bg-slate-950 p-6 md:grid-cols-2">
          <div>
            <h3 className="text-lg font-semibold text-white">{activeTab.headline}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              {activeTab.description}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
              Sample AI Task Prompt
            </p>
            <p className="mt-2 font-mono text-xs leading-relaxed text-slate-200">
              &ldquo;{activeTab.samplePrompt}&rdquo;
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
