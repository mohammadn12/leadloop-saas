"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ThemeToggle from "../../components/ThemeToggle";
import CalculatorsTab from "../../components/leadloop/CalculatorsTab";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const STAGES = [
  "New",
  "Qualified",
  "Site Visit Scheduled",
  "Negotiation",
  "Closed Won",
  "Lost",
];

const LANGUAGES = ["English", "Hindi", "Marathi", "Spanish", "Arabic"];

const SCENARIOS = [
  "New Inquiry Welcome & Site Visit Invite",
  "Post-Site Visit Follow-Up & Feedback",
  "Site Visit Confirmation & Location Pin",
  "Price Drop / Limited-Time Developer Offer",
  "Cold Lead Re-Engagement Check-In",
  "Booking & Loan Documentation Next Steps",
];

function cleanPhone(phone) {
  return String(phone || "").replace(/[^\d]/g, "");
}

function buildWhatsAppLink(phone, text) {
  const digits = cleanPhone(phone);
  const encoded = encodeURIComponent(text || "");
  return digits
    ? `https://wa.me/${digits}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}

function tempBadgeClass(temp) {
  const t = String(temp || "").toLowerCase();
  if (t === "hot") return "border-rose-500/40 bg-rose-500/15 text-rose-500";
  if (t === "cold") return "border-sky-500/40 bg-sky-500/15 text-sky-500";
  return "border-amber-500/40 bg-amber-500/15 text-amber-500";
}

export default function DashboardPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [user, setUser] = useState(null);
  const [health, setHealth] = useState(null);
  const [activeTab, setActiveTab] = useState("crm");
  const [toast, setToast] = useState("");

  // CRM Leads state
  const [leads, setLeads] = useState([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [leadSearch, setLeadSearch] = useState("");
  const [tempFilter, setTempFilter] = useState("All");
  const [showAddLead, setShowAddLead] = useState(false);
  const [newLead, setNewLead] = useState({
    full_name: "",
    phone: "",
    email: "",
    budget: "",
    property_type: "2 BHK Apartment",
    preferred_location: "",
    timeline: "Within 3 months",
    temperature: "Warm",
    lead_score: 70,
    stage: "New",
    site_visit_date: "",
    notes: "",
  });

  // Inline AI Lead Qualifier state
  const [buyerMessage, setBuyerMessage] = useState("");
  const [qualifyLang, setQualifyLang] = useState("English");
  const [qualifying, setQualifying] = useState(false);
  const [qualifyResult, setQualifyResult] = useState(null);
  const [qualifyError, setQualifyError] = useState("");

  // Property Inventory state
  const [properties, setProperties] = useState([]);
  const [propsLoading, setPropsLoading] = useState(false);
  const [showAddProp, setShowAddProp] = useState(false);
  const [newProp, setNewProp] = useState({
    title: "",
    location: "",
    property_type: "Residential Apartment",
    price: "",
    area_sqft: "",
    bedrooms: "3 BHK",
    status: "Available",
    highlights: "",
  });

  // AI Follow-Up Studio state
  const [fuBuyer, setFuBuyer] = useState("");
  const [fuScenario, setFuScenario] = useState(SCENARIOS[0]);
  const [fuProperty, setFuProperty] = useState("");
  const [fuBudget, setFuBudget] = useState("");
  const [fuDate, setFuDate] = useState("");
  const [fuLang, setFuLang] = useState("English");
  const [fuLoading, setFuLoading] = useState(false);
  const [fuResult, setFuResult] = useState("");
  const [fuError, setFuError] = useState("");

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  }

  const fetchLeads = useCallback(async (authToken) => {
    setLeadsLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/leads`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        localStorage.removeItem("saas_token");
        router.replace("/login");
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setLeads(data.leads || []);
      }
    } catch {
      // ignore network errors here; health indicator shows status
    } finally {
      setLeadsLoading(false);
    }
  }, [router]);

  const fetchProperties = useCallback(async (authToken) => {
    setPropsLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/properties`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        setProperties(data.properties || []);
      }
    } catch {
      // ignore
    } finally {
      setPropsLoading(false);
    }
  }, []);

  useEffect(() => {
    const savedToken = localStorage.getItem("saas_token");
    const savedUser = localStorage.getItem("saas_user");
    if (!savedToken) {
      router.replace("/login");
      return;
    }
    setToken(savedToken);
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        setUser(null);
      }
    }

    fetch(`${API_URL}/health`)
      .then((r) => r.json())
      .then((d) => setHealth(d))
      .catch(() => setHealth({ status: "offline" }));

    fetchLeads(savedToken);
    fetchProperties(savedToken);
  }, [router, fetchLeads, fetchProperties]);

  function handleLogout() {
    localStorage.removeItem("saas_token");
    localStorage.removeItem("saas_user");
    router.push("/login");
  }

  async function handleQualify(e) {
    e.preventDefault();
    if (!buyerMessage.trim()) return;
    setQualifying(true);
    setQualifyError("");
    setQualifyResult(null);
    try {
      const res = await fetch(`${API_URL}/api/qualify-lead`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          buyer_message: buyerMessage,
          agent_name: user?.full_name || "Property Advisor",
          language: qualifyLang,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Qualification failed.");
      setQualifyResult(data);
    } catch (err) {
      setQualifyError(err.message || "AI service unavailable.");
    } finally {
      setQualifying(false);
    }
  }

  async function handleSaveQualifiedToCrm() {
    if (!qualifyResult) return;
    const payload = {
      full_name: "New Qualified Buyer",
      phone: "",
      email: "",
      budget: qualifyResult.extracted_budget || "Not specified",
      property_type: qualifyResult.extracted_property_type || "Residential",
      preferred_location: qualifyResult.extracted_location || "Not specified",
      timeline: qualifyResult.extracted_timeline || "Soon",
      temperature: qualifyResult.temperature || "Warm",
      lead_score: Number(qualifyResult.lead_score) || 70,
      stage: "Qualified",
      site_visit_date: "",
      notes: buyerMessage.slice(0, 300),
    };
    try {
      const res = await fetch(`${API_URL}/api/leads`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const created = await res.json();
        setLeads((prev) => [created, ...prev]);
        showToast("Qualified lead saved to CRM!");
      }
    } catch {
      showToast("Failed to save lead.");
    }
  }

  async function handleCreateLead(e) {
    e.preventDefault();
    if (!newLead.full_name.trim()) return;
    try {
      const res = await fetch(`${API_URL}/api/leads`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...newLead,
          lead_score: Number(newLead.lead_score) || 65,
        }),
      });
      if (res.ok) {
        const created = await res.json();
        setLeads((prev) => [created, ...prev]);
        setNewLead({
          full_name: "",
          phone: "",
          email: "",
          budget: "",
          property_type: "2 BHK Apartment",
          preferred_location: "",
          timeline: "Within 3 months",
          temperature: "Warm",
          lead_score: 70,
          stage: "New",
          site_visit_date: "",
          notes: "",
        });
        setShowAddLead(false);
        showToast("Lead added to CRM!");
      }
    } catch {
      showToast("Could not add lead.");
    }
  }

  async function handleUpdateLead(id, patch) {
    try {
      const res = await fetch(`${API_URL}/api/leads/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        const updated = await res.json();
        setLeads((prev) => prev.map((l) => (l.id === id ? updated : l)));
        showToast("Lead updated");
      }
    } catch {
      showToast("Update failed");
    }
  }

  async function handleDeleteLead(id) {
    try {
      const res = await fetch(`${API_URL}/api/leads/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setLeads((prev) => prev.filter((l) => l.id !== id));
        showToast("Lead removed");
      }
    } catch {
      showToast("Delete failed");
    }
  }

  async function handleCreateProperty(e) {
    e.preventDefault();
    if (!newProp.title.trim()) return;
    try {
      const res = await fetch(`${API_URL}/api/properties`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newProp),
      });
      if (res.ok) {
        const created = await res.json();
        setProperties((prev) => [created, ...prev]);
        setNewProp({
          title: "",
          location: "",
          property_type: "Residential Apartment",
          price: "",
          area_sqft: "",
          bedrooms: "3 BHK",
          status: "Available",
          highlights: "",
        });
        setShowAddProp(false);
        showToast("Property added to inventory!");
      }
    } catch {
      showToast("Could not save property.");
    }
  }

  async function handleDeleteProperty(id) {
    try {
      const res = await fetch(`${API_URL}/api/properties/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setProperties((prev) => prev.filter((p) => p.id !== id));
        showToast("Property deleted");
      }
    } catch {
      showToast("Delete failed");
    }
  }

  async function handleGenerateFollowup(e) {
    e.preventDefault();
    if (!fuBuyer.trim()) return;
    setFuLoading(true);
    setFuError("");
    setFuResult("");
    try {
      const res = await fetch(`${API_URL}/api/followup-sequence`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          buyer_name: fuBuyer,
          scenario: fuScenario,
          property_details: fuProperty,
          budget: fuBudget,
          visit_date: fuDate,
          language: fuLang,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Generation failed.");
      setFuResult(data.sequence || "");
    } catch (err) {
      setFuError(err.message || "AI follow-up request failed.");
    } finally {
      setFuLoading(false);
    }
  }

  function copyText(text, label = "Copied!") {
    navigator.clipboard?.writeText(text || "");
    showToast(label);
  }

  const filteredLeads = leads.filter((l) => {
    const matchesTemp =
      tempFilter === "All" ||
      String(l.temperature || "").toLowerCase() === tempFilter.toLowerCase();
    const q = leadSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      [l.full_name, l.preferred_location, l.budget, l.property_type, l.phone, l.stage]
        .join(" ")
        .toLowerCase()
        .includes(q);
    return matchesTemp && matchesSearch;
  });

  const hotCount = leads.filter(
    (l) => String(l.temperature || "").toLowerCase() === "hot" || Number(l.lead_score) >= 75
  ).length;
  const visitCount = leads.filter(
    (l) => l.stage === "Site Visit Scheduled" || Boolean(l.site_visit_date)
  ).length;

  return (
    <div
      className="min-h-screen overflow-x-hidden"
      style={{ backgroundColor: "var(--ll-bg)", color: "var(--ll-text)" }}
    >
      {/* Top Navbar */}
      <header
        className="sticky top-0 z-20 border-b backdrop-blur"
        style={{
          backgroundColor: "color-mix(in srgb, var(--ll-bg) 90%, transparent)",
          borderColor: "var(--ll-border)",
        }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <Link href="/" className="flex shrink-0 items-center gap-2 font-bold">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-700 text-xs font-black text-white">
              LL
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-sm sm:text-base">LeadLoop</span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-500">
                Real Estate OS
              </span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            <span
              className="hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium sm:inline-flex"
              style={{
                backgroundColor: "var(--ll-surface-alt)",
                borderColor: "var(--ll-border)",
              }}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  health?.status === "ok" ? "bg-emerald-500" : "bg-amber-500"
                }`}
              />
              {health?.status === "ok"
                ? `AI Live (${health.ai_provider || "groq"})`
                : "Connecting..."}
            </span>
            <ThemeToggle compact />
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition hover:opacity-80"
              style={{
                backgroundColor: "var(--ll-surface-alt)",
                borderColor: "var(--ll-border)",
              }}
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* 4-Tab Scrollable Navigation */}
        <div className="mx-auto max-w-6xl px-4 pb-3 sm:px-6">
          <div className="no-scrollbar flex gap-2 overflow-x-auto">
            {[
              { id: "crm", label: "🎯 Lead CRM & Qualifier" },
              { id: "properties", label: "🏢 Property Inventory" },
              { id: "followup", label: "💬 AI Follow-Up Studio" },
              { id: "calculators", label: "🧮 EMI & Area Tools" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                  activeTab === tab.id
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "border opacity-80 hover:opacity-100"
                }`}
                style={
                  activeTab === tab.id
                    ? undefined
                    : {
                        backgroundColor: "var(--ll-surface)",
                        borderColor: "var(--ll-border)",
                      }
                }
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xl">
          ✓ {toast}
        </div>
      )}

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {/* TAB 1: LEAD CRM & AI QUALIFIER */}
        {activeTab === "crm" && (
          <div className="space-y-6">
            {/* KPI Strip */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              <div className="ll-card rounded-2xl p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--ll-muted)" }}>
                  Total Leads
                </p>
                <p className="mt-1 text-2xl font-extrabold sm:text-3xl">{leads.length}</p>
              </div>
              <div className="ll-card rounded-2xl p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-500">
                  Hot Buyers
                </p>
                <p className="mt-1 text-2xl font-extrabold sm:text-3xl">{hotCount}</p>
              </div>
              <div className="ll-card rounded-2xl p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-500">
                  Site Visits
                </p>
                <p className="mt-1 text-2xl font-extrabold sm:text-3xl">{visitCount}</p>
              </div>
            </div>

            {/* Inline AI Buyer Inquiry Qualifier */}
            <section className="ll-card rounded-2xl p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold sm:text-lg">
                    ⚡ AI Buyer Inquiry Qualifier
                  </h2>
                  <p className="text-xs" style={{ color: "var(--ll-muted)" }}>
                    Paste a raw WhatsApp or portal inquiry to score intent (0–100) and generate instant replies
                  </p>
                </div>
                <select
                  value={qualifyLang}
                  onChange={(e) => setQualifyLang(e.target.value)}
                  className="ll-input rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      Reply in {lang}
                    </option>
                  ))}
                </select>
              </div>

              <form onSubmit={handleQualify} className="mt-4 space-y-3">
                <textarea
                  rows={3}
                  value={buyerMessage}
                  onChange={(e) => setBuyerMessage(e.target.value)}
                  placeholder="Example: Hi, I am looking for a 3 BHK flat in Bandra West around ₹4 Cr, home loan pre-approved, want to visit this weekend."
                  className="ll-input w-full rounded-xl p-3 text-sm"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="submit"
                    disabled={qualifying}
                    className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60 sm:text-sm"
                  >
                    {qualifying ? "Scoring Lead with AI..." : "Qualify & Draft Reply →"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setBuyerMessage(
                        "Hi, looking for a ready-to-move 3 BHK apartment near Andheri West under ₹3.2 Cr. Bank loan approved, want to schedule a visit this Sunday."
                      )
                    }
                    className="rounded-xl border px-3 py-2 text-xs font-medium transition hover:opacity-80"
                    style={{
                      backgroundColor: "var(--ll-surface-alt)",
                      borderColor: "var(--ll-border)",
                    }}
                  >
                    Load Sample Inquiry
                  </button>
                </div>
              </form>

              {qualifyError && (
                <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-500">
                  {qualifyError}
                </div>
              )}

              {qualifyResult && (
                <div
                  className="mt-5 space-y-4 rounded-2xl border p-4 sm:p-5"
                  style={{
                    backgroundColor: "var(--ll-surface-alt)",
                    borderColor: "var(--ll-border)",
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="rounded-xl bg-emerald-600 px-3 py-1 text-sm font-extrabold text-white">
                        Score: {qualifyResult.lead_score}/100
                      </span>
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-bold ${tempBadgeClass(
                          qualifyResult.temperature
                        )}`}
                      >
                        {qualifyResult.temperature} Lead
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleSaveQualifiedToCrm}
                      className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-400"
                    >
                      + Save Qualified Lead to CRM
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                    <div className="ll-card rounded-xl p-3">
                      <span style={{ color: "var(--ll-muted)" }}>Budget</span>
                      <p className="mt-0.5 font-bold">{qualifyResult.extracted_budget}</p>
                    </div>
                    <div className="ll-card rounded-xl p-3">
                      <span style={{ color: "var(--ll-muted)" }}>Location</span>
                      <p className="mt-0.5 font-bold">{qualifyResult.extracted_location}</p>
                    </div>
                    <div className="ll-card rounded-xl p-3">
                      <span style={{ color: "var(--ll-muted)" }}>Property</span>
                      <p className="mt-0.5 font-bold">{qualifyResult.extracted_property_type}</p>
                    </div>
                    <div className="ll-card rounded-xl p-3">
                      <span style={{ color: "var(--ll-muted)" }}>Timeline</span>
                      <p className="mt-0.5 font-bold">{qualifyResult.extracted_timeline}</p>
                    </div>
                  </div>

                  {Array.isArray(qualifyResult.missing_questions) && (
                    <div className="ll-card rounded-xl p-3.5 text-xs">
                      <p className="font-bold text-emerald-500">Top Qualifying Questions to Ask Next:</p>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4">
                        {qualifyResult.missing_questions.map((q, i) => (
                          <li key={i}>{q}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="ll-card rounded-xl p-3.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-emerald-500">WhatsApp Reply</span>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => copyText(qualifyResult.whatsapp_reply, "WhatsApp reply copied!")}
                            className="rounded-lg border px-2 py-1 text-[11px] font-semibold"
                            style={{ borderColor: "var(--ll-border)" }}
                          >
                            Copy
                          </button>
                          <a
                            href={buildWhatsAppLink("", qualifyResult.whatsapp_reply)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg bg-emerald-600 px-2 py-1 text-[11px] font-semibold text-white"
                          >
                            Open WA
                          </a>
                        </div>
                      </div>
                      <p className="mt-2 whitespace-pre-wrap leading-relaxed">
                        {qualifyResult.whatsapp_reply}
                      </p>
                    </div>

                    <div className="ll-card rounded-xl p-3.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-amber-500">Email Follow-Up</span>
                        <button
                          type="button"
                          onClick={() =>
                            copyText(
                              `Subject: ${qualifyResult.email_subject}\n\n${qualifyResult.email_body}`,
                              "Email copied!"
                            )
                          }
                          className="rounded-lg border px-2 py-1 text-[11px] font-semibold"
                          style={{ borderColor: "var(--ll-border)" }}
                        >
                          Copy Email
                        </button>
                      </div>
                      <p className="mt-2 font-semibold">
                        Subject: {qualifyResult.email_subject}
                      </p>
                      <p className="mt-1.5 whitespace-pre-wrap leading-relaxed" style={{ color: "var(--ll-muted)" }}>
                        {qualifyResult.email_body}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Lead CRM Pipeline Controls */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-1 flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={leadSearch}
                    onChange={(e) => setLeadSearch(e.target.value)}
                    placeholder="Search buyer, location, budget..."
                    className="ll-input w-full rounded-xl px-3.5 py-2 text-xs sm:max-w-xs sm:text-sm"
                  />
                  <div className="flex gap-1.5">
                    {["All", "Hot", "Warm", "Cold"].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTempFilter(t)}
                        className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                          tempFilter === t ? "bg-emerald-600 text-white" : "border opacity-80"
                        }`}
                        style={
                          tempFilter === t
                            ? undefined
                            : {
                                backgroundColor: "var(--ll-surface)",
                                borderColor: "var(--ll-border)",
                              }
                        }
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddLead((v) => !v)}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 sm:text-sm"
                >
                  {showAddLead ? "Close Form" : "+ Add Buyer Lead"}
                </button>
              </div>

              {showAddLead && (
                <form
                  onSubmit={handleCreateLead}
                  className="ll-card grid gap-3 rounded-2xl p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3"
                >
                  <input
                    required
                    placeholder="Buyer Full Name *"
                    value={newLead.full_name}
                    onChange={(e) => setNewLead({ ...newLead, full_name: e.target.value })}
                    className="ll-input rounded-xl px-3 py-2 text-xs sm:text-sm"
                  />
                  <input
                    placeholder="WhatsApp / Phone (with country code)"
                    value={newLead.phone}
                    onChange={(e) => setNewLead({ ...newLead, phone: e.target.value })}
                    className="ll-input rounded-xl px-3 py-2 text-xs sm:text-sm"
                  />
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={newLead.email}
                    onChange={(e) => setNewLead({ ...newLead, email: e.target.value })}
                    className="ll-input rounded-xl px-3 py-2 text-xs sm:text-sm"
                  />
                  <input
                    placeholder="Budget (e.g. ₹2.5 Cr or $500k)"
                    value={newLead.budget}
                    onChange={(e) => setNewLead({ ...newLead, budget: e.target.value })}
                    className="ll-input rounded-xl px-3 py-2 text-xs sm:text-sm"
                  />
                  <input
                    placeholder="Preferred Location"
                    value={newLead.preferred_location}
                    onChange={(e) =>
                      setNewLead({ ...newLead, preferred_location: e.target.value })
                    }
                    className="ll-input rounded-xl px-3 py-2 text-xs sm:text-sm"
                  />
                  <input
                    placeholder="Property Type (e.g. 3 BHK / Villa)"
                    value={newLead.property_type}
                    onChange={(e) => setNewLead({ ...newLead, property_type: e.target.value })}
                    className="ll-input rounded-xl px-3 py-2 text-xs sm:text-sm"
                  />
                  <select
                    value={newLead.temperature}
                    onChange={(e) => setNewLead({ ...newLead, temperature: e.target.value })}
                    className="ll-input rounded-xl px-3 py-2 text-xs sm:text-sm"
                  >
                    <option value="Hot">Hot Lead</option>
                    <option value="Warm">Warm Lead</option>
                    <option value="Cold">Cold Lead</option>
                  </select>
                  <input
                    type="date"
                    value={newLead.site_visit_date}
                    onChange={(e) =>
                      setNewLead({ ...newLead, site_visit_date: e.target.value })
                    }
                    className="ll-input rounded-xl px-3 py-2 text-xs sm:text-sm"
                  />
                  <input
                    placeholder="Notes / Requirements"
                    value={newLead.notes}
                    onChange={(e) => setNewLead({ ...newLead, notes: e.target.value })}
                    className="ll-input rounded-xl px-3 py-2 text-xs sm:text-sm"
                  />
                  <div className="sm:col-span-2 lg:col-span-3">
                    <button
                      type="submit"
                      className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500 sm:text-sm"
                    >
                      Save Lead to CRM
                    </button>
                  </div>
                </form>
              )}

              {/* Leads List */}
              {leadsLoading ? (
                <div className="ll-card rounded-2xl p-8 text-center text-sm" style={{ color: "var(--ll-muted)" }}>
                  Loading your buyer pipeline...
                </div>
              ) : filteredLeads.length === 0 ? (
                <div className="ll-card rounded-2xl p-8 text-center text-sm" style={{ color: "var(--ll-muted)" }}>
                  No leads yet. Qualify an inquiry above or click <strong>+ Add Buyer Lead</strong> to start your CRM!
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {filteredLeads.map((lead) => {
                    const waMsg = `Hi ${lead.full_name}, following up on your ${lead.property_type} search in ${lead.preferred_location || "your preferred area"} (${lead.budget || "your budget"}). Would you like to schedule a site visit this week?`;
                    return (
                      <div key={lead.id} className="ll-card rounded-2xl p-4 sm:p-5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="truncate text-base font-bold">{lead.full_name}</h3>
                            <p className="text-xs" style={{ color: "var(--ll-muted)" }}>
                              {lead.property_type} · {lead.preferred_location || "Location TBD"}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${tempBadgeClass(
                              lead.temperature
                            )}`}
                          >
                            {lead.temperature} · {lead.lead_score}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2 text-xs">
                          {lead.budget && (
                            <span
                              className="rounded-lg border px-2 py-1 font-semibold"
                              style={{
                                backgroundColor: "var(--ll-surface-alt)",
                                borderColor: "var(--ll-border)",
                              }}
                            >
                              💰 {lead.budget}
                            </span>
                          )}
                          {lead.phone && (
                            <span
                              className="rounded-lg border px-2 py-1"
                              style={{
                                backgroundColor: "var(--ll-surface-alt)",
                                borderColor: "var(--ll-border)",
                              }}
                            >
                              📞 {lead.phone}
                            </span>
                          )}
                        </div>

                        {lead.notes && (
                          <p
                            className="mt-2.5 line-clamp-2 text-xs"
                            style={{ color: "var(--ll-muted)" }}
                          >
                            {lead.notes}
                          </p>
                        )}

                        <div className="mt-4 grid grid-cols-2 gap-2">
                          <select
                            value={lead.stage}
                            onChange={(e) =>
                              handleUpdateLead(lead.id, { stage: e.target.value })
                            }
                            className="ll-input rounded-lg px-2.5 py-1.5 text-xs font-medium"
                          >
                            {STAGES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                          <input
                            type="date"
                            value={lead.site_visit_date || ""}
                            onChange={(e) =>
                              handleUpdateLead(lead.id, { site_visit_date: e.target.value })
                            }
                            className="ll-input rounded-lg px-2.5 py-1.5 text-xs"
                          />
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3" style={{ borderColor: "var(--ll-border)" }}>
                          <div className="flex flex-wrap gap-2">
                            <a
                              href={buildWhatsAppLink(lead.phone, waMsg)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500"
                            >
                              WhatsApp
                            </a>
                            {lead.email && (
                              <a
                                href={`mailto:${lead.email}?subject=${encodeURIComponent(
                                  `Property Options: ${lead.property_type}`
                                )}&body=${encodeURIComponent(waMsg)}`}
                                className="rounded-lg border px-3 py-1.5 text-xs font-semibold transition hover:opacity-80"
                                style={{
                                  backgroundColor: "var(--ll-surface-alt)",
                                  borderColor: "var(--ll-border)",
                                }}
                              >
                                Email
                              </a>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteLead(lead.id)}
                            className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-500 hover:bg-rose-500/10"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 2: PROPERTY INVENTORY */}
        {activeTab === "properties" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">🏢 Active Property Inventory</h2>
                <p className="text-xs" style={{ color: "var(--ll-muted)" }}>
                  Manage your listings and send 1-click WhatsApp brochures to prospects
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddProp((v) => !v)}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 sm:text-sm"
              >
                {showAddProp ? "Close Form" : "+ Add Property"}
              </button>
            </div>

            {showAddProp && (
              <form
                onSubmit={handleCreateProperty}
                className="ll-card grid gap-3 rounded-2xl p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3"
              >
                <input
                  required
                  placeholder="Property Title * (e.g. Sea-View 3 BHK)"
                  value={newProp.title}
                  onChange={(e) => setNewProp({ ...newProp, title: e.target.value })}
                  className="ll-input rounded-xl px-3 py-2 text-xs sm:text-sm"
                />
                <input
                  placeholder="Location / Neighborhood"
                  value={newProp.location}
                  onChange={(e) => setNewProp({ ...newProp, location: e.target.value })}
                  className="ll-input rounded-xl px-3 py-2 text-xs sm:text-sm"
                />
                <input
                  placeholder="Asking Price (e.g. ₹4.2 Cr or $650k)"
                  value={newProp.price}
                  onChange={(e) => setNewProp({ ...newProp, price: e.target.value })}
                  className="ll-input rounded-xl px-3 py-2 text-xs sm:text-sm"
                />
                <input
                  placeholder="Area (e.g. 1,450 sq.ft)"
                  value={newProp.area_sqft}
                  onChange={(e) => setNewProp({ ...newProp, area_sqft: e.target.value })}
                  className="ll-input rounded-xl px-3 py-2 text-xs sm:text-sm"
                />
                <input
                  placeholder="Config (e.g. 3 BHK / Commercial)"
                  value={newProp.bedrooms}
                  onChange={(e) => setNewProp({ ...newProp, bedrooms: e.target.value })}
                  className="ll-input rounded-xl px-3 py-2 text-xs sm:text-sm"
                />
                <select
                  value={newProp.status}
                  onChange={(e) => setNewProp({ ...newProp, status: e.target.value })}
                  className="ll-input rounded-xl px-3 py-2 text-xs sm:text-sm"
                >
                  <option value="Available">Available</option>
                  <option value="Under Offer">Under Offer</option>
                  <option value="Sold">Sold</option>
                </select>
                <textarea
                  rows={2}
                  placeholder="Key Highlights (Amenities, RERA/Title, Parking, Possession)"
                  value={newProp.highlights}
                  onChange={(e) => setNewProp({ ...newProp, highlights: e.target.value })}
                  className="ll-input rounded-xl px-3 py-2 text-xs sm:col-span-2 sm:text-sm lg:col-span-3"
                />
                <div className="sm:col-span-2 lg:col-span-3">
                  <button
                    type="submit"
                    className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500 sm:text-sm"
                  >
                    Save Property Listing
                  </button>
                </div>
              </form>
            )}

            {propsLoading ? (
              <div className="ll-card rounded-2xl p-8 text-center text-sm" style={{ color: "var(--ll-muted)" }}>
                Loading properties...
              </div>
            ) : properties.length === 0 ? (
              <div className="ll-card rounded-2xl p-8 text-center text-sm" style={{ color: "var(--ll-muted)" }}>
                No properties added yet. Click <strong>+ Add Property</strong> to catalog your first listing.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {properties.map((p) => {
                  const brochure = `🏢 *${p.title}*\n📍 Location: ${p.location || "Prime Area"}\n💰 Price: ${p.price || "On Request"}\n📐 Area: ${p.area_sqft || "N/A"} | ${p.bedrooms || p.property_type}\n✨ Highlights: ${p.highlights || "Ready for site visit"}\n\nReply to book a private site visit!`;
                  return (
                    <div key={p.id} className="ll-card rounded-2xl p-5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-base font-bold">{p.title}</h3>
                          <p className="text-xs" style={{ color: "var(--ll-muted)" }}>
                            📍 {p.location || "Location TBD"}
                          </p>
                        </div>
                        <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-500">
                          {p.status}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2 text-xs">
                        {p.price && (
                          <span className="ll-card-alt rounded-lg px-2.5 py-1 font-bold text-amber-500">
                            {p.price}
                          </span>
                        )}
                        {p.area_sqft && (
                          <span className="ll-card-alt rounded-lg px-2.5 py-1">
                            📐 {p.area_sqft}
                          </span>
                        )}
                        {p.bedrooms && (
                          <span className="ll-card-alt rounded-lg px-2.5 py-1">
                            🛏️ {p.bedrooms}
                          </span>
                        )}
                      </div>

                      {p.highlights && (
                        <p className="mt-3 text-xs leading-relaxed" style={{ color: "var(--ll-muted)" }}>
                          {p.highlights}
                        </p>
                      )}

                      <div
                        className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3"
                        style={{ borderColor: "var(--ll-border)" }}
                      >
                        <div className="flex gap-2">
                          <a
                            href={buildWhatsAppLink("", brochure)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                          >
                            Share on WhatsApp
                          </a>
                          <button
                            type="button"
                            onClick={() => copyText(brochure, "Brochure copied!")}
                            className="ll-card-alt rounded-lg px-3 py-1.5 text-xs font-semibold"
                          >
                            Copy
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteProperty(p.id)}
                          className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-500 hover:bg-rose-500/10"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: AI FOLLOW-UP STUDIO */}
        {activeTab === "followup" && (
          <div className="grid gap-6 lg:grid-cols-5">
            <form
              onSubmit={handleGenerateFollowup}
              className="ll-card space-y-4 rounded-2xl p-5 sm:p-6 lg:col-span-2"
            >
              <div>
                <h2 className="text-lg font-bold">💬 AI Follow-Up Studio</h2>
                <p className="text-xs" style={{ color: "var(--ll-muted)" }}>
                  Generate WhatsApp + Email + Day-3 nudge packs in seconds
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">Buyer Name *</label>
                <input
                  required
                  value={fuBuyer}
                  onChange={(e) => setFuBuyer(e.target.value)}
                  placeholder="e.g. Rohan Mehta"
                  className="ll-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">Scenario</label>
                <select
                  value={fuScenario}
                  onChange={(e) => setFuScenario(e.target.value)}
                  className="ll-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                >
                  {SCENARIOS.map((sc) => (
                    <option key={sc} value={sc}>
                      {sc}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">Property Details</label>
                <input
                  value={fuProperty}
                  onChange={(e) => setFuProperty(e.target.value)}
                  placeholder="e.g. 3 BHK Sea-View, Bandra West"
                  className="ll-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium">Budget</label>
                  <input
                    value={fuBudget}
                    onChange={(e) => setFuBudget(e.target.value)}
                    placeholder="e.g. ₹4.2 Cr"
                    className="ll-input w-full rounded-xl px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Visit Date</label>
                  <input
                    type="date"
                    value={fuDate}
                    onChange={(e) => setFuDate(e.target.value)}
                    className="ll-input w-full rounded-xl px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">Output Language</label>
                <select
                  value={fuLang}
                  onChange={(e) => setFuLang(e.target.value)}
                  className="ll-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={fuLoading}
                className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60"
              >
                {fuLoading ? "Drafting Sequence..." : "Generate Follow-Up Pack →"}
              </button>
            </form>

            <div className="ll-card flex flex-col rounded-2xl p-5 sm:p-6 lg:col-span-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold">Generated Outreach Pack</h3>
                {fuResult && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => copyText(fuResult, "Follow-up pack copied!")}
                      className="ll-card-alt rounded-lg px-3 py-1.5 text-xs font-semibold"
                    >
                      Copy All
                    </button>
                    <a
                      href={buildWhatsAppLink("", fuResult.slice(0, 1200))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Send via WhatsApp
                    </a>
                  </div>
                )}
              </div>

              {fuError && (
                <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-500">
                  {fuError}
                </div>
              )}

              <div
                className="mt-4 flex-1 whitespace-pre-wrap rounded-xl border p-4 text-xs leading-relaxed sm:text-sm"
                style={{
                  backgroundColor: "var(--ll-surface-alt)",
                  borderColor: "var(--ll-border)",
                  minHeight: "280px",
                }}
              >
                {fuResult || (
                  <span style={{ color: "var(--ll-muted)" }}>
                    Fill in buyer details on the left and click{" "}
                    <strong>Generate Follow-Up Pack</strong> to create a WhatsApp message,
                    professional email, and Day-3 follow-up nudge.
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: EMI & AREA CALCULATORS */}
        {activeTab === "calculators" && <CalculatorsTab />}
      </main>
    </div>
  );
}
