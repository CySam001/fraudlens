// 30 synthetic fraud cases across Nigeria, Kenya, and Ghana.
// Each case carries ONLY what an analyst knows at intake:
// source, market, flag reason, account snapshot, history.
// The fraud type is NEVER here — it is the pipeline's output.
// `truth` is hidden ground truth, revealed only on demand.
//
// All data is synthetic. No real customer, transaction, or institutional
// data is used or referenced.

import { Phone, Activity, ClipboardCheck, ArrowUpRight } from "lucide-react";
import { CORAL, AMBER, MIST, JADE } from "../theme.js";

export const SOURCES = {
  victim: { label: "Victim-reported", icon: Phone, color: CORAL },
  system: { label: "System-flagged", icon: Activity, color: AMBER },
  routine: { label: "Routine review", icon: ClipboardCheck, color: MIST },
  escalated: { label: "Escalated", icon: ArrowUpRight, color: JADE },
};

export const LIBRARY = [
  { id: "NG-1042", src: "system", mkt: "Nigeria", flag: "Merchant refund velocity: 7 refunds >NGN 150k in 40 minutes",
    acct: "ACC-77291 · A. Okonkwo · wallet, 14mo tenure",
    h: `Baseline: 8-15 txns/month, NGN 12k-40k, airtime/groceries/transport. Single consistent device.
Day 1-7: normal, 9 small txns.
Day 8: 4 txns to "Bright Star Electronics" (registered merchant, 6mo tenure), NGN 180k each, all approved, all refunded within 40 min.
Day 8: 3 further txns same shape, each from a different device fingerprint.
Day 9: merchant requests payout of accumulated balance to a personal (non-business) account.
Day 9: two unrelated customer accounts show identical refund-then-payout shape with the same merchant.
Device fingerprints across the 7 flagged txns: 5 unique, none matching this account's historical device.`,
    truth: { v: "Fraud — Merchant Fraud (collusive refund abuse)", n: "The merchant is the actor; customer accounts are conduits." } },

  { id: "KE-2210", src: "system", mkt: "Kenya", flag: "Merchant volume 22x 30-day average, same-day settlement requested",
    acct: "MER-4471 · 'Nyeri Fresh Produce' · merchant, 8mo tenure",
    h: `Baseline: 40-60 till payments/day, KES 200-1,500 each, steady for 8 months. Weekly settlement.
Week 2, Day 3: 340 till payments in 6 hours, KES 8,000-15,000 each — far above any historical ticket size.
Payers: 190 unique numbers, 60% registered within the last 21 days.
Day 3, 19:40: merchant requests immediate full settlement; payout bank account was changed 20 minutes prior.
Last field visit (5 months ago): small roadside stall, estimated capacity ~KES 40k/day.`,
    truth: { v: "Fraud — Merchant Fraud (bust-out / cash-out front)", n: "Build tenure, spike, change payout, settle, vanish." } },

  { id: "NG-1188", src: "routine", mkt: "Nigeria", flag: "Periodic merchant category review — MCC mismatch",
    acct: "MER-8802 · 'Grace Tailoring Services' · merchant, 11mo tenure",
    h: `Registered MCC: tailoring/apparel. Expected: low-value, local, in-person.
Observed over 90 days: 91% of inbound volume is card-not-present; average ticket NGN 220,000.
Payer geography: 68% outside Nigeria (UK, US, Canada) — inconsistent with a local tailoring business.
Chargeback rate: 4.1% (platform median for this MCC: 0.3%).
Chargeback reason codes cluster on "goods not received" and "unauthorized transaction".
Merchant has never disputed a chargeback or submitted supporting documentation.
Payout account changed twice in 90 days.`,
    truth: { v: "Fraud — Merchant Fraud (transaction laundering)", n: "A front merchant processing for an undeclared business — likely stolen-card e-commerce." } },

  { id: "NG-1301", src: "victim", mkt: "Nigeria", flag: "Customer reports 3 transfers they did not authorize",
    acct: "ACC-31840 · T. Bakare · wallet, 3yr tenure",
    h: `Baseline: monthly salary credit, 20-30 txns/month, NGN 5k-15k. One device for 3 years. No prior transfer above NGN 60k.
02:14 — password reset requested, approved via SMS OTP.
02:19 — device fingerprint changes: new device, IP geolocated 400km from home city.
02:22 — three transfers to three newly added payees: NGN 250k / 310k / 295k.
02:24 — fourth transfer of NGN 500k declined, insufficient balance.
02:31 — login attempt from the original home-city device and familiar fingerprint. Fails twice (old password).
07:50 — customer calls support to report the transfers.`,
    truth: { v: "Fraud — Account Takeover", n: "The 02:31 failed login from the customer's real device is the tell." } },

  { id: "GH-3055", src: "system", mkt: "Ghana", flag: "Credential-stuffing detection: account in a compromised cluster",
    acct: "ACC-66120 · K. Mensah · MoMo wallet, 2yr tenure",
    h: `Baseline: 12-18 txns/month, GHS 50-400. Predictable evening activity, one device.
Day 1: 43 failed logins across a cluster of 300+ accounts from a shared IP range; this account is one of 6 that succeeded.
Day 1-9: no cash-out. The new session logs in every 2-3 days, checks balance, logs out. No transactions.
Day 10: beneficiary added (number registered 4 days prior).
Day 10-16: six outbound transfers of GHS 380-450, spaced across days — all below the GHS 500 monitoring threshold.
Day 16: customer has not contacted support. Balance down 68%.
The original device has not logged in since Day 1.`,
    truth: { v: "Fraud — Account Takeover (low-and-slow drain)", n: "Deliberately structured under the alerting threshold. The sophistication is patience, not technique." } },

  { id: "NG-1420", src: "victim", mkt: "Nigeria", flag: "Customer reports card charges they don't recognize — card still in their possession",
    acct: "ACC-55102 · I. Chukwu · debit card, 9mo tenure",
    h: `Baseline: in-person POS at 2-3 regular local merchants, NGN 3k-9k, always PIN-authenticated. Card-not-present usage: none in 9 months.
Customer confirms the physical card is in their wallet and was never lost.
Day 1, 22:40 — NGN 900, international gaming platform (CNP, no 3DS challenge).
Day 1, 22:44 — NGN 1,200, digital gift-card retailer (CNP).
Day 1, 23:02 — NGN 185,000, crypto on-ramp (CNP, 3DS attempted and passed).
Day 1, 23:09 — NGN 240,000, electronics e-commerce, ship-to address in a different state (CNP).
Day 1, 23:15 — NGN 400,000 attempt declined, daily limit.
Customer's registered phone shows no OTP/SMS received during this window.
No ATM activity. No in-person POS activity. Everything is card-not-present.`,
    truth: { v: "Fraud — Card-Not-Present Theft", n: "The card data was compromised, not the card. Small charges test the card, then escalation to liquid/resellable goods. No ATM — cameras are avoided." } },

  { id: "KE-2388", src: "system", mkt: "Kenya", flag: "Card-testing pattern: 64 sub-KES 100 authorizations in 9 minutes",
    acct: "CARD-9931 · 51 distinct cards · issuer-side detection",
    h: `Detection is portfolio-wide, not single-account.
09:12-09:21 — 64 authorization attempts across 51 distinct card numbers, all KES 20-90, all to one foreign merchant (a donation platform).
Approval rate: 11% (6 of 64). Failures are mostly CVV/expiry mismatch.
09:40-11:20 — each of the 6 approved cards receives a CNP charge of KES 40,000-85,000 across three digital-goods merchants.
None of the 6 cards has prior CNP history. None of the 6 cardholders has reported anything yet.
Common thread across all 51 cards: each was used at the same physical POS terminal (a Nairobi fuel station) within a 3-week window two months ago.`,
    truth: { v: "Fraud — Card-Not-Present Theft (card testing after POS skimming)", n: "Micro-charges validate which stolen cards are live; the shared POS is the compromise point." } },

  { id: "NG-1466", src: "system", mkt: "Nigeria", flag: "Recurring-billing anomaly: 14 new subscriptions in 48 hours",
    acct: "ACC-40219 · B. Adeyemi · debit card, 2yr tenure",
    h: `Baseline: 2 active recurring subscriptions (streaming, data plan) for 18 months. Occasional CNP e-commerce, NGN 5k-25k.
Day 1: 14 new recurring subscriptions authorized within 48 hours, NGN 3,500-9,000 each, all to obscure international digital-service merchants.
Each is individually below the customer's normal spend ceiling and below the CNP alert threshold.
Combined monthly recurring exposure: NGN 84,000/month.
No 3DS challenge triggered on any (all fell under the low-value exemption threshold).
The card was used at a compromised e-commerce checkout 3 weeks prior (that merchant has since been flagged industry-wide).
Customer has not reported anything.`,
    truth: { v: "Fraud — Card-Not-Present Theft (subscription farming)", n: "Deliberately sized under thresholds. A slow bleed rather than a single hit — often unnoticed for months." } },

  { id: "NG-1512", src: "system", mkt: "Nigeria", flag: "Dormancy-then-cash-out shape matched across a 5-account cluster",
    acct: "ACC-90217 · 'O. Adigun' · wallet, 47 days tenure",
    h: `Onboarding: identity documents matched, liveness check passed, clean against the shared industry blacklist.
Days 1-40: near-total dormancy. Two small inbound transfers (NGN 5k, 8k) from unrelated new accounts. No outbound, no airtime, no bills, no merchant activity.
Days 41-46: small transactions begin — resembling "normal user" behavior (groceries, transport) but the timing is unnaturally regular, the same 3 merchant categories, near-identical amounts daily.
Day 47: single outbound transfer of NGN 1,200,000 to a newly added payee, immediately followed by an account-closure request.
Cross-reference: the onboarding device fingerprint appears on 4 other accounts opened in the same 10-day window, each with the same dormancy-then-cash-out shape.`,
    truth: { v: "Fraud — Synthetic Identity", n: "The manufactured 'normal behavior' phase is the sophistication. Device reuse across the cohort is what breaks it." } },

  { id: "KE-2501", src: "routine", mkt: "Kenya", flag: "Periodic thin-file portfolio review",
    acct: "ACC-33810 · 'J. Kariuki' · wallet + credit line, 11mo tenure",
    h: `Onboarding 11 months ago: ID verified, biometric passed, no prior credit history (thin file — unremarkable for this segment).
Months 1-8: patient, consistent, small-value activity. Airtime, utilities, small P2P. Never misses a repayment on a small starter credit line.
Credit limit raised three times on good behavior: KES 5,000 → 20,000 → 60,000 → 150,000.
Months 9-10: uses the full limit each cycle, repays in full and early. Limit raised to KES 400,000.
Month 11, Day 3: full KES 400,000 drawn down, plus a wallet balance of KES 180,000 transferred out across 6 payees in 90 minutes.
No repayment. Account goes silent. Registered phone number now unreachable.
Cross-reference: the registered address matches 3 other accounts with the same 11-month build-and-bust shape.`,
    truth: { v: "Fraud — Synthetic Identity (bust-out)", n: "Eleven months of genuinely good behavior was the investment. Nothing looked wrong until the exit — this is the sophisticated end." } },

  { id: "GH-3140", src: "system", mkt: "Ghana", flag: "Onboarding device-fingerprint cluster: 9 accounts, 1 device, 6 days",
    acct: "ACC-71903 · 'E. Boateng' + 8 linked · MoMo, 6-12 days tenure",
    h: `9 accounts onboarded over 6 days. Each passed document verification and liveness checks independently.
All 9 share the same device fingerprint at onboarding. The identity documents are all distinct and all pass validation.
Selfie/liveness images across the 9 are distinct but share near-identical lighting, background, and framing.
None of the 9 has transacted beyond a single GHS 10 inbound each.
3 of the 9 have already added the same beneficiary account.
The identity documents, checked against the national register, correspond to real people — none of whom have any other financial footprint.`,
    truth: { v: "Fraud — Synthetic Identity (onboarding farm)", n: "Real stolen identity data + fabricated/AI-generated biometrics. It passed because document and biometric were verified separately, never against each other." } },

  { id: "NG-1587", src: "system", mkt: "Nigeria", flag: "Structuring: 31 inbound, 1 outbound, 96% pass-through in 72 hours",
    acct: "ACC-22047 · S. Eze · wallet, 5mo tenure",
    h: `Baseline: light, irregular use. Small inbound from 2-3 known contacts. Balance rarely exceeds NGN 30,000.
Day 1-3: 31 inbound transfers from 31 distinct accounts, NGN 45,000-95,000 each — all below the NGN 100k reporting threshold.
Senders: no prior relationship with this account. 22 of the 31 sender accounts are themselves under 60 days old.
Day 3: single outbound transfer of NGN 2,080,000 (96% of everything received) to one beneficiary.
That beneficiary fans the funds out again to 8 further accounts within 40 minutes.
Account holder's stated occupation at onboarding: student.
Account holder retained roughly 4% of throughput.`,
    truth: { v: "Fraud — Money Laundering / Mule Account", n: "Textbook layering. The ~4% retained is the mule's commission." } },

  { id: "GH-3208", src: "escalated", mkt: "Ghana", flag: "Escalated from case GH-3055 — received funds from a confirmed-fraud transfer",
    acct: "ACC-88301 · A. Owusu · MoMo, 4mo tenure, age 21",
    h: `Escalation origin: appeared as a beneficiary in a confirmed account-takeover case.
Baseline: student, small irregular activity, GHS 20-150.
Last 90 days: receives GHS 300-500 from unrelated accounts roughly weekly, in a salary-like rhythm.
Within 24-48h of each inbound, ~85% is forwarded to one of two consistent onward accounts. ~15% retained.
No merchant registration, no declared business.
When contacted, the holder states they are "helping a friend receive payments" and were told it was for an online business.
The holder's own spending pattern is unchanged and modest throughout.`,
    truth: { v: "Fraud — Money Laundering / Mule Account (recruited mule)", n: "Likely a recruited, possibly semi-witting mule. Treatment differs from a professional launderer — that distinction matters for how this is escalated." } },

  { id: "KE-2644", src: "routine", mkt: "Kenya", flag: "AML periodic review — layering pattern across linked wallets",
    acct: "ACC-51120 · D. Wanjiru · wallet, 2yr tenure",
    h: `Baseline (year 1): ordinary retail use, KES 2,000-20,000, salary-like inbound.
Month 14 onward: the pattern changes.
Inbound: 8-12 transfers/week from a rotating set of accounts, KES 60,000-90,000 each. Senders rarely repeat more than twice.
Outbound: funds move within 24h to a set of 4 accounts, then onward to crypto P2P off-ramps.
No single transaction exceeds the KES 100,000 reporting threshold, but weekly throughput is KES 600,000-900,000.
Declared occupation: retail assistant. Declared income: KES 35,000/month.
Throughput is roughly 20x declared income. Retained balance stays near zero.
The holder has opened 3 additional wallets at other institutions in the same period (per shared industry data).`,
    truth: { v: "Fraud — Money Laundering (layering to crypto off-ramp)", n: "Income-to-throughput mismatch is the anchor signal; sub-threshold structuring is deliberate." } },

  { id: "NG-1699", src: "victim", mkt: "Nigeria", flag: "Customer reports losing phone service, then funds gone",
    acct: "ACC-19233 · F. Adebayo · wallet, 4yr tenure",
    h: `Baseline: stable 4-year account, salary inbound, predictable spend, one device, one SIM.
Day 0, 14:20 — the customer's phone loses network service. They assume a network outage (common) and do not act for ~5 hours.
Day 0, 14:31 — the SIM is registered to a new device (per telco data shared with the institution).
Day 0, 14:44 — password reset initiated on the wallet. OTP delivered to the new SIM. Reset succeeds.
Day 0, 14:52 — daily transfer limit raised via in-app request (OTP-confirmed on the new SIM).
Day 0, 15:05-15:40 — four transfers: NGN 400k / 380k / 420k / 350k, to four newly added payees.
Day 0, 19:30 — the customer visits a telco store, discovers the SIM was swapped, and calls the institution.
The wallet's fraud rules did not fire: the OTP was valid, the device was new but OTP-verified, and each transfer was within the newly raised limit.`,
    truth: { v: "Fraud — SIM-Swap Enabled Takeover", n: "Every control was technically satisfied. The compromise happened upstream, at the telco. This is why SMS-OTP is a weak second factor." } },

  { id: "KE-2712", src: "victim", mkt: "Kenya", flag: "Customer reports funds withdrawn after a 'network upgrade' phone call",
    acct: "ACC-44087 · P. Ochieng · M-Pesa wallet, 6yr tenure",
    h: `Day 0, 11:00 — the customer receives a call from someone claiming to be the mobile operator, saying their line needs a "network upgrade", and asking them to confirm ID details.
Day 0, 11:20 — a SIM swap is processed at an agent outlet using the ID details supplied on the call plus a physical ID (the customer's ID was reported stolen 6 weeks ago; the report was filed with police but not the telco).
Day 0, 11:45 — the attacker registers the SIM on a new handset.
Day 0, 12:10-12:50 — wallet PIN reset via the standard SMS-based flow. Six withdrawals through three different agent outlets, KES 40,000-70,000 each.
Day 0, 13:30 — the customer's own phone still shows no service; they visit an agent and find the balance gone.
The three agent outlets used are all within 3km of each other; two share the same registered owner.`,
    truth: { v: "Fraud — SIM-Swap Enabled Takeover (with agent complicity indicators)", n: "Social engineering + a stolen physical ID + likely complicit agents. Multi-layer, not a single technical exploit." } },

  { id: "NG-1755", src: "escalated", mkt: "Nigeria", flag: "Escalated by ops: suspected agent POS cash-out ring across 6 terminals",
    acct: "AGENT-3390 + 5 linked terminals · agent network, 1-3yr tenure",
    h: `Six agent POS terminals, geographically dispersed, different registered owners.
Pattern (90 days): each terminal processes a cluster of cash-out transactions in the 30-90 minutes immediately following a confirmed account takeover elsewhere on the platform.
Correlation: 41 of the 58 confirmed-ATO cases in the period had funds withdrawn at one of these 6 terminals.
Base rate: these 6 terminals are 0.3% of the agent network.
In isolation, each terminal's transaction profile looks unremarkable — volumes and ticket sizes sit within normal agent ranges.
4 of the 6 terminal owners were onboarded by the same field agent.
That field agent's other onboardings show a 9x elevated ATO-linked cash-out rate versus network baseline.
No single terminal would have tripped a threshold on its own.`,
    truth: { v: "Fraud — Insider-assisted / agent collusion ring", n: "Invisible at the account level. It only surfaces by correlating across cases and onboarding lineage. The genuinely sophisticated end." } },

  { id: "GH-3311", src: "victim", mkt: "Ghana", flag: "Customer reports being deceived into sending GHS 48,000",
    acct: "ACC-90455 · R. Asante · MoMo, 3yr tenure",
    h: `The customer states they were contacted over WhatsApp by someone impersonating a contractor they were already expecting an invoice from.
The attacker had accurate details: the correct project name, the correct approximate amount, and a reference to a real prior conversation.
Day 0: the customer receives an invoice with new payment details, "because the old account is having issues."
Day 0, 15:20 — the customer authorizes a GHS 48,000 transfer themselves. Correct PIN, own device, own SIM, no authentication anomalies.
Day 0, 15:24 — the receiving account (opened 9 days prior) forwards 94% onward within 4 minutes.
Day 2 — the real contractor contacts the customer about the overdue invoice. The fraud is discovered.
Every authentication and device signal on the outbound transfer is clean. The customer genuinely made the payment.`,
    truth: { v: "Fraud — Authorized Push Payment (social engineering)", n: "The hardest class to detect: the customer is the legitimate actor. Detection has to come from the receiving side (9-day-old account, 94% instant pass-through), not the sending side." } },

  { id: "NG-1801", src: "system", mkt: "Nigeria", flag: "Velocity rule: single-day spend 14x the 90-day average",
    acct: "ACC-60114 · M. Ibrahim · wallet, 5yr tenure",
    h: `Baseline: NGN 180k/month spend, salary inbound of ~NGN 400k on the 28th.
Day 28: salary credit NGN 400k, plus an additional NGN 1,150,000 inbound labeled by the employer as "13th month / annual bonus".
Day 29: NGN 890,000 outbound to a registered furniture retailer (6yr platform tenure, low chargeback rate).
Day 29: NGN 220,000 to a school (recognized education biller).
Day 30: NGN 95,000 on groceries and household items at the usual merchants.
Device: unchanged, same as the last 5 years. Location: unchanged. The retailer and school are new payees, but both are legitimate registered billers.
No authentication anomalies. The customer has not reported anything. Balance remains positive.`,
    truth: { v: "Legitimate — false alarm", n: "A bonus plus a large planned purchase. The velocity rule fired on amount alone with no behavioral context. This is the false-positive tax that eats analyst hours." } },

  { id: "KE-2855", src: "system", mkt: "Kenya", flag: "Impossible-travel rule: Nairobi then Dubai within 6 hours",
    acct: "ACC-70200 · L. Mutiso · wallet, 3yr tenure",
    h: `Baseline: stable, Nairobi-based, consistent device, KES 3,000-25,000 transactions.
Day 0, 06:10 — login, Nairobi, usual device.
Day 0, 06:30 — airline merchant charge, KES 62,000 (Nairobi–Dubai, same-day departure), 3DS challenge passed.
Day 0, 11:55 — login from a Dubai IP. Same device fingerprint. Same handset.
Day 0-4 — transactions in Dubai: hotel, restaurants, retail. Ticket sizes elevated but proportionate to travel; merchant categories consistent with the customer's normal spend types.
Day 5 — login from a Nairobi IP, same device. Normal activity resumes.
No authentication failures. No new payees. No new devices. The customer did not notify the institution of travel (they were not required to).`,
    truth: { v: "Legitimate — false alarm", n: "The 'impossible travel' was a flight the customer paid for on this same account five hours earlier. Same device throughout. The exculpatory evidence was already in the transaction history." } },

  { id: "NG-1877", src: "system", mkt: "Nigeria", flag: "Merchant volume spike: 8x monthly average",
    acct: "MER-5510 · 'Chinelo Fabrics' · merchant, 4yr tenure",
    h: `Baseline: NGN 2-3M/month, seasonal, in-person plus some CNP. Steady for 4 years.
December: NGN 19.4M volume in a single month.
Ticket sizes: unchanged (NGN 15k-60k), consistent with the normal product range.
Payer count: 6x normal. Payer accounts: predominantly established, aged accounts with long histories.
Chargebacks: 0.2% — below the platform median and below this merchant's own historical rate.
Refunds: 1.1%, in line with prior years.
Payout account: unchanged for 4 years; no payout change requested.
Prior Decembers showed 3.5x, 4.1x, and 3.8x spikes. This December: 8x.
The merchant opened a second physical location in October (documented, verified by field visit).`,
    truth: { v: "Legitimate — false alarm", n: "Festive-season trading plus a documented second location. Volume alone is not a fraud signal; no chargebacks, no payout change, and no ticket-size distortion all point legitimate." } },

  { id: "GH-3402", src: "system", mkt: "Ghana", flag: "New device fingerprint + PIN reset within 10 minutes",
    acct: "ACC-55780 · Y. Darko · MoMo, 2yr tenure",
    h: `Baseline: consistent single device for 2 years. Regular, modest activity.
Day 0, 17:02 — a new device fingerprint registers.
Day 0, 17:09 — PIN reset completed via OTP.
Day 0, 17:15 — small test transaction: GHS 5 airtime top-up, at the customer's usual airtime merchant, the usual amount.
Day 0-14 — activity resumes at exactly the historical pattern: same merchants, same amounts, same times of day, same beneficiaries (all pre-existing, none new).
The old device never logs in again.
Location: unchanged throughout (same cell-tower cluster as the prior 2 years).
No new payees. No elevated amounts. No cash-out. The customer has not reported anything.`,
    truth: { v: "Legitimate — false alarm", n: "The customer bought a new phone. The giveaway: post-reset behavior is identical to pre-reset behavior. Fraudsters change behavior; owners don't." } },

  { id: "NG-1934", src: "victim", mkt: "Nigeria", flag: "Customer reports 4 card transactions they 'didn't make'",
    acct: "ACC-48810 · H. Yusuf · debit card, 3yr tenure",
    h: `The customer reports 4 CNP transactions over 6 days: NGN 12k, 8k, 15k, 22k — gaming and food-delivery merchants.
The card is physically in the customer's possession and was never lost.
Device used for all 4: a tablet registered to the account 14 months ago and used regularly — the customer's own household tablet.
IP/location: the customer's home network for all 4.
No authentication anomalies. No 3DS failures.
All 4 merchants are ones the household has transacted with before.
The customer's position on a follow-up call: "I definitely didn't authorize these."
The tablet has one other linked user profile: a family member, age 16, who has placed the household's food-delivery orders before.
No indicators of external compromise anywhere in the session data.`,
    truth: { v: "Legitimate (no external fraud) — likely first-party / familial use", n: "Handled as fraud, this is a chargeback loss. Handled correctly, it's a household conversation. Analysts must distinguish 'unauthorized' from 'unrecognized' — while staying alert that this shape can also be genuine first-party fraud." } },

  { id: "KE-2988", src: "system", mkt: "Kenya", flag: "Merchant refund rate spiked from 0.9% to 11% in two weeks",
    acct: "MER-6621 · 'Coast Electronics Ltd' · merchant, 5yr tenure",
    h: `Baseline: refund rate 0.8-1.1% for 5 years. Stable volume. No payout changes.
Weeks 1-2: refund rate rises to 11%.
The refunds are all merchant-initiated, all to the original payment method (no third-party payouts), all within normal refund windows.
Refund reasons logged: "faulty unit — batch recall".
Refunded customers: long-tenured accounts, geographically dispersed, no clustering, no device overlap.
Merchant volume in the same period: unchanged.
Payout account: unchanged for 5 years; no change requested.
The merchant proactively notified platform support about a supplier batch defect in week 1 — the ticket exists.
Refunded amounts match the original transaction amounts exactly in every case.`,
    truth: { v: "Legitimate — false alarm", n: "A real product recall. Refunds to the original method, no payout change, dispersed customers, and a support ticket the merchant raised themselves — all inconsistent with refund abuse." } },

  { id: "NG-2001", src: "routine", mkt: "Nigeria", flag: "AML review: inbound foreign volume 6x prior year",
    acct: "ACC-33055 · O. Nwachukwu · wallet, 6yr tenure",
    h: `Baseline: modest local activity plus a regular inbound remittance from one UK sender (a sibling), NGN 150k-200k/month for 6 years.
Current year: inbound remittance rises to NGN 900k-1.2M/month.
Senders: the same UK sibling, plus two new senders — also UK-based, surname matching the account holder's.
Outbound: funds go to a hospital biller (recurring, NGN 600k/month), a school biller, and normal household spend.
No cash-out. No crypto. No onward P2P fan-out. The balance draws down steadily to near zero each month, consistent with expenses.
Contacted during review, the customer states a parent is receiving ongoing medical treatment and the family is contributing.
The hospital biller is a registered, verified healthcare provider. Payments match invoice amounts.`,
    truth: { v: "Legitimate — false alarm", n: "A family medical crisis. Volume rose, but the destination of the money is fully explicable and there is no layering, structuring, or extraction." } },

  { id: "NG-2088", src: "system", mkt: "Nigeria", flag: "High-throughput pass-through pattern on a personal account",
    acct: "ACC-27700 · C. Okafor · wallet, 18mo tenure",
    h: `Inbound: 40-70 transfers/week from many distinct accounts, NGN 20,000-90,000 each.
Outbound: rapid, mostly within 24-72h, to a small set of recurring beneficiaries (6-8 repeat accounts).
Retained margin: 5-8% of throughput, consistent.
Declared occupation at onboarding: "trader". No merchant registration — operating as a personal account.
Senders: mixed tenure. Roughly half are established accounts; half are under 90 days old.
Beneficiaries: 6 of the 8 recurring beneficiaries are registered, verified businesses. 2 are personal accounts.
Volume has been steady, not spiking — this pattern has run consistently for 11 months.
No customer complaints against this account. No chargebacks. No confirmed-fraud funds traced into it.
Contacted, the holder describes an informal cross-border goods-trading business and offers to provide invoices.`,
    truth: { v: "AMBIGUOUS — could be an informal trading business OR a mule operation", n: "The 5-8% margin reads as either a trading margin or a mule commission. Steady 11-month operation and verified business beneficiaries lean legitimate; unregistered status and new-account senders lean suspicious. This genuinely needs the invoices before anyone can call it." } },

  { id: "KE-3100", src: "victim", mkt: "Kenya", flag: "Customer reports ATO — but every signal points to their own device",
    acct: "ACC-19822 · N. Kimani · wallet, 4yr tenure",
    h: `The customer reports 5 transfers totaling KES 310,000 as unauthorized.
Device: the customer's own, registered 4 years, with no new device registration in the period.
Location: the customer's home cell tower.
Authentication: correct PIN, no failed attempts, no reset, no OTP anomalies.
Beneficiaries: 3 new accounts, 2 previously used by this customer.
Timing: 21:00-21:40 — within the customer's normal activity window.
The 3 new beneficiary accounts were closed within 48h of receiving funds, and 2 of them have appeared in other confirmed fraud cases.
The account had received a large inbound payment (KES 400,000, property sale) 3 days prior.
The customer is adamant they did not make the transfers and has filed a police report.
No malware indicators. No remote-access session detected. No SIM anomaly. The customer says the phone was "with me the whole time."`,
    truth: { v: "AMBIGUOUS — first-party fraud OR a coerced/duress transfer OR an undetected on-device compromise", n: "The beneficiary accounts appearing in other fraud cases is real corroboration — but every device and auth signal says the legitimate user did this. Could be duress, could be first-party fraud, could be a compromise the institution can't see. Do not call this one without more work." } },

  { id: "GH-3520", src: "routine", mkt: "Ghana", flag: "Merchant review: partial risk signals, incomplete data",
    acct: "MER-2204 · 'Accra Digital Services' · merchant, 7mo tenure",
    h: `Chargeback rate: 1.9% — elevated versus the 0.3% platform median, but not extreme.
Volume: moderate, growing steadily. No spikes.
Payout account: changed once, 4 months ago. The change was documented (a bank consolidation letter was provided and verified as genuine).
Ticket sizes: consistent with the declared MCC (digital services).
CNP share: 88% — high, but expected for the declared business type.
Payer geography: 40% international — plausible for digital services, but the merchant declared a domestic-only customer base at onboarding.
Field visit: never conducted (the merchant is fully remote/digital; the platform has no process for verifying a digital-only business).
Customer complaints: 3 in 7 months, all "service not delivered", all refunded by the merchant without dispute.
Supporting documentation requested twice by the platform. The merchant responded once, partially.`,
    truth: { v: "AMBIGUOUS — insufficient evidence either way", n: "Nothing here is disqualifying and nothing clears it. The honest output is 'escalate for documentation', not a verdict. A model that confidently calls this fraud is overfitting; one that clears it is negligent." } },

  { id: "NG-2155", src: "system", mkt: "Nigeria", flag: "Thin-file account matched 3 of 7 synthetic-identity heuristics",
    acct: "ACC-81044 · 'D. Eze' · wallet, 5mo tenure, age 19",
    h: `Matched heuristics: (1) no prior financial footprint at onboarding, (2) low activity in months 1-3, (3) a recent step-up in transaction values.
Did NOT match: device fingerprint reuse, address clustering, dormancy-then-single-cash-out, coordinated onboarding cohort.
Months 1-3: sparse activity. Small airtime purchases, occasional transfers to two contacts.
Month 4: first inbound salary-like payment, NGN 120,000, from a registered company (verified employer, real business).
Months 4-5: activity increases — but organically. Varied merchants, varied amounts, irregular timing. Transport, food, data, a clothing retailer.
Beneficiaries: 3 new, all long-tenured personal accounts (plausibly friends and family).
No cash-out behavior. The balance accumulates modestly rather than being extracted.
Age 19, first job, first formal financial account — a genuinely thin file is the expected condition for this segment.`,
    truth: { v: "AMBIGUOUS — leans legitimate (young first-time user), but the heuristics fire on the same shape", n: "This is the false-positive trap for synthetic-identity detection in African markets specifically: a large share of genuine first-time users are thin-file and 'appear from nowhere'. Models trained on data-rich Western populations flag them constantly. Getting this wrong denies a real person access." } },

  { id: "KE-3288", src: "routine", mkt: "Kenya", flag: "AML review: crypto P2P activity, high velocity, income mismatch",
    acct: "ACC-62310 · T. Njoroge · wallet, 3yr tenure",
    h: `Activity: 20-40 transactions/week, KES 30,000-90,000 each, both inbound and outbound.
Counterparties: a wide, rotating set — but with meaningful repeat business (roughly 30% appear more than five times).
Funds route to and from crypto P2P exchange platforms — in both directions. This is not one-way extraction.
Retained margin: 2-4%, consistent with a P2P trading spread.
Declared occupation: "self-employed". Declared income at onboarding: KES 60,000/month. Throughput: ~KES 1.2M/week.
No single transaction exceeds the reporting threshold — but ticket sizes are also consistent with typical P2P trade sizes, so this may be incidental rather than deliberate structuring.
No confirmed-fraud funds have been traced into or out of the account in 3 years.
The holder is publicly identifiable as a P2P crypto trader (a verifiable profile on a major P2P platform, long trading history, high completion rate).
Kenya's regulatory treatment of P2P crypto trading is evolving; the activity is not clearly illegal.`,
    truth: { v: "AMBIGUOUS — plausible legitimate P2P trading OR a layering vehicle", n: "Every signal that says 'launderer' (throughput vs income, sub-threshold sizing, rotating counterparties) is also a signal that says 'active P2P trader'. Bidirectional flow and a verifiable public trading profile lean legitimate. The honest call is escalate for source-of-funds, not a fraud verdict." } },
];
