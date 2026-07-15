import { ShieldAlert, ShieldCheck, ShieldQuestion } from "lucide-react";
import { VOID, PANEL_HI, BONE, CORAL, JADE, MIST } from "../theme.js";

// The classification lands here. Green = cleared, grey = genuinely unsure, coral = fraud.
export default function Verdict({ c }) {
  const isClean = c.fraud_type === "Likely Legitimate";
  const isUnsure = c.fraud_type === "Insufficient Evidence";
  const col = isClean ? JADE : isUnsure ? MIST : CORAL;
  const Icon = isClean ? ShieldCheck : isUnsure ? ShieldQuestion : ShieldAlert;

  return (
    <div
      className="rounded-md overflow-hidden"
      style={{ border: `1px solid ${col}`, animation: "sealIn 500ms cubic-bezier(.2,1.3,.4,1)" }}
    >
      <div className="px-4 py-3 flex items-center gap-3" style={{ background: col }}>
        <Icon size={20} strokeWidth={2.5} style={{ color: VOID }} />
        <div className="min-w-0">
          <div className="fl-mono text-[8px] tracking-[0.25em] uppercase" style={{ color: VOID, opacity: 0.65 }}>
            Classification
          </div>
          <div className="fl-serif font-black text-base leading-tight" style={{ color: VOID }}>
            {c.fraud_type}
          </div>
        </div>
        <span
          className="ml-auto fl-mono text-[10px] font-semibold px-2 py-1 rounded shrink-0"
          style={{ background: "rgba(12,26,28,.15)", color: VOID }}
        >
          {c.confidence}
        </span>
      </div>
      <div className="px-4 py-3 text-sm" style={{ background: PANEL_HI, color: BONE }}>
        {c.verdict_reason}
      </div>
    </div>
  );
}
