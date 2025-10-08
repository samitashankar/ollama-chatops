"use client";
import { useState } from "react";

export default function Home() {
  const [prompt, setPrompt] = useState("Explain the cause and give exact fix steps.");
  const [context, setContext] = useState("");
  const [output, setOutput] = useState("");
  const [busy, setBusy] = useState(false);
  const [model, setModel] = useState("llama3"); // model switcher

  async function ask() {
    setBusy(true);
    setOutput("");

    // Cap large inputs to avoid slow responses
    const MAX = 6000; // characters
    const safeContext =
      context.length > MAX ? context.slice(0, MAX) + "\n[...truncated]" : context;

    try {
      const r = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, context: safeContext, model }),
      });
      const d = await r.json();
      if (d.error) throw new Error(d.error);
      setOutput(d.output);
    } catch (e: any) {
      setOutput(`Error: ${e.message}`);
    } finally {
      setBusy(false);
    }
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setContext(await f.text());
  }

  return (
    <main className="min-h-screen w-full p-6 bg-neutral-950 text-neutral-100">
      <div className="mx-auto max-w-3xl space-y-5">
        {/* Header */}
        <h1 className="text-2xl font-semibold">Ollama ChatOps Dashboard </h1>
        <p className="text-sm text-neutral-400">
          Paste a log/stack trace or upload a file. Output is structured:
          <span className="ml-1">Summary • Root causes • Next steps.</span>
        </p>

        {/* Controls row */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label className="text-sm text-neutral-300">Model</label>
            <select
              className="rounded-lg bg-neutral-900 p-2"
              value={model}
              onChange={(e) => setModel(e.target.value)}
            >
              <option value="llama3">llama3</option>
              <option value="phi3">phi3</option>
              <option value="mistral">mistral</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              setContext(`TypeError: cannot read properties of undefined (reading 'map')
  at renderList (src/components/List.tsx:42:15)
  at List (src/components/List.tsx:10:3)
  at commitHookEffectListMount (react-dom.development.js:23150:1)`);
              setPrompt("Explain cause and give exact fix steps.");
            }}
            className="rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1 text-sm"
          >
            Use sample log
          </button>
        </div>

        {/* Prompt */}
        <div className="space-y-2">
          <label className="text-sm text-neutral-300">Prompt</label>
          <textarea
            className="w-full h-24 rounded-xl bg-neutral-900 p-3 outline-none"
            placeholder="e.g., Explain the error and give exact fix steps."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
        </div>

        {/* Context */}
        <div className="space-y-2">
          <label className="text-sm text-neutral-300">Context (logs / stack trace)</label>
          <textarea
            className="w-full h-40 rounded-xl bg-neutral-900 p-3 outline-none"
            placeholder={`Paste logs here…\nExample:\nTypeError: cannot read properties of undefined (reading 'map')\n    at renderList (src/components/List.tsx:42:15)`}
            value={context}
            onChange={(e) => setContext(e.target.value)}
          />
          <input type="file" onChange={onFile} className="text-sm" />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={ask}
            disabled={busy || (!prompt && !context)}
            className="rounded-xl bg-white/10 hover:bg-white/20 px-4 py-2 disabled:opacity-50"
          >
            {busy ? "Thinking…" : "Ask DevAssist"}
          </button>
        </div>

        {/* Output */}
        <div className="space-y-2">
          <div className="text-sm text-neutral-400">Output</div>
          <pre className="whitespace-pre-wrap rounded-xl bg-neutral-900 border border-white/10 p-3">
            {output || "—"}
          </pre>
        </div>
      </div>
    </main>
  );
}