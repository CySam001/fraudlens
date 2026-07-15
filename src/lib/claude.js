// Talks to the local proxy (server/proxy.js), never to Anthropic directly.
// The proxy holds the key; the browser never sees it.

function extractJSON(text) {
  return JSON.parse(text.replace(/```json|```/g, "").trim());
}

export async function analyze(prompt) {
  const res = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });

  if (!res.ok) {
    const { error } = await res.json().catch(() => ({}));
    throw new Error(error || `Request failed (${res.status})`);
  }

  const { text } = await res.json();
  return extractJSON(text);
}
