// FraudLens API proxy.
//
// The browser never holds the Anthropic API key. The frontend POSTs a prompt
// to /api/analyze, and this server attaches the key and forwards the request.
// This is the standard, safe pattern: keys live on the server, never in client code.

import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

const PORT = process.env.PORT || 3001;
const MODEL = process.env.CLAUDE_MODEL || "claude-sonnet-4-6";
const API_KEY = process.env.ANTHROPIC_API_KEY;

if (!API_KEY) {
  console.warn(
    "\n[FraudLens] No ANTHROPIC_API_KEY found.\n" +
      "Copy .env.example to .env and add your key, then restart.\n"
  );
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, keyConfigured: Boolean(API_KEY), model: MODEL });
});

app.post("/api/analyze", async (req, res) => {
  const { prompt } = req.body || {};

  if (!prompt) {
    return res.status(400).json({ error: "Missing prompt." });
  }
  if (!API_KEY) {
    return res
      .status(500)
      .json({ error: "Server has no ANTHROPIC_API_KEY configured. See README." });
  }

  try {
    const upstream = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1200,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!upstream.ok) {
      const detail = await upstream.text();
      return res.status(upstream.status).json({ error: "Upstream error", detail });
    }

    const data = await upstream.json();
    const text = (data.content || []).find((b) => b.type === "text")?.text ?? "";
    res.json({ text });
  } catch (err) {
    res.status(500).json({ error: "Request failed", detail: String(err) });
  }
});

app.listen(PORT, () => {
  console.log(`[FraudLens] API proxy on http://localhost:${PORT}  (model: ${MODEL})`);
});
