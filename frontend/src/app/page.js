import Link from "next/link";
import NicheShowcase from "../components/NicheShowcase";
import PricingSection from "../components/PricingSection";

const BRAND_NAME = "LeadLoop";
const BRAND_INITIALS = "LE";
const BADGE_TEXT = "AI-Powered Follow\u2011Up";
const HERO_HEADLINE = "Turn Inquiries Into Qualified Leads";
const HERO_HIGHLIGHT = "On WhatsApp & Email";
const HERO_SUBHEADLINE = "Our AI assistant chats with prospects on WhatsApp and email, qualifying buyers and automatically scheduling site visits. Real estate agents save time and close more deals.";

const FEATURES = [
  {
    "title": "Instant Lead Qualification",
    "description": "AI evaluates buyer intent in real\u2011time, asking the right questions."
  },
  {
    "title": "Automated Scheduling",
    "description": "Seamlessly book property tours directly into your calendar."
  },
  {
    "title": "Multi\u2011Channel Outreach",
    "description": "Engage prospects via WhatsApp, email, and SMS from a single inbox."
  },
  {
    "title": "CRM Sync",
    "description": "Sync qualified leads and appointments with popular CRMs."
  },
  {
    "title": "Smart Follow\u2011Ups",
    "description": "Personalized reminders keep prospects engaged without manual effort."
  },
  {
    "title": "Analytics Dashboard",
    "description": "Track conversion rates and response times to optimize campaigns."
  }
];

const PRICING_TIERS = [
  {
    "name": "Starter",
    "price": "$0",
    "period": "month",
    "description": "Basic AI chat for up to 50 leads per month.",
    "features": [
      "WhatsApp chat",
      "Email follow\u2011up",
      "Lead qualification",
      "Basic analytics"
    ],
    "cta": "Get Started",
    "highlighted": false
  },
  {
    "name": "Pro",
    "price": "$29",
    "period": "month",
    "description": "Advanced automation for growing agencies.",
    "features": [
      "Unlimited leads",
      "Automated scheduling",
      "CRM integrations",
      "Advanced analytics"
    ],
    "cta": "Upgrade Now",
    "highlighted": true
  },
  {
    "name": "Scale",
    "price": "$69",
    "period": "month",
    "description": "Enterprise features for high\u2011volume teams.",
    "features": [
      "Priority support",
      "Team accounts",
      "Custom workflows",
      "Dedicated onboarding"
    ],
    "cta": "Contact Sales",
    "highlighted": false
  }
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Navigation */}
      <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500 text-sm font-black text-white">
              {BRAND_INITIALS}
            </span>
            <span>{BRAND_NAME}</span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm text-slate-300 md:flex">
            <a href="#features" className="transition hover:text-white">
              Features
            </a>
            <a href="#pricing" className="transition hover:text-white">
              Pricing
            </a>
            <Link href="/dashboard" className="transition hover:text-white">
              Dashboard
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-300 transition hover:text-white"
            >
              Sign In
            </Link>
            <Link
              href="/login?mode=signup"
              className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-400"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden px-6 pb-24 pt-20 sm:pt-28">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.18),transparent_55%)]" />
        <div className="relative mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-medium text-indigo-300">
            {BADGE_TEXT}
          </span>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
            {HERO_HEADLINE}{" "}
            <span className="bg-gradient-to-r from-indigo-400 to-cyan-300 bg-clip-text text-transparent">
              {HERO_HIGHLIGHT}
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-300">
            {HERO_SUBHEADLINE}
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/login?mode=signup"
              className="w-full rounded-xl bg-indigo-500 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-400 sm:w-auto"
            >
              Start Building Free
            </Link>
            <Link
              href="/dashboard"
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-7 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white sm:w-auto"
            >
              Open AI Dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* Custom Interactive Workflow Component */}
      <NicheShowcase />

      {/* Features Section */}
      <section id="features" className="border-t border-slate-800/80 px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Why Choose {BRAND_NAME}
            </h2>
            <p className="mt-4 text-slate-400">
              Autonomously generated and powered by free, open-source software.
            </p>
          </div>
          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 transition hover:border-indigo-500/40"
              >
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-400">
                  <svg
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="2"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-white">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section with Global Card Checkout Modal */}
      <PricingSection
        tiers={PRICING_TIERS}
        brandName={BRAND_NAME}
        subtitle={`Start free with ${BRAND_NAME} and upgrade anytime with global card billing.`}
      />

      {/* Footer */}
      <footer className="border-t border-slate-800/80 px-6 py-10 text-center text-sm text-slate-500">
        <p>{BRAND_NAME} — Generated by the Open-Source Autonomous SaaS Factory.</p>
      </footer>
    </div>
  );
}
