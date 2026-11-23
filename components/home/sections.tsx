import type { ReactNode } from "react";
import { confirmed, site } from "@/content/site";

/** The answer exists, somewhere: an example week and the questions that keep coming back. */
export function Problem() {
  const week = [1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1];
  const asked = [
    { a: "S", who: "Sam", q: "Where’s the latest timeline?", n: 14 },
    { a: "P", who: "Priya", q: "Did the client approve this?", n: 11 },
    { a: "A", who: "Arjun", q: "What did we quote them?", n: 9 },
    { a: "M", who: "Maya", q: "Who owns this now?", n: 7 },
  ];
  return (
    <section className="h-sec" aria-labelledby="h-problem">
      <div className="wrap h-split">
        <div className="grid gap-4">
          <h2 id="h-problem" className="t-h2">
            7 of every 12 hours go to finding things out.
          </h2>
          <p className="lead">Every “quick question” costs 15 minutes of someone else’s focus. Multiply that by your team, your clients and every week of the year. That’s the bill.</p>
          <div className="h-week" role="img" aria-label="Twelve hours of work; seven go to finding things out.">
            {week.map((f, i) => (
              <i key={i} className={f ? "f" : ""} />
            ))}
          </div>
          <div className="h-week-l">
            <span className="meta">First hour</span>
            <span className="meta">Twelfth hour</span>
          </div>
        </div>
        <div className="h-card">
          <div className="mb-2 flex items-baseline justify-between">
            <h3 className="t-h3 !text-[18px] font-medium">Asked again. And again.</h3>
            <span className="meta">Example team</span>
          </div>
          <ul className="h-inbox">
            {asked.map((x) => (
              <li key={x.who}>
                <span className="cx-av">{x.a}</span>
                <div>
                  <p className="who">{x.who}</p>
                  <p>{x.q}</p>
                </div>
                <span className="h-n">×{x.n}</span>
              </li>
            ))}
          </ul>
          <p className="h-tot">
            <span>Total this month</span>
            <b>{asked.reduce((t, x) => t + x.n, 0)}</b>
          </p>
        </div>
      </div>
    </section>
  );
}

const trustIcons: ReactNode[] = [
  <path key="s" d="M10 2.5l6 2.2v4.6c0 3.6-2.5 6.3-6 7.5-3.5-1.2-6-3.9-6-7.5V4.7z" />,
  <path key="l" d="M8 12l-2.5 2.5a2.5 2.5 0 0 1-3.5-3.5L5.5 7.5a2.5 2.5 0 0 1 3.5 0 M12 8l2.5-2.5a2.5 2.5 0 0 1 3.5 3.5L14.5 12.5a2.5 2.5 0 0 1-3.5 0" />,
  <path key="c" d="M4 10.5l4 4 8-9" />,
  <path key="w" d="M10 3l7.5 13h-15z M10 8.5v3.5 M10 14.2v.1" />,
];

/** Only confirmed trust rows render; the lead is the one data-handling sentence. */
export function Trust() {
  const rows = confirmed(site.trust);
  return (
    <section className="h-band light" id="trust" aria-labelledby="h-trust">
      <div className="wrap">
        <div className="h-hd">
          <h2 id="h-trust" className="t-h2">
            Enterprise-grade privacy, without the enterprise price.
          </h2>
          <p className="lead">Brain runs on your own systems. Your data stays between you and the AI provider you pick. We can’t see it even if we wanted to.</p>
        </div>
        <ul className="h-trust">
          {rows.map((r, i) => (
            <li key={r.title}>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                {trustIcons[i % trustIcons.length]}
              </svg>
              <div>
                <h3 className="text-[17px] font-medium leading-snug">{r.title}</h3>
                {r.line && <p>{r.line}</p>}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Timeline() {
  const steps = [
    { w: "Day one", h: "Discovery call", p: "20 minutes. We find where your team loses time and where answers hide. You leave with the map, even if we never work together." },
    { w: "Within 48 hours", h: "Your plan + quote", p: "A rollout plan built around your biggest leaks, with one clear price. Say yes and the clock starts." },
    { w: "Week one", h: "Plug in", p: "We connect your tools with your permissions. Nothing to migrate." },
    { w: "Weeks two and three", h: "Sharpen", p: "Your team asks real questions. We tune until the answers are right." },
    { w: "Week four", h: "Go live", p: "It runs on its own and keeps learning as you grow." },
  ];
  return (
    <section className="h-sec" id="how-it-works" aria-labelledby="h-tl">
      <div className="wrap">
        <div className="h-hd">
          <h2 id="h-tl" className="t-h2">
            Live in 4 weeks. Your team barely lifts a finger.
          </h2>
        </div>
        <div className="h-track" aria-hidden="true">
          {steps.map((s) => (
            <i key={s.h} />
          ))}
        </div>
        <ol className="h-tl">
          {steps.map((s) => (
            <li key={s.h}>
              <span className="meta">{s.w}</span>
              <h3 className="t-h3 !text-[18px] font-medium">{s.h}</h3>
              <p>{s.p}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const Yes = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path d="M3 8.5l3 3 7-7" />
  </svg>
);
const No = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path d="M4 4l8 8M12 4l-8 8" />
  </svg>
);

export function Fit() {
  return (
    <section className="h-sec" aria-labelledby="h-fit">
      <div className="wrap">
        <div className="h-hd">
          <h2 id="h-fit" className="t-h2">
            Built for a very specific kind of team.
          </h2>
        </div>
        <div className="h-fit">
          <div className="h-card y">
            <h3 className="t-h3 !text-[18px] font-medium">A good fit if</h3>
            <ul>
              {["10–50 people", "You run on client work or projects", "Answers live across Slack, email, docs and calls", "The same questions come up every week", "You’ve caught yourself answering the same question three times this week", "Your best people spend more time answering than doing"].map((t) => (
                <li key={t}>
                  <Yes />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="h-card n">
            <h3 className="t-h3 !text-[18px] font-medium">Probably not if</h3>
            <ul>
              {["You’re a team of three", "Everything already lives in one tool", "Nobody ever asks where anything is", "You want another chatbot to play with"].map((t) => (
                <li key={t}>
                  <No />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
