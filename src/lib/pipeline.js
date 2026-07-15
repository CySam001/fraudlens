// The five-step investigation pipeline. Each step's prompt is built from
// the case plus the outputs of prior steps. The prompts deliberately allow
// "Likely Legitimate" and "Insufficient Evidence" — the model is told not to
// force a fraud verdict.

import { Fingerprint, AlertTriangle, Crosshair, ScrollText, ListChecks } from "lucide-react";
import { SOURCES } from "../data/cases.js";

export const STEPS = [
  { key: "profile", label: "Establish Baseline", icon: Fingerprint,
    p: (c) => `You are a fraud investigation assistant reviewing a SYNTHETIC demo case for training purposes. No real customer data is involved.

CASE ${c.id} | Market: ${c.mkt} | How it reached you: ${SOURCES[c.src].label}
Flag reason: ${c.flag}
Account: ${c.acct}
History:
${c.h}

Establish the account's normal baseline behavior. Respond with ONLY valid JSON, no markdown fences:
{"summary":"2-3 sentences on what normal looks like for this account","baseline_traits":["short trait","short trait","short trait"]}` },

  { key: "anomalies", label: "Surface Anomalies", icon: AlertTriangle,
    p: (c, r) => `SYNTHETIC demo case ${c.id}. Source: ${SOURCES[c.src].label}. Flag: ${c.flag}
History:
${c.h}
Baseline: ${r.profile?.summary || ""}

Surface the signals that deviate from baseline. IMPORTANT: some cases in this library are legitimate. If the evidence supports normal behavior, say so honestly rather than manufacturing anomalies. Mark exculpatory evidence explicitly.
Respond with ONLY valid JSON, no markdown fences:
{"anomalies":[{"signal":"short label","detail":"1 concrete sentence","severity":"high|medium|low","direction":"incriminating|exculpatory"}]}
Include 2-6 items, most significant first.` },

  { key: "classification", label: "Classify", icon: Crosshair,
    p: (c, r) => `SYNTHETIC demo case ${c.id}. Source: ${SOURCES[c.src].label}. Flag: ${c.flag}
History:
${c.h}
Baseline: ${r.profile?.summary || ""}
Signals: ${JSON.stringify(r.anomalies?.anomalies || [])}

Classify. You MUST be willing to conclude "Likely Legitimate" for false alarms and "Insufficient Evidence" where the evidence genuinely does not support a confident call. Do not force a fraud verdict.
Respond with ONLY valid JSON, no markdown fences:
{"fraud_type":"Merchant Fraud|Account Takeover|Card-Not-Present Theft|Synthetic Identity|Money Laundering / Mule Account|SIM-Swap Enabled Takeover|Authorized Push Payment|Insider / Agent Collusion|Likely Legitimate|Insufficient Evidence","confidence":"High|Medium|Low","verdict_reason":"1-2 sentences on why this fits best AND what would change your mind"}` },

  { key: "explanation", label: "Document", icon: ScrollText,
    p: (c, r) => `SYNTHETIC demo case ${c.id}.
History:
${c.h}
Classification: ${r.classification?.fraud_type} (${r.classification?.confidence})
Signals: ${JSON.stringify(r.anomalies?.anomalies || [])}

Write the case note a fraud analyst would attach for a non-technical reviewer. Walk through the evidence in order of weight. Be explicit about uncertainty where it exists.
Respond with ONLY valid JSON, no markdown fences:
{"explanation":"3-5 sentences, plain English"}` },

  { key: "next_checks", label: "Recommend Checks", icon: ListChecks,
    p: (c, r) => `SYNTHETIC demo case ${c.id}. Source: ${SOURCES[c.src].label}
Classification: ${r.classification?.fraud_type} (${r.classification?.confidence})
Signals: ${JSON.stringify(r.anomalies?.anomalies || [])}

What must a HUMAN investigator verify before any action is taken? Tailor to how the case arrived — a victim-reported case needs different follow-up than a routine review.
Respond with ONLY valid JSON, no markdown fences:
{"next_checks":["short actionable check","short actionable check","short actionable check"]}` },
];
