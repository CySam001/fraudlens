import { Lock } from "lucide-react";
import { LINE, MIST, CORAL, AMBER, JADE } from "../theme.js";

// Risk dial. The number is derived from weighed evidence, not assigned.
export default function Gauge({ score, sealed, tone }) {
  const pct = Math.min(100, Math.max(0, score));
  const ring =
    tone === "clean" ? JADE : tone === "unsure" ? MIST : pct > 63 ? CORAL : pct > 30 ? AMBER : MIST;
  const R = 42;
  const C = 2 * Math.PI * R;

  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: 116, height: 116 }}>
      <svg width="116" height="116" className="-rotate-90">
        <circle cx="58" cy="58" r={R} fill="none" stroke={LINE} strokeWidth="7" />
        <circle
          cx="58"
          cy="58"
          r={R}
          fill="none"
          stroke={ring}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C - (C * pct) / 100}
          style={{ transition: "stroke-dashoffset 800ms cubic-bezier(.2,.8,.3,1), stroke 400ms" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        {sealed ? (
          <Lock size={20} style={{ color: MIST }} />
        ) : (
          <>
            <span className="fl-mono font-bold text-2xl" style={{ color: ring }}>
              {Math.round(pct)}
            </span>
            <span className="fl-mono text-[8px] tracking-[0.2em] uppercase" style={{ color: MIST }}>
              risk
            </span>
          </>
        )}
      </div>
    </div>
  );
}
