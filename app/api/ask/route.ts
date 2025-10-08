// app/api/ask/route.ts
const OLLAMA_URL = process.env.OLLAMA_URL || "http://localhost:11434";

export async function POST(req: Request) {
  try {
    const { prompt, context, model = "llama3" } = await req.json();

    const system = `You are DevAssist, a concise debugging copilot.
Return:
1) Summary (2–3 sentences)
2) Root causes (• bullets)
3) Next steps (numbered, with concrete commands)
If input is a build log, identify the first failing error.`;

    const user = `=== CONTEXT ===
${context || "(none)"}

=== PROMPT ===
${prompt || "Explain the error and propose fixes."}`;

    const r = await fetch(`${OLLAMA_URL}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model, // passed from UI
        prompt: `${system}\n\n${user}`,
        stream: false,
        options: { temperature: 0.2 },
      }),
    });

    if (!r.ok) {
      const text = await r.text();
      return new Response(JSON.stringify({ error: text }), {
        status: 500,
        headers: { "content-type": "application/json" },
      });
    }

    const data = await r.json();
    return new Response(JSON.stringify({ output: data.response }), {
      headers: { "content-type": "application/json" },
    });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message ?? "Unknown error" }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }
}
