# FraudLens

An AI investigation layer for fraud cases in African payments. It takes a flagged case, works out what normal looked like for that account, weighs the evidence both ways, and reaches a verdict it has to explain.

**The fraud type is never an input. It's the thing the system has to work out.**

### [▶ Play the demo](https://cysam001.github.io/fraudlens/)

You get the same case file an analyst gets. Call it **fraud**, **legitimate** or **escalate**, then see if you were right. 30 synthetic cases, nothing to install.

![A case file on the left, and three buttons asking the visitor to make the call](docs/make-the-call.png)

![status](https://img.shields.io/badge/status-demo-E0A64B) ![data](https://img.shields.io/badge/data-synthetic%20only-4FB79A) ![stack](https://img.shields.io/badge/stack-React%20%2B%20Vite%20%2B%20Express-25464B)

---

## The problem

Most fraud detection tooling in African fintech is imported. The models were trained somewhere else, on populations that behave differently, and they carry assumptions that don't survive the trip.

The clearest example: a 19-year-old opening their first formal financial account has no prior footprint, transacts lightly for a few months, then steps up when they get a job. In a data-rich market, that shape is unusual enough to be worth a look. Across African markets, where a huge share of users are genuinely first-time and thin-file, that shape is just *what a new customer looks like*. A model that flags it is not being cautious — it's denying a real person access, at scale, and burning analyst hours doing it.

The reverse is also true. Real fraud here often doesn't look like the textbook. Card theft mostly isn't someone at an ATM — it's card-not-present, online, small test charges first, then gift cards and crypto on-ramps, deliberately avoiding anywhere with a camera. Mule networks structure themselves under reporting thresholds by design. Synthetic identities sit patiently for eleven months building genuine good behaviour before they bust out. Agent collusion is invisible at the account level and only surfaces when you correlate across cases.

That's the gap FraudLens is pointed at. Not "AI could help with fraud" — the specific, boring, expensive gap between how these systems assume fraud works and how it actually arrives on an analyst's desk.

---

## What it does

A case lands the way cases actually land — victim-reported, system-flagged, surfaced by a routine review, or escalated from another investigation. It arrives with a flag reason, an account history, and nothing else. No label. No answer key.

FraudLens then runs five steps, each feeding the next:

1. **Establish the baseline** — what does normal look like for *this* account? Not for the population; for this one.
2. **Surface the evidence** — what deviates, how severely, and critically: **what clears the account**. Exculpatory evidence is weighted explicitly and pulls the risk score down. Most of triage is clearing false alarms, and a tool that can only find guilt is useless for that.
3. **Classify** — merchant fraud, account takeover, card-not-present theft, synthetic identity, money laundering, SIM-swap, authorized push payment, insider collusion — *or* "likely legitimate", *or* "insufficient evidence". It is allowed to say it doesn't know, and it's told not to force a verdict.
4. **Document** — the case note a non-technical reviewer could actually follow, walking the evidence in order of weight, explicit about where the uncertainty is.
5. **Recommend next checks** — what a human has to verify before anyone acts. Tailored to how the case arrived.

Then it shows you the ground truth and asks whether it got it right.

### The 30 cases

Thirty synthetic cases across Nigeria, Kenya and Ghana. The mix is deliberate:

- **18 are fraud** — every typology, across difficulty. Some obvious, some not: an eleven-month synthetic-identity bust-out where nothing looks wrong until the exit; an agent cash-out ring no single terminal's numbers would reveal; an authorized push payment where every authentication signal is clean because the customer genuinely made the transfer.
- **7 are legitimate** — false alarms. A velocity rule tripping on a Christmas bonus. "Impossible travel" that was a flight the customer paid for on the same account five hours earlier. A merchant's refund rate spiking because of a real product recall they reported themselves.
- **5 are genuinely ambiguous** — where the honest output is *escalate*, not a verdict.

If you only test a fraud tool on obvious fraud, you learn nothing about it.

---

## Where this would sit in a real institution

Worth being precise about, because it's where most demos hand-wave.

Payments companies run fraud in (at least) two distinct places, and they are not interchangeable:

**Inline, real-time scoring** sits in the authorization path and decides approve/decline in milliseconds. **FraudLens does not belong here and could not run here** — an LLM is too slow and too expensive per call to sit in a payment rail. That layer stays with lightweight ML and rules.

**Post-flag investigation** is what happens after something is flagged — by a rule, a model, a customer report, or a routine review. It becomes a *case*, and a human works it. **This is the layer FraudLens is built for.** It doesn't decide whether to approve a payment; it helps a human make sense of a case that's already been raised.

So the integration surfaces are the investigation-side ones: a read-only query against the case API or warehouse; the case-management system the analyst already works in; optionally an alert feed so a case opens automatically when the real-time layer flags it. And the typologies have to be swapped per institution — a wallet's fraud is not an investment platform's fraud. The pipeline is portable; the case schema and typology set are not.

---

## What it deliberately doesn't do yet

Being straight about this, because a portfolio project that claims production-readiness is lying:

- **No validated accuracy.** Thirty synthetic cases with a ground-truth reveal is an honest demo. It is not precision/recall against real outcomes at volume. It has no false-positive rate, because it has never run on anything real.
- **No PII handling.** Every case here is fabricated. A real deployment could not send raw customer data to an external model API — data-localisation direction of travel alone makes that a non-starter. It would need de-identification before inference, or the model running inside the institution's own environment.
- **No audit trail.** It explains itself at inference time, which is not a logged evidence chain a regulator can review months later.
- **No autonomy, by design.** It recommends checks. A human decides. No institution should let a language model close or escalate real cases on its own.
- **No case-management integration.** Right now a human loads a case. That doesn't survive contact with real throughput.

---

## The hosted demo and the live version

| | Hosted demo | Running locally |
|---|---|---|
| Make your own call on all 30 cases | Yes | Yes |
| Investigations | 4 prewritten examples | Live model analysis on all 30 |
| API key needed | No | Yes |

The hosted demo has no server and no key, so its four example investigations are prewritten to show the shape of the output. They are not model results, and the page says so.

![A finished example investigation, with evidence, verdict, case note and next checks](docs/investigation.png)

---

## Running it locally

The frontend never holds the API key. Calls go to a small Express proxy (`server/proxy.js`) that attaches the key server-side and forwards to the Anthropic API. This is the standard, safe pattern — keys live on the server, never in client code.

```bash
# 1. install
npm install

# 2. add your key
cp .env.example .env
#   then edit .env and paste your Anthropic API key
#   (get one at https://console.anthropic.com)

# 3. run — starts the Vite frontend and the API proxy together
npm run dev
```

Open http://localhost:5173.

> **Note on cost:** running locally uses your own Anthropic API key and bills per token (small — each case is a handful of short calls). The key is read from `.env`, which is gitignored and never committed.

### Try these cases first

Don't just run the obvious ones.

- **KE-2855** — a false alarm. Does it notice the exculpatory evidence was already in the transaction history?
- **NG-2155** — the thin-file 19-year-old. If it calls this synthetic identity, that isn't a bug in the demo. That's the whole problem, demonstrated live.
- **GH-3520** — is it willing to say "I don't have enough to call this"?
- **NG-1755** — the agent collusion ring. Can it reason across cases rather than within one account?

---

## Project structure

```
fraudlens/
├── server/
│   └── proxy.js          Express proxy — holds the API key, forwards to Anthropic
├── src/
│   ├── data/cases.js     the 30 synthetic cases + intake sources
│   ├── data/samples.js   four prewritten examples for the hosted demo
│   ├── lib/pipeline.js   the five-step pipeline and its prompts
│   ├── lib/claude.js     client — talks to the proxy, never to Anthropic directly
│   ├── components/       FraudLens (orchestrator), YourCall, Gauge, Verdict
│   ├── theme.js          palette tokens
│   └── main.jsx
├── .env.example          copy to .env and add your key
└── vite.config.js        dev proxy: /api → localhost:3001
```

---

## Notes

All data is synthetic. No real customer, transaction, or institutional data is used, referenced, or was consulted in building this. The fraud patterns are drawn from typologies documented and discussed openly across the industry.

Built as a reasoning pipeline first, deliberately. A version that decides its own next investigative step from what it finds — a true agent rather than a fixed pipeline — is the obvious next thing, but it wasn't worth blocking this on.

Feedback welcome, especially from people who work these cases. Particularly interested in where the case library is wrong.

## License

MIT — see [LICENSE](LICENSE).
