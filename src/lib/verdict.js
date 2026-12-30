// Reduces a case's ground truth to the three calls a player can make.
export const CALLS = [
  { key: "fraud", label: "Fraud" },
  { key: "legit", label: "Legitimate" },
  { key: "escalate", label: "Escalate" },
];

export function correctCall(truth) {
  if (/^fraud/i.test(truth.v)) return "fraud";
  if (/^legitimate/i.test(truth.v)) return "legit";
  return "escalate";
}
