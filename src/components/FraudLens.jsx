import { useState, useEffect } from "react";
import { Loader2, Radar, Shuffle, Eye } from "lucide-react";
import { VOID, PANEL, PANEL_HI, LINE, BONE, AMBER, CORAL, JADE, MIST } from "../theme.js";
import { LIBRARY, SOURCES } from "../data/cases.js";
import { STEPS } from "../lib/pipeline.js";
import { analyze } from "../lib/claude.js";
import Gauge from "./Gauge.jsx";
import Verdict from "./Verdict.jsx";
import YourCall from "./YourCall.jsx";
import { SAMPLES } from "../data/samples.js";
import { DEMO } from "../lib/mode.js";

const W = { high: 30, medium: 17, low: 8 };
const SC = { high: CORAL, medium: AMBER, low: MIST };

const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));
const START = DEMO ? LIBRARY.findIndex((x) => x.id === "KE-2855") : 0;

export default function FraudLens() {
  const [idx, setIdx] = useState(START);
  const [filter, setFilter] = useState("all");
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(-1);
  const [r, setR] = useState({});
  const [err, setErr] = useState(null);
  const [score, setScore] = useState(0);
  const [reveal, setReveal] = useState(false);
  const [browse, setBrowse] = useState(!DEMO);
  const [calls, setCalls] = useState({});

  const c = LIBRARY[idx];
  const sample = SAMPLES[c.id];
  const canRun = !DEMO || !!sample;
  const made = Object.values(calls);
  const tally = { right: made.filter((x) => x.hit).length, total: made.length };
  const shown = filter === "all" ? LIBRARY : LIBRARY.filter((x) => x.src === filter);
  const started = running || Object.keys(r).length > 0;
  const done = !!r.next_checks;
  const ft = r.classification?.fraud_type;
  const tone = ft === "Likely Legitimate" ? "clean" : ft === "Insufficient Evidence" ? "unsure" : "fraud";

  const target = (r.anomalies?.anomalies || []).reduce(
    (s, a) => s + (a.direction === "exculpatory" ? -(W[a.severity] || 10) * 0.5 : W[a.severity] || 12),
    0
  );

  useEffect(() => {
    const t = setTimeout(() => setScore(Math.max(0, target)), 60);
    return () => clearTimeout(t);
  }, [target]);

  const status = !started ? "SEALED" : done ? "CLOSED" : "UNDER REVIEW";
  const statusCol = !started ? MIST : done ? (tone === "fraud" ? CORAL : tone === "clean" ? JADE : MIST) : AMBER;

  function load(i) {
    setIdx(i);
    setR({});
    setScore(0);
    setErr(null);
    setReveal(false);
    setBrowse(false);
  }

  // Next case the visitor has not called yet, wrapping round the library.
  function next() {
    for (let n = 1; n <= LIBRARY.length; n++) {
      const j = (idx + n) % LIBRARY.length;
      if (!calls[LIBRARY[j].id]) return load(j);
    }
    setCalls({});
    load(START);
  }

  async function run() {
    setErr(null);
    setR({});
    setScore(0);
    setReveal(false);
    setRunning(true);
    setBrowse(false);
    let acc = {};
    try {
      for (let i = 0; i < STEPS.length; i++) {
        setStep(i);
        let out;
        if (DEMO) {
          await pause(650);
          out = sample[STEPS[i].key];
        } else {
          out = await analyze(STEPS[i].p(c, acc));
        }
        acc = { ...acc, [STEPS[i].key]: out };
        setR({ ...acc });
      }
    } catch (e) {
      setErr(e.message || "Something went wrong reviewing this case. Try again.");
    } finally {
      setRunning(false);
      setStep(-1);
    }
  }

  const SrcIcon = SOURCES[c.src].icon;

  return (
    <div style={{ background: VOID, minHeight: "100vh" }} className="w-full">
      <div className="max-w-6xl mx-auto px-5 py-8" style={{ fontFamily: "'Inter',sans-serif" }}>
        {/* header */}
        <div className="flex items-center justify-between mb-1 flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <Radar size={20} style={{ color: AMBER }} />
            <span className="fl-serif font-black text-2xl" style={{ color: BONE }}>
              FraudLens
            </span>
            <span
              className="fl-mono text-[10px] tracking-[0.2em] px-1.5 py-0.5 rounded"
              style={{ color: MIST, border: `1px solid ${LINE}` }}
            >
              DEMO
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full"
              style={{ background: statusCol, animation: status === "UNDER REVIEW" ? "pulseDot 1s infinite" : "none" }}
            />
            <span className="fl-mono text-xs tracking-[0.2em]" style={{ color: statusCol }}>
              {status}
            </span>
          </div>
        </div>
        <p className="text-sm mb-4" style={{ color: MIST }}>
          Cases arrive the way they do in real operations — victim-reported, system-flagged, routine review, or
          escalated. <span style={{ color: BONE }}>The fraud type is never an input. It's what the pipeline has to work out.</span>
        </p>

        <div
          className="fl-mono text-[11px] px-3 py-2 mb-5 rounded"
          style={{ background: PANEL, color: AMBER, border: `1px solid ${LINE}` }}
        >
          ⚠ SYNTHETIC DATA ONLY — 30 constructed cases across Nigeria, Kenya, and Ghana. No real customer,
          transaction, or institutional data is used or referenced.
        </div>

        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-5">
          {/* LEFT */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="fl-mono text-[10px] tracking-[0.2em] uppercase" style={{ color: MIST }}>
                Case Queue · {LIBRARY.length}
              </span>
              <div className="flex gap-1.5">
                <button
                  onClick={() => setBrowse(!browse)}
                  className="fl-mono text-[10px] px-2 py-1 rounded"
                  style={{ color: MIST, border: `1px solid ${LINE}` }}
                >
                  {browse ? "Hide queue" : "Browse queue"}
                </button>
                <button
                  disabled={running}
                  onClick={() => load(Math.floor(Math.random() * LIBRARY.length))}
                  className="fl-mono text-[10px] px-2 py-1 rounded flex items-center gap-1"
                  style={{ color: AMBER, border: `1px solid ${AMBER}` }}
                >
                  <Shuffle size={10} /> Random
                </button>
              </div>
            </div>

            {browse && (
              <div className="mb-3 rounded-md overflow-hidden" style={{ border: `1px solid ${LINE}` }}>
                <div className="flex gap-1 px-2 py-2 flex-wrap" style={{ background: PANEL_HI }}>
                  {["all", ...Object.keys(SOURCES)].map((f) => (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className="fl-mono text-[9px] px-2 py-1 rounded uppercase tracking-wider"
                      style={{
                        background: filter === f ? AMBER : "transparent",
                        color: filter === f ? VOID : MIST,
                        border: `1px solid ${filter === f ? AMBER : LINE}`,
                      }}
                    >
                      {f === "all" ? "All" : SOURCES[f].label.split("-")[0]}
                    </button>
                  ))}
                </div>
                <div className="scroll max-h-56 overflow-auto" style={{ background: PANEL }}>
                  {shown.map((x) => {
                    const I = SOURCES[x.src].icon;
                    const on = x.id === c.id;
                    return (
                      <button
                        key={x.id}
                        disabled={running}
                        onClick={() => load(LIBRARY.indexOf(x))}
                        className="w-full text-left px-3 py-2 flex items-start gap-2"
                        style={{
                          background: on ? PANEL_HI : "transparent",
                          borderLeft: `2px solid ${on ? AMBER : "transparent"}`,
                          borderBottom: `1px solid ${LINE}`,
                        }}
                      >
                        <I size={12} style={{ color: SOURCES[x.src].color, marginTop: 3 }} className="shrink-0" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="fl-mono text-[10px] font-semibold" style={{ color: on ? BONE : MIST }}>
                              {x.id}
                            </span>
                            <span className="fl-mono text-[9px]" style={{ color: MIST }}>
                              {x.mkt}
                            </span>
                          </div>
                          <p className="text-[11px] leading-snug mt-0.5 truncate" style={{ color: on ? BONE : MIST }}>
                            {x.flag}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* intake card */}
            <div className="rounded-md overflow-hidden" style={{ border: `1px solid ${LINE}` }}>
              <div className="px-3 py-2.5" style={{ background: PANEL_HI }}>
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className="fl-mono text-[11px] font-bold" style={{ color: BONE }}>
                    {c.id}
                  </span>
                  <span
                    className="fl-mono text-[9px] px-1.5 py-0.5 rounded flex items-center gap-1"
                    style={{ color: SOURCES[c.src].color, border: `1px solid ${SOURCES[c.src].color}` }}
                  >
                    <SrcIcon size={9} /> {SOURCES[c.src].label}
                  </span>
                  <span className="fl-mono text-[9px] ml-auto" style={{ color: MIST }}>
                    {c.mkt}
                  </span>
                </div>
                <p className="text-[11px] leading-snug" style={{ color: AMBER }}>
                  ▸ {c.flag}
                </p>
              </div>
              <div
                className="px-3 py-1.5 fl-mono text-[10px]"
                style={{ background: PANEL, color: MIST, borderBottom: `1px solid ${LINE}` }}
              >
                {c.acct}
              </div>
              <pre
                className="scroll px-3 py-3 fl-mono text-[11px] leading-relaxed whitespace-pre-wrap max-h-72 overflow-auto"
                style={{ background: PANEL, color: "#C6D3D0" }}
              >
                {c.h}
              </pre>
            </div>

            {err && (
              <div
                className="mt-3 text-xs px-3 py-2 rounded"
                style={{ background: "rgba(225,91,76,.12)", color: CORAL, border: `1px solid ${CORAL}` }}
              >
                {err}
              </div>
            )}

            <button
              onClick={run}
              disabled={running || !canRun}
              className="w-full mt-3 py-3 rounded-md font-bold text-sm tracking-[0.15em] uppercase flex items-center justify-center gap-2"
              style={{ background: running || !canRun ? LINE : CORAL, color: running || !canRun ? MIST : BONE }}
            >
              {running ? (
                <>
                  <Loader2 size={15} className="animate-spin" /> Investigating
                </>
              ) : !canRun ? (
                "Run locally to investigate this one"
              ) : DEMO ? (
                started ? "Replay example" : "Play example investigation"
              ) : started ? (
                "Re-open Case"
              ) : (
                "Open Case"
              )}
            </button>
            {DEMO && (
              <p className="text-xs mt-2 leading-relaxed" style={{ color: MIST }}>
                {sample
                  ? "This is a prewritten example, not live AI output. Run the project locally with an API key for live analysis."
                  : "Example investigations: "}
                {!sample &&
                  Object.keys(SAMPLES).map((id) => (
                    <button
                      key={id}
                      onClick={() => load(LIBRARY.findIndex((x) => x.id === id))}
                      className="fl-mono underline mr-2"
                      style={{ color: AMBER }}
                    >
                      {id}
                    </button>
                  ))}
              </p>
            )}
          </div>

          {/* RIGHT */}
          <div>
            <div className="fl-mono text-[10px] tracking-[0.2em] uppercase mb-2" style={{ color: MIST }}>
              Assessment
            </div>

            <YourCall
              c={c}
              call={calls[c.id]?.k}
              tally={tally}
              onNext={next}
              onCall={(k, hit) => setCalls((p) => ({ ...p, [c.id]: { k, hit } }))}
            />

            <div className="rounded-md p-4 mb-3 flex gap-4 items-center" style={{ background: PANEL, border: `1px solid ${LINE}` }}>
              <Gauge score={score} sealed={!started} tone={tone} />
              <div className="min-w-0">
                {!started && (
                  <p className="text-xs" style={{ color: MIST }}>
                    Case sealed. Open it and the pipeline builds a baseline, weighs incriminating and exculpatory
                    evidence, and reaches a verdict — which may well be "legitimate".
                  </p>
                )}
                {r.profile && (
                  <>
                    <div className="fl-mono text-[9px] tracking-[0.2em] uppercase mb-1" style={{ color: MIST }}>
                      Baseline
                    </div>
                    <p className="text-xs leading-snug mb-2" style={{ color: BONE }}>
                      {r.profile.summary}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {r.profile.baseline_traits.map((t, i) => (
                        <span key={i} className="fl-mono text-[9px] px-1.5 py-0.5 rounded" style={{ background: PANEL_HI, color: MIST }}>
                          {t}
                        </span>
                      ))}
                    </div>
                  </>
                )}
                {running && step === 0 && (
                  <p className="fl-mono text-xs flex items-center gap-2" style={{ color: AMBER }}>
                    <Loader2 size={12} className="animate-spin" /> establishing baseline…
                  </p>
                )}
              </div>
            </div>

            {(r.anomalies || (running && step === 1)) && (
              <div className="rounded-md p-4 mb-3" style={{ background: PANEL, border: `1px solid ${LINE}` }}>
                <div className="fl-mono text-[9px] tracking-[0.2em] uppercase mb-3" style={{ color: MIST }}>
                  Evidence · incriminating & exculpatory
                </div>
                {running && step === 1 && !r.anomalies && (
                  <p className="fl-mono text-xs flex items-center gap-2" style={{ color: AMBER }}>
                    <Loader2 size={12} className="animate-spin" /> weighing signals…
                  </p>
                )}
                <div className="space-y-2.5">
                  {(r.anomalies?.anomalies || []).map((a, i) => {
                    const ex = a.direction === "exculpatory";
                    const col = ex ? JADE : SC[a.severity] || MIST;
                    return (
                      <div key={i} className="flex gap-3" style={{ animation: `slideEv 340ms ease-out ${i * 65}ms both` }}>
                        <div className="w-1 rounded-full shrink-0" style={{ background: col }} />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-semibold" style={{ color: BONE }}>
                              {a.signal}
                            </span>
                            <span
                              className="fl-mono text-[8px] tracking-wider uppercase px-1 py-0.5 rounded"
                              style={{ color: col, border: `1px solid ${col}` }}
                            >
                              {ex ? "clears" : a.severity}
                            </span>
                          </div>
                          <p className="text-xs mt-0.5" style={{ color: MIST }}>
                            {a.detail}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {running && step === 2 && !r.classification && (
              <div
                className="rounded-md p-4 mb-3 fl-mono text-xs flex items-center gap-2"
                style={{ background: PANEL, border: `1px solid ${LINE}`, color: AMBER }}
              >
                <Loader2 size={12} className="animate-spin" /> reaching a verdict…
              </div>
            )}
            {r.classification && (
              <div className="mb-3">
                <Verdict c={r.classification} />
              </div>
            )}

            {r.explanation && (
              <div className="rounded-md p-4 mb-3" style={{ background: PANEL, border: `1px solid ${LINE}` }}>
                <div className="fl-mono text-[9px] tracking-[0.2em] uppercase mb-2" style={{ color: MIST }}>
                  Case Note
                </div>
                <p className="text-sm leading-relaxed" style={{ color: BONE }}>
                  {r.explanation.explanation}
                </p>
              </div>
            )}

            {r.next_checks && (
              <div className="rounded-md p-4 mb-3" style={{ background: PANEL, border: `1px solid ${JADE}` }}>
                <div className="fl-mono text-[9px] tracking-[0.2em] uppercase mb-2" style={{ color: JADE }}>
                  Next Checks · Human Decision Required
                </div>
                <ol className="space-y-1.5">
                  {r.next_checks.next_checks.map((x, i) => (
                    <li key={i} className="text-sm flex gap-2" style={{ color: BONE }}>
                      <span className="fl-mono text-xs shrink-0 mt-0.5" style={{ color: JADE }}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {x}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {done && !calls[c.id] &&
              (reveal ? (
                <div className="rounded-md p-4" style={{ background: PANEL_HI, border: `1px dashed ${AMBER}` }}>
                  <div className="fl-mono text-[9px] tracking-[0.2em] uppercase mb-2" style={{ color: AMBER }}>
                    Ground Truth · case designer's answer
                  </div>
                  <p className="fl-serif font-bold text-sm mb-1" style={{ color: BONE }}>
                    {c.truth.v}
                  </p>
                  <p className="text-xs leading-relaxed" style={{ color: MIST }}>
                    {c.truth.n}
                  </p>
                </div>
              ) : (
                <button
                  onClick={() => setReveal(true)}
                  className="w-full py-2.5 rounded-md fl-mono text-[11px] tracking-[0.15em] uppercase flex items-center justify-center gap-2"
                  style={{ border: `1px dashed ${LINE}`, color: MIST }}
                >
                  <Eye size={12} /> Reveal ground truth — did it get it right?
                </button>
              ))}
          </div>
        </div>

        <div className="text-center pt-6">
          <span className="fl-mono text-[9px] tracking-[0.25em] uppercase" style={{ color: LINE }}>
            FraudLens · investigation reasoning demo · v1 · synthetic data only
          </span>
        </div>
      </div>
    </div>
  );
}
