"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");
  const [prompt, setPrompt] = useState("");
  const [systemPrompt, setSystemPrompt] = useState(
    "You are an AI assistant for real estate agents. Conduct conversational qualification of property buyers via WhatsApp and email, gather key details (budget, property type, location, timeline), schedule site visits using provided calendar slots, and send polite follow\u2011up messages. Ensure compliance with privacy regulations and maintain a friendly, professional tone."
  );
  const [model, setModel] = useState("");
  const [result, setResult] = useState("");
  const [meta, setMeta] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const savedToken = localStorage.getItem("saas_token");
    const savedUser = localStorage.getItem("saas_user");
    if (!savedToken) {
      router.push("/login");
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
  }, [router]);

  function handleLogout() {
    localStorage.removeItem("saas_token");
    localStorage.removeItem("saas_user");
    router.push("/login");
  }

  async function handleRunTask(e) {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setError("");

    try {
      const body = {
        prompt: prompt.trim(),
        system_prompt: systemPrompt.trim() || undefined,
      };
      if (model.trim()) {
        body.model = model.trim();
      }

      const res = await fetch(`${API_URL}/api/ai-task`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (res.status === 401) {
        handleLogout();
        return;
      }
      if (!res.ok) {
        throw new Error(data.detail || "AI task failed.");
      }

      setResult(data.result);
      setMeta({ model: data.model, providerUrl: data.provider_url });
      setHistory((prev) => [
        {
          id: Date.now(),
          prompt: prompt.trim(),
          result: data.result,
          model: data.model,
        },
        ...prev,
      ]);
    } catch (err) {
      setError(err.message || "Could not complete the AI task.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Bar */}
      <header className="border-b border-slate-800 bg-slate-900/60">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 text-lg font-bold text-white">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500 text-sm font-black text-white">
                OS
              </span>
              <span>LeadLoop Dashboard</span>
            </Link>
          </div>
          <div className="flex items-center gap-4">
            {user && (
              <span className="hidden text-sm text-slate-300 sm:inline">
                {user.full_name || user.email}
              </span>
            )}
            <button
              onClick={handleLogout}
              className="rounded-lg border border-slate-700 px-3.5 py-1.5 text-sm font-medium text-slate-300 transition hover:border-slate-500 hover:text-white"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto grid max-w-6xl gap-8 px-6 py-10 lg:grid-cols-3">
        {/* Left: AI Task Runner */}
        <section className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <h1 className="text-2xl font-bold text-white">AI Task Workspace</h1>
            <p className="mt-1 text-sm text-slate-400">
              Send prompts to your FastAPI <code className="text-indigo-300">/api/ai-task</code>{" "}
              endpoint powered by local Ollama or any OpenAI-compatible provider.
            </p>

            <form onSubmit={handleRunTask} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-300">
                  Prompt
                </label>
                <textarea
                  rows={4}
                  required
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Ask your AI assistant to draft copy, analyze data, or generate ideas..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-400">
                    System Prompt (optional)
                  </label>
                  <input
                    type="text"
                    value={systemPrompt}
                    onChange={(e) => setSystemPrompt(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-400">
                    Model Override (optional)
                  </label>
                  <input
                    type="text"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="Defaults to backend AI_MODEL"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-slate-200 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-indigo-500 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Running AI Task..." : "Run AI Task"}
              </button>
            </form>

            {error && (
              <div className="mt-5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                {error}
              </div>
            )}

            {result && (
              <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950 p-5">
                <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
                  <span className="font-semibold text-indigo-300">AI Response</span>
                  {meta && (
                    <span className="font-mono">
                      {meta.model} · {meta.providerUrl}
                    </span>
                  )}
                </div>
                <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
                  {result}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Right: Session History & Status */}
        <aside className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <h2 className="text-base font-semibold text-white">Recent Tasks</h2>
            {history.length === 0 ? (
              <p className="mt-3 text-sm text-slate-400">
                No tasks run yet. Submit a prompt to see results here.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {history.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-xl border border-slate-800 bg-slate-950 p-3"
                  >
                    <p className="line-clamp-2 text-xs font-medium text-slate-200">
                      {item.prompt}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                      {item.result}
                    </p>
                    <span className="mt-2 inline-block font-mono text-[10px] text-indigo-400">
                      {item.model}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}
