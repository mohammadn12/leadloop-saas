import Link from "next/link";
import NicheShowcase from "../components/NicheShowcase";
import PricingSection from "../components/PricingSection";
import ThemeToggle from "../components/ThemeToggle";

const BRAND_NAME = "LeadLoop";

const FEATURES = [
  {
    icon: "🎯",
    title: "AI Buyer Qualification (0–100)",
    description:
      "Paste any buyer inquiry to automatically extract budget, preferred location, timeline, Hot/Warm/Cold score, and ready-to-send replies.",
  },
  {
    icon: "📋",
    title: "Real Estate Lead CRM",
    description:
      "Track every buyer from New Inquiry to Site Visit Scheduled and Closed, with search, temperature filters, and 1-click WhatsApp & Email outreach.",
  },
  {
    icon: "🏢",
    title: "Property Inventory & Sharing",
    description:
      "Store your active residential and commercial listings with price, area, and highlights, and share formatted brochures on WhatsApp in one tap.",
  },
  {
    icon: "💬",
    title: "Multi-Language Follow-Up Studio",
    description:
      "Draft personalized WhatsApp messages, follow-up emails, and Day-3 nudges in English, Hindi, Marathi, Spanish, or Arabic.",
  },
  {
    icon: "🧮",
    title: "Home Loan EMI & Area Converter",
    description:
      "Compute monthly EMIs and convert Sq.ft, Sq.m, Sq.yd, Acre, and Guntha on the spot during client visits.",
  },
  {
    icon: "🤖",
    title: "Open-Source & Agent-Ready",
    description:
      "Built with Next.js, FastAPI, PostgreSQL/SQLite, and Groq AI — plus an included AI Agent Skill package for Claude Code, Cursor & Agensi.",
  },
];

const PRICING_TIERS = [
  {
    name: "Solo Agent",
    price: "$0",
    period: "month",
    description: "Everything an individual real estate agent needs to qualify leads and manage visits.",
    features: [
      "Full Lead CRM & Pipeline",
      "AI Buyer Qualifier (Hot/Warm/Cold)",
      "Property Inventory + WhatsApp Share",
      "EMI & Area Unit Calculators",
    ],
    cta: "Start Free",
    highlighted: false,
  },
  {
    name: "Pro Broker",
    price: "$29",
    period: "month",
    description: "Built for high-volume brokers closing deals across multiple projects.",
    features: [
      "Unlimited Leads & Properties",
      "Multi-Language AI Follow-Up Packs",
      "Priority Fast AI Inference",
      "Agensi / Agent Skill Integration",
    ],
    cta: "Upgrade to Pro",
    highlighted: true,
  },
  {
    name: "Agency Team",
    price: "$69",
    period: "month",
    description: "For real estate agencies and developer sales desks.",
    features: [
      "Multi-Agent Workspaces",
      "Custom Follow-Up Playbooks",
      "Dedicated Postgres Deployment",
      "Priority Onboarding Support",
    ],
    cta: "Choose Agency",
    highlighted: false,
  },
];

export default function LandingPage() {
  return (
    <div
      className="min-h-screen overflow-x-hidden"
      style={{ backgroundColor: "var(--ll-bg)", color: "var(--ll-text)" }}
    >
      {/* Single-Row Mobile-Safe Navigation */}
      <header
        className="sticky top-0 z-20 border-b backdrop-blur"
        style={{
          backgroundColor: "color-mix(in srgb, var(--ll-bg) 88%, transparent)",
          borderColor: "var(--ll-border)",
        }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex shrink-0 items-center gap-2 text-base font-bold tracking-tight sm:text-lg">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-700 text-xs font-black text-white">
              LL
            </span>
            <span>{BRAND_NAME}</span>
          </Link>

          <nav
            className="hidden items-center gap-7 text-sm md:flex"
            style={{ color: "var(--ll-muted)" }}
          >
            <a href="#features" className="transition hover:opacity-100">
              Features
            </a>
            <a href="#pricing" className="transition hover:opacity-100">
              Pricing
            </a>
            <Link href="/dashboard" className="transition hover:opacity-100">
              Dashboard
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle compact />
            <Link
              href="/login"
              className="hidden rounded-lg px-3 py-2 text-xs font-semibold transition hover:opacity-80 sm:inline-block sm:text-sm"
            >
              Sign In
            </Link>
            <Link
              href="/login?mode=signup"
              className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 sm:px-4 sm:text-sm"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden px-4 pb-20 pt-16 sm:px-6 sm:pb-24 sm:pt-24">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.16),transparent_55%)]" />
        <div className="relative mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-500">
            🏡 Real Estate AI OS · Lead CRM + WhatsApp &amp; Email Studio
          </span>
          <h1 className="mt-6 text-3xl font-extrabold tracking-tight sm:text-6xl">
            Turn Buyer Inquiries Into{" "}
            <span className="bg-gradient-to-r from-emerald-400 via-teal-400 to-amber-400 bg-clip-text text-transparent">
              Qualified Site Visits
            </span>
          </h1>
          <p
            className="mx-auto mt-5 max-w-2xl text-base leading-relaxed sm:text-lg"
            style={{ color: "var(--ll-muted)" }}
          >
            Score every buyer inquiry from 0 to 100, manage your CRM &amp; property inventory,
            and send multi-language WhatsApp &amp; email follow-ups in seconds — all in one
            mobile-ready real estate workspace.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/login?mode=signup"
              className="w-full rounded-xl bg-emerald-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-500 sm:w-auto"
            >
              Create Free Workspace
            </Link>
            <Link
              href="/dashboard"
              className="ll-card w-full rounded-xl px-7 py-3.5 text-sm font-semibold transition hover:opacity-90 sm:w-auto"
            >
              Open Real Estate OS →
            </Link>
          </div>
        </div>
      </section>

      {/* Interactive 4-Module Showcase */}
      <NicheShowcase />

      {/* Features Grid */}
      <section
        id="features"
        className="border-t px-4 py-20 sm:px-6"
        style={{ borderColor: "var(--ll-border)" }}
      >
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Built for Real Estate Closers
            </h2>
            <p className="mt-3 text-sm sm:text-base" style={{ color: "var(--ll-muted)" }}>
              Every tool inside {BRAND_NAME} is real, live, and ready for daily brokerage work.
            </p>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="ll-card rounded-2xl p-6 transition hover:border-emerald-500/50"
              >
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-xl">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-bold">{feature.title}</h3>
                <p
                  className="mt-2 text-sm leading-relaxed"
                  style={{ color: "var(--ll-muted)" }}
                >
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <PricingSection
        tiers={PRICING_TIERS}
        brandName={BRAND_NAME}
        subtitle={`Start free with ${BRAND_NAME} and upgrade anytime with global card billing.`}
      />

      {/* Footer */}
      <footer
        className="border-t px-4 py-10 text-center text-xs sm:px-6 sm:text-sm"
        style={{ borderColor: "var(--ll-border)", color: "var(--ll-muted)" }}
      >
        <p>{BRAND_NAME} Real Estate AI OS — Open-Source CRM, Lead Qualifier &amp; Agent Skill.</p>
      </footer>
    </div>
  );
}
