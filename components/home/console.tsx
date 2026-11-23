"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { Symbol } from "@/components/ui/logo";

type Kind = "call" | "chat" | "mail" | "file";
type Line = [time: string, who: string, text: string, hit?: boolean];
type Src = { title: string; kind: Kind; meta: string; open: string; lines: Line[] };

/** Example sources behind the answer. Every one is labelled example data in the frame. */
const SOURCES: Src[] = [
  {
    title: "Call with Brightline",
    kind: "call",
    meta: "18 Nov · 42 min",
    open: "the call recording",
    lines: [
      ["14:01", "Client", "Thanks for walking us through the final screens."],
      ["14:02", "Priya", "Design is signed off. Tuesday works for handover.", true],
      ["14:06", "Client", "Legal will start once they see the new timeline."],
    ],
  },
  {
    title: "#client-brightline",
    kind: "chat",
    meta: "14 Nov",
    open: "Slack",
    lines: [
      ["10:12", "Sam", "Client asked about the timeline again. Where did we land?"],
      ["10:15", "Priya", "Revised timeline goes to them by Friday. Legal review hasn’t started on their side yet.", true],
      ["10:16", "Sam", "Great, noted."],
    ],
  },
  {
    title: "Re: timeline",
    kind: "mail",
    meta: "21 Nov",
    open: "Gmail",
    lines: [
      ["09:40", "Client", "Any update on the revised dates?"],
      ["11:02", "Priya", "We’ll send it Friday morning.", true],
    ],
  },
  {
    title: "Timeline v4",
    kind: "file",
    meta: "Sheet",
    open: "Drive",
    lines: [
      ["", "Design", "Signed off"],
      ["", "Build", "In progress"],
      ["", "Legal review, client side", "Not started", true],
    ],
  },
];

/** The answer, as text runs and citation indexes. */
const ANSWER: (string | number)[] = [
  "Brightline is in final review. Design was signed off on Tuesday",
  0,
  ". The one open request is a revised timeline, which Priya promised by Friday",
  1,
  2,
  ". Biggest risk: their legal review hasn’t started yet",
  3,
  ".",
];
// words and citations in reading order, so the answer can arrive one token at a time
const TOKENS: (string | number)[] = ANSWER.flatMap<string | number>((p) => (typeof p === "number" ? [p] : p.split(/(?=\s)/)));

const icons: Record<Kind | "ask" | "brief" | "next" | "log", ReactNode> = {
  ask: <path d="M2.5 3.5h11v7h-6l-3 2.5v-2.5h-2z" />,
  brief: <path d="M4 1.5h5.5L12.5 4.5v10h-8.5z M9.5 1.5v3h3 M6 8h4 M6 10.5h4" />,
  next: <path d="M3 4.5l1.5 1.5 3-3 M3 10.5l1.5 1.5 3-3 M9.5 5h4 M9.5 11h4" />,
  log: <path d="M8 1.5l5.5 2v4.2c0 3.2-2.3 5.7-5.5 6.8-3.2-1.1-5.5-3.6-5.5-6.8V3.5z" />,
  call: <path d="M3 2.5h3l1 3-1.6 1a7 7 0 0 0 3.6 3.6l1-1.6 3 1v3a1 1 0 0 1-1 1A11 11 0 0 1 2 3.5a1 1 0 0 1 1-1z" />,
  chat: <path d="M2.5 3.5h11v7h-6l-3 2.5v-2.5h-2z" />,
  mail: <path d="M2 4h12v8H2z M2 4l6 4.5L14 4" />,
  file: <path d="M4 1.5h5.5L12.5 4.5v10h-8.5z M9.5 1.5v3h3" />,
};
const Icon = ({ k }: { k: keyof typeof icons }) => (
  <svg className="i" viewBox="0 0 16 16" aria-hidden="true">
    {icons[k]}
  </svg>
);

const TABS = [
  { id: "ask", label: "Ask" },
  { id: "brief", label: "Monday brief" },
  { id: "next", label: "Next steps" },
  { id: "log", label: "Activity" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const SOURCE_LIST = ["WhatsApp", "Calls", "Chat threads", "Email", "Docs and files"];

/**
 * Stages of the opening, once the warp has cleared:
 * 0 hidden · 1 frame and sidebar · 2 question · 3 reading sources · 4 answer arriving · 5 source pane open.
 */
const DONE = 5;

/** Alro Brain at full size, with example data. Click a citation and the original opens beside the answer. */
export function Console() {
  const [stage, setStage] = useState(0);
  const [words, setWords] = useState(0);
  const [tab, setTab] = useState<Tab>("ask");
  const [src, setSrc] = useState<number | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const finish = () => {
      setStage(DONE);
      setWords(TOKENS.length);
      setSrc((s) => s ?? 1);
    };
    if (!document.documentElement.classList.contains("motion")) return finish();

    const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    const play = () => {
      at(150, () => setStage(1));
      at(800, () => setStage(2));
      at(1350, () => setStage(3));
      at(2350, () => {
        setStage(4);
        let n = 0;
        const tick = () => {
          n += 1;
          setWords(n);
          if (n < TOKENS.length) at(34, tick);
          else
            at(380, () => {
              setStage(DONE);
              setSrc((s) => s ?? 1);
            });
        };
        tick();
      });
    };
    const html = document.documentElement;
    if (html.classList.contains("pl-ended") || html.classList.contains("pl-skip")) play();
    else window.addEventListener("alro:ready", play, { once: true });
    const pending = timers.current;
    return () => {
      window.removeEventListener("alro:ready", play);
      pending.forEach(clearTimeout);
    };
  }, []);

  /** Any interaction skips the rest of the opening. */
  const settle = () => {
    if (stage === DONE) return;
    timers.current.forEach(clearTimeout);
    setStage(DONE);
    setWords(TOKENS.length);
  };

  const pick = (t: Tab) => {
    settle();
    setTab(t);
  };
  const onTabKey = (e: KeyboardEvent, i: number) => {
    const d = ["ArrowDown", "ArrowRight"].includes(e.key) ? 1 : ["ArrowUp", "ArrowLeft"].includes(e.key) ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + TABS.length) % TABS.length;
    pick(TABS[n].id);
    tabRefs.current[n]?.focus();
  };
  const cite = (i: number) => {
    settle();
    setSrc(i);
  };

  const s = src === null ? null : SOURCES[src];

  return (
    <div className="cx" id="product" data-stage={stage} data-pane={s ? "open" : "closed"} aria-label="Interactive example of Alro Brain, with example data" role="region">
      <div className="cx-sb">
        <div className="cx-ws" data-in="1">
          <Symbol />
          Your studio <span className="meta">25</span>
        </div>
        <div role="tablist" aria-label="Views" aria-orientation="vertical" className="contents">
          {TABS.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`cx-t-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`cx-v-${t.id}`}
              tabIndex={tab === t.id ? 0 : -1}
              className="cx-tab"
              data-in="1"
              style={{ "--i": i + 1 } as CSSProperties}
              onClick={() => pick(t.id)}
              onKeyDown={(e) => onTabKey(e, i)}
            >
              <Icon k={t.id} />
              {t.label}
            </button>
          ))}
        </div>
        <p className="cx-lbl" data-in="1" style={{ "--i": 5 } as CSSProperties}>
          Sources
        </p>
        {SOURCE_LIST.map((n, i) => (
          <span key={n} className={`cx-src ${i === 0 ? "on" : ""}`} data-in="1" style={{ "--i": 6 + i } as CSSProperties}>
            <i />
            {n}
          </span>
        ))}
      </div>

      <div className="cx-main">
        <div className="cx-view" id="cx-v-ask" role="tabpanel" aria-labelledby="cx-t-ask" hidden={tab !== "ask"}>
          <div className="cx-mh" data-in="1">
            Brightline status <span className="meta">Example data</span>
          </div>
          <div className="cx-mb">
            <div className="cx-q" data-in="2">
              <span className="cx-av">P</span>
              <div>
                <b>Priya</b> <span className="meta">09:12</span>
                <p>Where are we with the Brightline project?</p>
              </div>
            </div>
            <div className="cx-a" data-in="3">
              <span className="cx-bm">
                <Symbol />
              </span>
              <div>
                <div className="cx-read">
                  {stage < 4 ? (
                    <span>
                      Reading sources
                      <span className="cx-dots" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                      </span>
                    </span>
                  ) : (
                    <>
                      <span>Read 4 sources</span>
                      <span>1.2s</span>
                    </>
                  )}
                </div>
                <p className="cx-txt">
                  {TOKENS.map((t, i) => {
                    const on = i < words;
                    if (typeof t === "number")
                      return (
                        <button key={i} type="button" className="ct" data-on={on} aria-pressed={src === t} aria-label={`Source ${t + 1}: ${SOURCES[t].title}`} onClick={() => cite(t)}>
                          {t + 1}
                        </button>
                      );
                    return (
                      <span key={i} className="w" data-on={on}>
                        {t}
                      </span>
                    );
                  })}
                </p>
              </div>
            </div>
          </div>
          <div className="cx-compose" aria-hidden="true" data-in="1" style={{ "--i": 4 } as CSSProperties}>
            Ask about any client or project <kbd>Enter</kbd>
          </div>
        </div>

        <div className="cx-view" id="cx-v-brief" role="tabpanel" aria-labelledby="cx-t-brief" hidden={tab !== "brief"}>
          <div className="cx-mh">
            Monday brief <span className="meta">Sent to #leadership, 08:00</span>
          </div>
          <div className="cx-mb">
            <div className="cx-cols">
              <div>
                <h4>Moved forward</h4>
                <ul>
                  <li>Brightline: design signed off</li>
                  <li>Oakmere: kickoff done, scope agreed</li>
                  <li>Halden: new site staged for review</li>
                </ul>
              </div>
              <div>
                <h4 className="r">Delayed</h4>
                <ul>
                  <li>Halden: client content 6 days late</li>
                  <li>Northfield: invoice #214 unpaid</li>
                </ul>
              </div>
              <div>
                <h4>Needs your call</h4>
                <ul>
                  <li>Oakmere wants a 4th revision round. In scope?</li>
                  <li>Two clients asking for the same week in December</li>
                </ul>
              </div>
            </div>
            <p className="meta mt-5">Written from your calls, threads and files. Example data.</p>
          </div>
        </div>

        <div className="cx-view" id="cx-v-next" role="tabpanel" aria-labelledby="cx-t-next" hidden={tab !== "next"}>
          <div className="cx-mh">
            What should we do first this week? <span className="meta">Drafted from calls, chat and email</span>
          </div>
          <div className="cx-mb">
            {[
              { t: "Chase invoice #214 with Northfield", f: "From the Monday brief", d: "Today", hot: true },
              { t: "Reply to Oakmere on the 4th revision round", f: "From #client-oakmere, scope in the contract", d: "Wed" },
              { t: "Confirm the December week with both clients", f: "From two email threads", d: "Fri" },
            ].map((x) => (
              <div key={x.t} className={`cx-task ${x.hot ? "hot" : ""}`}>
                <span className="bx" />
                <p>
                  {x.t}
                  <small>{x.f}</small>
                </p>
                <span className="due">{x.d}</span>
              </div>
            ))}
            <div className="cx-appr">
              Nothing is sent until a person approves it <span>Review drafts</span>
            </div>
          </div>
        </div>

        <div className="cx-view" id="cx-v-log" role="tabpanel" aria-labelledby="cx-t-log" hidden={tab !== "log"}>
          <div className="cx-mh">
            Activity <span className="meta">Today</span>
          </div>
          <div className="cx-mb">
            {[
              ["09:12", "Priya asked about the Brightline timeline", "Answered"],
              ["09:40", "Sam asked about the Oakmere contract", "Refused, no access"],
              ["10:05", "Priya asked what Halden is waiting on", "Answered"],
            ].map(([tm, x, r]) => (
              <div key={tm} className="cx-lg">
                <span className="meta">{tm}</span>
                <span>{x}</span>
                <span className={`r ${r !== "Answered" ? "no" : ""}`}>{r}</span>
              </div>
            ))}
            <p className="meta mt-4">Access follows the roles you set. Refused questions are logged too.</p>
          </div>
        </div>
      </div>

      <aside className="cx-pane" aria-label="Source" aria-live="polite">
        {s && src !== null && (
          <Fragment key={src}>
            <div className="cx-mh">
              <span className="ct" aria-hidden="true" style={{ cursor: "default" }}>
                {src + 1}
              </span>
              <span className="overflow-hidden text-ellipsis">{s.title}</span>
              <button type="button" onClick={() => setSrc(null)}>
                Close
              </button>
            </div>
            <div className="cx-pb">
              <p className="cx-sk">
                <Icon k={s.kind} />
                {s.meta}
              </p>
              {s.lines.map(([tm, who, x, hit]) => (
                <p key={who + x} className={`cx-ln ${hit ? "hit" : ""}`}>
                  {tm && <span className="meta">{tm}</span>}
                  <b>{who}</b> {x}
                </p>
              ))}
              <span className="cx-open">Open in {s.open}</span>
            </div>
          </Fragment>
        )}
      </aside>
    </div>
  );
}
