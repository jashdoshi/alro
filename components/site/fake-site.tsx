import type { Demo } from "@/content/web";

/**
 * The invented businesses in the hero, drawn twice: the site they have and the site they deserve.
 * Both are laid out in percentages and sized in container units, so they scale as one picture
 * and the slider line cuts both at exactly the same place.
 */

export function BeforeSite({ d }: { d: Demo }) {
  const b = d.before;
  return (
    <div className="fs-before" aria-hidden="true">
      <div className="fs-b-top">
        <span className="fs-b-logo">{b.name}</span>
        <span className="fs-b-phone">Call: 98200 XXXXX</span>
      </div>
      <div className="fs-b-nav">
        {b.nav.map((n, i) => (
          <span key={n}>
            {i > 0 && " | "}
            <u>{n}</u>
          </span>
        ))}
      </div>
      <div className="fs-b-marquee">
        <span>
          *** {b.title} *** {b.title} ***
        </span>
      </div>
      <div className="fs-b-main">
        <div className="fs-b-copy">
          <h4>{b.title}</h4>
          <p>{b.body}</p>
          <span className="fs-b-btn">CLICK HERE</span>
        </div>
        <div className="fs-b-boxes">
          {b.boxes.map((x) => (
            <span key={x}>
              <i />
              {x}
            </span>
          ))}
        </div>
      </div>
      <div className="fs-b-foot">{b.footer}</div>
    </div>
  );
}

export function AfterSite({ d }: { d: Demo }) {
  const a = d.after;
  const t = a.theme;
  return (
    <div className="fs-after" style={{ "--fbg": t.bg, "--fink": t.ink, "--facc": t.accent, "--fsoft": t.soft } as React.CSSProperties} aria-hidden="true">
      <div className="fs-a-nav">
        <span className="fs-a-logo">
          <i />
          {a.name}
        </span>
        <span className="fs-a-links">
          {a.nav.map((n) => (
            <span key={n}>{n}</span>
          ))}
        </span>
        <span className="fs-a-pill">{a.cta}</span>
      </div>
      <p className="fs-a-kicker">{a.kicker}</p>
      <h4 className="fs-a-title">{a.title}</h4>
      <p className="fs-a-body">{a.body}</p>
      <div className="fs-a-ctas">
        <span className="fs-a-btn">{a.cta} →</span>
        <span className="fs-a-ghost">{a.second}</span>
      </div>
      <div className="fs-a-proof">
        {a.proof.map((p) => (
          <span key={p}>{p}</span>
        ))}
      </div>
      <div className="fs-a-visual">
        <span className="fs-a-mono">{a.name.charAt(0)}</span>
        <span className="fs-a-card">
          <small>{a.card[0]}</small>
          <b>{a.card[1]}</b>
        </span>
      </div>
    </div>
  );
}
