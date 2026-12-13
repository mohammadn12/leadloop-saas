"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import ThemeToggle from "../../components/ThemeToggle";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isSignup, setIsSignup] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (searchParams.get("mode") === "signup") {
      setIsSignup(true);
    }
  }, [searchParams]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = isSignup ? "/register" : "/login";
      const payload = isSignup
        ? { email, password, full_name: fullName }
        : { email, password };

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Authentication failed.");
      }

      localStorage.setItem("saas_token", data.access_token);
      localStorage.setItem("saas_user", JSON.stringify(data.user));
      router.push("/dashboard");
    } catch (err) {
      setError(err.message || "Unable to reach the backend server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center px-4 py-10 sm:px-6"
      style={{ backgroundColor: "var(--ll-bg)", color: "var(--ll-text)" }}
    >
      <div className="mb-8 flex w-full max-w-md items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 text-xl font-bold tracking-tight">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-sm font-black text-white shadow-md shadow-emerald-600/20">
            LL
          </span>
          <span className="flex flex-col leading-none">
            <span>LeadLoop</span>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-emerald-500">
              Real Estate OS
            </span>
          </span>
        </Link>
        <ThemeToggle compact />
      </div>

      <div className="ll-card w-full max-w-md rounded-2xl p-6 shadow-xl sm:p-8">
        <div
          className="mb-6 flex rounded-xl p-1"
          style={{ backgroundColor: "var(--ll-surface-alt)" }}
        >
          <button
            type="button"
            onClick={() => {
              setIsSignup(false);
              setError("");
            }}
            className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
              !isSignup ? "bg-emerald-600 text-white shadow-sm" : "opacity-70 hover:opacity-100"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setIsSignup(true);
              setError("");
            }}
            className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
              isSignup ? "bg-emerald-600 text-white shadow-sm" : "opacity-70 hover:opacity-100"
            }`}
          >
            Create Account
          </button>
        </div>

        <h1 className="text-2xl font-bold">
          {isSignup ? "Create your agent workspace" : "Welcome back, Agent"}
        </h1>
        <p className="mt-1 text-sm" style={{ color: "var(--ll-muted)" }}>
          {isSignup
            ? "Sign up free to qualify buyer leads, track site visits, and manage properties."
            : "Sign in to access your LeadLoop Real Estate CRM & AI Studio."}
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-500">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {isSignup && (
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Full Name / Agency Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Aarav Sharma Realty"
                className="ll-input w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="agent@realty.com"
              className="ll-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="ll-input w-full rounded-xl px-4 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? "Connecting..."
              : isSignup
              ? "Create Free Workspace"
              : "Sign In to LeadLoop"}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between text-xs" style={{ color: "var(--ll-muted)" }}>
          <Link href="/" className="hover:underline">
            ← Back to Home
          </Link>
          <span>Encrypted JWT Session</span>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" style={{ backgroundColor: "var(--ll-bg)" }} />}>
      <AuthForm />
    </Suspense>
  );
}
