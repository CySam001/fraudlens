import { PANEL, PANEL_HI, LINE, BONE, AMBER, CORAL, JADE, MIST } from "../theme.js";
import { CALLS, correctCall } from "../lib/verdict.js";

const COL = { fraud: CORAL, legit: JADE, escalate: AMBER };

// The visitor plays analyst: read the file, make a call, see the answer.
export default function YourCall({ c, call, onCall, tally, onNext }) {
  const right = correctCall(c.truth);
  const hit = call === right;
  const label = (k) => CALLS.find((x) => x.key === k).label;

  return (
    <div className="rounded-md p-4 mb-3" style={{ background: PANEL, border: `1px solid ${AMBER}` }}>
      <div className="flex items-center justify-between mb-2">
        <span className="fl-mono text-[11px] tracking-[0.15em] uppercase" style={{ color: AMBER }}>
          You're the analyst
        </span>
        <span className="fl-mono text-[11px]" style={{ color: MIST }}>
          {tally.right}/{tally.total} correct
        </span>
      </div>
      {!call ? (
        <>
          <p className="text-sm mb-3" style={{ color: BONE }}>
            Read the case file. What's your call?
          </p>
          <div className="grid grid-cols-3 gap-2">
            {CALLS.map((x) => (
              <button
                key={x.key}
                onClick={() => onCall(x.key, x.key === right)}
                className="py-2.5 rounded-md text-sm font-semibold"
                style={{ background: PANEL_HI, color: COL[x.key], border: `1px solid ${COL[x.key]}` }}
              >
                {x.label}
              </button>
            ))}
          </div>
        </>
      ) : (
        <div role="status">
          <p className="text-sm font-semibold mb-2" style={{ color: hit ? JADE : CORAL }}>
            {hit ? "Good call." : `You said ${label(call)}. The answer is ${label(right)}.`}
          </p>
          <p className="fl-serif font-bold text-base mb-1" style={{ color: BONE }}>
            {c.truth.v}
          </p>
          <p className="text-sm leading-relaxed mb-3" style={{ color: "#C6D3D0" }}>
            {c.truth.n}
          </p>
          <button
            onClick={onNext}
            className="w-full py-2.5 rounded-md text-sm font-semibold"
            style={{ border: `1px solid ${LINE}`, color: BONE, background: PANEL_HI }}
          >
            Next case
          </button>
        </div>
      )}
    </div>
  );
}
