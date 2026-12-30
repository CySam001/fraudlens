// Prewritten example investigations, used only by the hosted demo.
//
// These are NOT recorded model output. They were written in advance to show the
// shape of what each pipeline step returns, so the demo can run in a browser
// with no API key and no server. Run the project locally for live analysis.

export const SAMPLES = {
  "KE-2855": {
    profile: {
      summary:
        "A stable, Nairobi-based customer with three years of tenure and one consistent handset. Transactions normally sit between KES 3,000 and 25,000.",
      baseline_traits: ["3yr tenure", "single device", "Nairobi-based"],
    },
    anomalies: {
      anomalies: [
        { signal: "Login from Dubai under 6 hours after Nairobi", detail: "A Dubai IP at 11:55 follows a Nairobi login at 06:10, which is what tripped the rule.", severity: "medium", direction: "incriminating" },
        { signal: "Same-day airline charge", detail: "The account paid KES 62,000 for a Nairobi to Dubai flight at 06:30, and passed the 3DS challenge.", severity: "high", direction: "exculpatory" },
        { signal: "Same device throughout", detail: "The Dubai session carries the same fingerprint and the same handset as the Nairobi one.", severity: "high", direction: "exculpatory" },
        { signal: "Spend fits a trip", detail: "Hotel, restaurants and retail, then a normal return to Nairobi on day 5. No new payees.", severity: "low", direction: "exculpatory" },
      ],
    },
    classification: {
      fraud_type: "Likely Legitimate",
      confidence: "High",
      verdict_reason:
        "The customer bought the flight that explains the travel. A new device, a new payee or a failed authentication in Dubai would change this.",
    },
    explanation: {
      explanation:
        "The alert fired because the account appeared in two countries within six hours. The account history already explains it: a flight between those two cities was bought that morning on the same account. The phone never changed, nothing failed authentication, and spending in Dubai looks like travel. This is a false alarm.",
    },
    next_checks: {
      next_checks: [
        "Confirm the airline charge matches a same-day Nairobi to Dubai departure",
        "Confirm the device fingerprint is identical across both sessions",
        "Close the alert without contacting or restricting the customer",
      ],
    },
  },
  "NG-2155": {
    profile: {
      summary:
        "A 19-year-old with a first formal account. Three quiet months, then a first salary and a gradual, irregular rise in everyday spending.",
      baseline_traits: ["age 19", "thin file", "first salary in month 4"],
    },
    anomalies: {
      anomalies: [
        { signal: "Three synthetic-identity heuristics matched", detail: "No prior footprint, low early activity, and a recent step-up in transaction values.", severity: "medium", direction: "incriminating" },
        { signal: "Salary from a verified employer", detail: "The step-up starts with NGN 120,000 from a registered company, which gives it an ordinary cause.", severity: "high", direction: "exculpatory" },
        { signal: "No cohort signals", detail: "No device reuse, no shared address and no coordinated onboarding group.", severity: "medium", direction: "exculpatory" },
        { signal: "Money stays in the account", detail: "The balance builds modestly instead of being cashed out.", severity: "low", direction: "exculpatory" },
      ],
    },
    classification: {
      fraud_type: "Likely Legitimate",
      confidence: "Medium",
      verdict_reason:
        "The matched heuristics also describe any new earner opening a first account. A shared device or a sudden cash-out would change this.",
    },
    explanation: {
      explanation:
        "The account matched three warning signs for a made-up identity. Each of them is also normal for a teenager with a first job and a first bank account. The rise in activity follows a real salary, the spending is varied, and nothing links this account to others. It leans legitimate, though a short tenure means some uncertainty remains.",
    },
    next_checks: {
      next_checks: [
        "Verify the employer and the salary payment",
        "Recheck for device or address links to other new accounts",
        "Keep the account open and review again after two more salary cycles",
      ],
    },
  },
  "GH-3520": {
    profile: {
      summary:
        "A seven-month-old digital services merchant with steady growth, ticket sizes that fit its category, and no volume spikes.",
      baseline_traits: ["7mo tenure", "digital-only", "steady growth"],
    },
    anomalies: {
      anomalies: [
        { signal: "Chargebacks above the median", detail: "1.9% against a 0.3% platform median. Elevated, but not extreme.", severity: "medium", direction: "incriminating" },
        { signal: "Undeclared international payers", detail: "40% of payers are abroad, while onboarding declared a domestic-only customer base.", severity: "medium", direction: "incriminating" },
        { signal: "Documents only partly supplied", detail: "Two requests produced one partial response.", severity: "medium", direction: "incriminating" },
        { signal: "Payout change was documented", detail: "The single payout change came with a bank letter that was verified as genuine.", severity: "medium", direction: "exculpatory" },
        { signal: "Complaints were refunded", detail: "Three complaints in seven months, all refunded without dispute.", severity: "low", direction: "exculpatory" },
      ],
    },
    classification: {
      fraud_type: "Insufficient Evidence",
      confidence: "Low",
      verdict_reason:
        "Nothing here disqualifies the merchant and nothing clears it. Complete documents, or a refusal to provide them, would move it either way.",
    },
    explanation: {
      explanation:
        "This merchant shows some risk signals, but each has a plausible explanation. The strongest concern is the gap between the customers it declared and the customers it has. The missing documents are the real blocker, because without them neither a fraud call nor a clearance can be defended. The right step is to escalate for documentation.",
    },
    next_checks: {
      next_checks: [
        "Request the outstanding documents with a clear deadline",
        "Ask the merchant to explain its international customers",
        "Sample recent orders for proof that the service was delivered",
      ],
    },
  },
  "NG-1755": {
    profile: {
      summary:
        "Six agent terminals with different owners and locations. Taken one at a time, each has normal volumes and ticket sizes.",
      baseline_traits: ["6 terminals", "different owners", "normal in isolation"],
    },
    anomalies: {
      anomalies: [
        { signal: "Cash-outs follow account takeovers", detail: "41 of 58 confirmed takeover cases were cashed out at one of these six terminals.", severity: "high", direction: "incriminating" },
        { signal: "Far beyond the base rate", detail: "These terminals are 0.3% of the network but handled about 71% of those cash-outs.", severity: "high", direction: "incriminating" },
        { signal: "Shared onboarding source", detail: "The same field agent onboarded 4 of the 6 owners, and that agent's other sign-ups show a 9x elevated rate.", severity: "high", direction: "incriminating" },
        { signal: "Each terminal looks ordinary alone", detail: "No single terminal would have tripped a threshold.", severity: "low", direction: "exculpatory" },
      ],
    },
    classification: {
      fraud_type: "Insider / Agent Collusion",
      confidence: "High",
      verdict_reason:
        "The timing, the concentration and the shared field agent point the same way. An innocent reason for the overlap, such as one shared busy location, would change this.",
    },
    explanation: {
      explanation:
        "No single terminal here looks suspicious. The pattern appears only when confirmed takeover cases are lined up against where the money was withdrawn. Six terminals out of a large network handled most of those withdrawals, and four of them trace back to one field agent. That points to a coordinated ring, although individual owners may have different levels of involvement.",
    },
    next_checks: {
      next_checks: [
        "Review every account and terminal this field agent onboarded",
        "Preserve terminal logs and any available footage for the 41 cash-outs",
        "Assess each terminal owner separately before taking action",
      ],
    },
  },
};
