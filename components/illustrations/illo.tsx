/**
 * alro. illustration set: fine-line drawings on a dotted plate, one cream
 * accent, one small idea each. Pure SVG; styling and the little bits of
 * motion live in globals.css under ".illo" (and stop for reduced motion).
 *
 * Classes: s = line, f = paper-filled shape, a = accent-filled shape,
 * g = faint dashed guide, t = serif text, l = small sans label.
 * All drawings share a 240 × 160 canvas so plates line up in a row.
 */

import type { ReactNode } from "react";

export type IlloName =
  | "connected"
  | "cited"
  | "automate"
  | "taste"
  | "works"
  | "simple"
  | "discover"
  | "plan"
  | "build"
  | "care"
  | "type"
  | "motion"
  | "maintain"
  | "proposal"
  | "own"
  | "direct"
  | "honest"
  | "lost"
  | "retype"
  | "askaround"
  | "versions"
  | "find"
  | "surface"
  | "move"
  | "pilot"
  | "siteStudio"
  | "siteFounder"
  | "siteSaas"
  | "siteLanding"
  | "siteInterface"
  | "siteFrontend"
  | "craft"
  | "lab"
  | "letter"
  | "call";

export function Illo({ name, className = "" }: { name: IlloName; className?: string }) {
  return (
    <figure className={`illo ${className}`} aria-hidden="true">
      <svg viewBox="0 0 240 160" fill="none">
        {drawings[name]}
      </svg>
    </figure>
  );
}

/** A small document with ruled lines. */
function Doc({ x, y, w = 32, h = 38 }: { x: number; y: number; w?: number; h?: number }) {
  return (
    <g>
      <path className="f" d={`M${x} ${y}h${w - 9}l9 9v${h - 9}h-${w}z`} />
      <path className="s" d={`M${x + w - 9} ${y}v9h9`} />
      <path className="s o" d={`M${x + 6} ${y + 16}h${w - 14}M${x + 6} ${y + 23}h${w - 12}M${x + 6} ${y + 30}h${w - 18}`} />
    </g>
  );
}

const check = (cx: number, cy: number) => `M${cx - 4.5} ${cy + 0.5}l3 3 6-6.5`;

/** A browser window, the frame every website drawing sits in. */
function Browser({ x = 22, y = 14, w = 196, h = 132 }: { x?: number; y?: number; w?: number; h?: number }) {
  return (
    <g>
      <rect className="f" x={x} y={y} width={w} height={h} rx="7" />
      <path className="s o" d={`M${x} ${y + 14}h${w}`} />
      <circle className="dot" cx={x + 9} cy={y + 7} r="1.6" />
      <circle className="dot" cx={x + 15} cy={y + 7} r="1.6" />
      <circle className="dot" cx={x + 21} cy={y + 7} r="1.6" />
    </g>
  );
}

const drawings: Record<IlloName, ReactNode> = {
  /* Company knowledge from scattered tools, joined in one place. */
  connected: (
    <>
      <path className="g flow" d="M64 46C90 46 94 74 104 77M66 113C90 113 94 86 104 83M176 44C150 44 146 74 136 77M176 112C150 112 146 86 136 83" />
      <Doc x={32} y={27} />
      <rect className="f" x="30" y="100" width="36" height="26" rx="3" />
      <path className="s" d="M30 103l18 12 18-12" />
      <rect className="f" x="176" y="26" width="36" height="36" rx="3" />
      <path className="s o" d="M176 38h36M176 50h36M188 26v36M200 26v36" />
      <rect className="f" x="176" y="100" width="38" height="24" rx="8" />
      <path className="f" d="M186 123l-3 8 9-8" />
      <circle className="dot" cx="189" cy="112" r="1.8" />
      <circle className="dot" cx="195" cy="112" r="1.8" />
      <circle className="dot" cx="201" cy="112" r="1.8" />
      <circle className="g pulse" cx="120" cy="80" r="27" />
      <circle className="a" cx="120" cy="80" r="18" />
      <text className="t" x="120" y="86" fontSize="17" textAnchor="middle">
        a.
      </text>
    </>
  ),

  /* An answer that points at where it came from. */
  cited: (
    <>
      <rect className="f" x="104" y="16" width="100" height="22" rx="11" />
      <path className="s o" d="M116 27h62" />
      <rect className="f" x="22" y="48" width="146" height="80" rx="10" />
      <circle className="a" cx="40" cy="65" r="7" />
      <path className="s" d="M56 63h90M56 73h98M56 83h62" />
      <circle className="a" cx="128" cy="83" r="5.5" />
      <circle className="a" cx="146" cy="83" r="5.5" />
      <text className="l" x="128" y="85.6" textAnchor="middle">
        1
      </text>
      <text className="l" x="146" y="85.6" textAnchor="middle">
        2
      </text>
      <rect className="s o" x="56" y="102" width="32" height="12" rx="6" />
      <rect className="s o" x="93" y="102" width="40" height="12" rx="6" />
      <path className="g flow" d="M133 83C162 83 168 68 184 68M151 83C170 83 172 114 188 114" />
      <Doc x={184} y={48} w={34} h={40} />
      <Doc x={188} y={96} w={34} h={40} />
    </>
  ),

  /* Work that goes round on its own. */
  automate: (
    <>
      <path className="g" d="M76 40h88a40 40 0 0 1 0 80H76a40 40 0 0 1 0-80z" />
      <path className="s" d="M146 35l6 5-6 5M94 115l-6 5 6 5" />
      {[0, -3, -6].map((b) => (
        <g key={b}>
          <rect className="f" x="-12" y="-8" width="24" height="16" rx="3">
            <animateMotion dur="9s" begin={`${b}s`} repeatCount="indefinite" path="M76 40h88a40 40 0 0 1 0 80H76a40 40 0 0 1 0-80z" />
          </rect>
        </g>
      ))}
      <circle className="a" cx="120" cy="80" r="16" />
      <path className="s" d={check(120, 80)} />
    </>
  ),

  /* Everyone has the same tools. Taste is what makes one stand out. */
  taste: (
    <>
      <g className="faint">
        <rect className="f" x="22" y="44" width="58" height="76" rx="6" />
        <rect className="s o" x="30" y="52" width="42" height="26" rx="2" />
        <path className="s o" d="M30 90h36M30 98h28M30 106h32" />
        <rect className="f" x="160" y="44" width="58" height="76" rx="6" />
        <rect className="s o" x="168" y="52" width="42" height="26" rx="2" />
        <path className="s o" d="M168 90h36M168 98h28M168 106h32" />
      </g>
      <g className="lift">
        <g transform="rotate(-5 120 78)">
          <rect className="f" x="86" y="28" width="68" height="100" rx="6" />
          <rect className="a" x="93" y="35" width="54" height="38" rx="3" />
          <text className="t" x="96" y="104" fontSize="24">
            Aa
          </text>
          <path className="s" d="M96 114h34" />
        </g>
      </g>
      <path className="s" d="M164 22v10M159 27h10" />
    </>
  ),

  /* Beyond the demo and after the launch: it holds the weight. */
  works: (
    <>
      <path className="s" d="M10 112h54v40M230 112h-54v40" />
      <path className="s" d="M64 112h112" />
      <path className="s" d="M66 152Q120 108 174 152" />
      <path className="s o" d="M80 112v29M100 112v21M120 112v18M140 112v21M160 112v29" />
      <path className="g" d="M72 152q6-4 12 0t12 0 12 0 12 0 12 0 12 0 12 0 12 0" />
      <g className="drive">
        <rect className="a" x="14" y="100" width="22" height="10" rx="3" />
        <circle className="f" cx="20" cy="110" r="2.6" />
        <circle className="f" cx="30" cy="110" r="2.6" />
      </g>
      <circle className="a" cx="120" cy="44" r="13" />
      <path className="s" d={check(120, 44)} />
    </>
  ),

  /* Complexity in, one clear line out. */
  simple: (
    <>
      <path className="s" d="M18 86C26 40 46 122 56 72S38 46 68 62 92 114 82 78 66 44 98 70 104 92 106 80" />
      <circle className="f" cx="118" cy="80" r="13" />
      <circle className="s o" cx="118" cy="80" r="6" />
      <path className="s draw thick" d="M131 80h74" pathLength={1} />
      <circle className="a" cx="212" cy="80" r="7" />
    </>
  ),

  /* Find the real problem among the many. */
  discover: (
    <>
      {[
        [30, 30],
        [66, 52],
        [40, 92],
        [80, 118],
        [104, 26],
        [168, 34],
        [196, 70],
        [176, 112],
        [134, 120],
      ].map(([x, y]) => (
        <rect key={`${x}-${y}`} className="f faint" x={x} y={y} width="20" height="15" rx="3" />
      ))}
      <rect className="a" x="112" y="68" width="22" height="16" rx="3" />
      <g className="float">
        <circle className="lens" cx="123" cy="76" r="26" />
        <path className="s handle" d="M142 95l22 22" />
      </g>
    </>
  ),

  /* A plan you can read: what we're building, and what's still open. */
  plan: (
    <>
      <rect className="f" x="34" y="18" width="156" height="126" rx="4" />
      <path className="s o" d="M34 30h156" />
      <rect className="a" x="94" y="38" width="36" height="16" rx="2" />
      <path className="s" d="M112 54v10H70v12M112 64v12M112 64h42v12" />
      <rect className="f" x="52" y="76" width="36" height="16" rx="2" />
      <rect className="f" x="94" y="76" width="36" height="16" rx="2" />
      <rect className="f" x="136" y="76" width="36" height="16" rx="2" />
      <path className="s o" d="M56 104h26M56 111h18M98 104h26M98 111h20" />
      <rect className="g" x="136" y="104" width="36" height="16" rx="2" />
      <path className="g" d="M154 92v12" />
      <g transform="translate(182 136) rotate(-42)">
        <rect className="f" x="0" y="-4.5" width="58" height="9" rx="1.5" />
        <path className="a" d="M0-4.5L-11 0 0 4.5z" />
        <path className="s" d="M48-4.5v9" />
      </g>
    </>
  ),

  /* Layers, put together properly. */
  build: (
    <>
      {[
        { cy: 122, cls: "f" },
        { cy: 98, cls: "f" },
      ].map(({ cy, cls }) => (
        <g key={cy}>
          <path className={cls} d={`M60 ${cy}l60-24 60 24-60 24z`} />
          <path className="f" d={`M60 ${cy}v6l60 24v-6zM180 ${cy}v6l-60 24v-6z`} />
        </g>
      ))}
      <path className="g" d="M60 60v38M180 60v38M120 84v38" />
      <g className="float">
        <path className="a" d="M60 60l60-24 60 24-60 24z" />
        <path className="f" d="M60 60v6l60 24v-6zM180 60v6l-60 24v-6z" />
      </g>
    </>
  ),

  /* Launch isn't the end: it keeps growing with care. */
  care: (
    <>
      <rect className="f" x="36" y="22" width="168" height="116" rx="8" />
      <path className="s o" d="M36 38h168" />
      <circle className="dot" cx="47" cy="30" r="2" />
      <circle className="dot" cx="54" cy="30" r="2" />
      <circle className="dot" cx="61" cy="30" r="2" />
      <path className="s o" d="M150 110V60M150 110h40" />
      <path className="s draw" d="M152 100l10-8 9 4 15-20" pathLength={1} />
      <g className="sway">
        <path className="s" d="M96 108c0-14-2-24 0-38" />
        <path className="f" d="M96 92c-12-2-18-10-18-16 10 0 16 6 18 16z" />
        <path className="f" d="M96 80c12-2 18-10 18-16-10 0-16 6-18 16z" />
        <circle className="a" cx="96" cy="68" r="4" />
      </g>
      <path className="a" d="M80 126l4-18h24l4 18z" />
    </>
  ),

  /* Words and typography first. */
  type: (
    <>
      <path className="g" d="M20 52h200M20 82h200M20 114h200" />
      <text className="l o" x="220" y="48" textAnchor="end">
        cap
      </text>
      <text className="l o" x="220" y="78" textAnchor="end">
        x
      </text>
      <text className="l o" x="220" y="110" textAnchor="end">
        base
      </text>
      <circle className="a" cx="146" cy="99" r="15" />
      <text className="t" x="48" y="114" fontSize="86">
        Aa
      </text>
      <circle className="g" cx="146" cy="99" r="22" />
      <path className="s" d="M40 126h8M44 122v8" />
    </>
  ),

  /* Motion with purpose: eased, and going somewhere. */
  motion: (
    <>
      <path className="g" d="M24 120C80 120 100 40 216 40" />
      {[
        [47, 115, 0.15],
        [68, 103, 0.25],
        [90, 86, 0.35],
        [114, 68, 0.45],
        [145, 53, 0.6],
        [184, 42, 0.75],
      ].map(([x, y, o]) => (
        <circle key={x} className="f" cx={x} cy={y} r="5" style={{ opacity: o }} />
      ))}
      <path className="s" d="M24 114l6 6-6 6-6-6zM216 34l6 6-6 6-6-6z" />
      <circle className="a" r="8">
        <animateMotion dur="3.2s" repeatCount="indefinite" path="M24 120C80 120 100 40 216 40" keyPoints="0;1;1" keyTimes="0;0.7;1" calcMode="spline" keySplines="0.65 0 0.35 1;0 0 1 1" />
      </circle>
      <path className="s o" d="M24 140h192" />
      <path className="s o" d="M24 136v8M216 136v8M120 137v6" />
    </>
  ),

  /* Built to be maintained: tidy code, written down. */
  maintain: (
    <>
      <rect className="f" x="22" y="22" width="152" height="106" rx="8" />
      <path className="s o" d="M22 38h152" />
      <text className="l o" x="164" y="33" textAnchor="end">
        {"</>"}
      </text>
      <path className="s acc" d="M36 52h40" />
      <path className="s o" d="M46 62h56M46 72h36M56 82h44M46 92h30M36 102h24" />
      <rect className="f lift" x="148" y="62" width="70" height="80" rx="6" />
      <text className="l" x="158" y="80">
        README
      </text>
      <circle className="a" cx="161" cy="94" r="3" />
      <circle className="a" cx="161" cy="106" r="3" />
      <circle className="a" cx="161" cy="118" r="3" />
      <path className="s o" d="M169 94h38M169 106h32M169 118h36" />
    </>
  ),

  /* A written proposal first. */
  proposal: (
    <>
      <rect className="f" x="60" y="12" width="120" height="138" rx="4" />
      <path className="s thick" d="M74 32h52" />
      <path className="s o" d="M74 48h90M74 56h84M74 64h70" />
      <path className="g" d="M74 82h92M74 94h92M74 106h92" />
      <path className="s o" d="M74 88h34M148 88h16M74 100h28M148 100h16" />
      <path className="s draw" d="M78 132c5-11 9 6 15-3s7-8 11 0 9 4 17-4" pathLength={1} />
      <path className="s o" d="M74 137h62" />
      <circle className="a" cx="158" cy="128" r="12" />
      <path className="s" d={check(158, 128)} />
    </>
  ),

  /* You own the work. */
  own: (
    <>
      <path className="s o" d="M72 62C58 50 52 40 56 30" />
      <g transform="rotate(-12 54 28)">
        <rect className="f" x="30" y="18" width="50" height="22" rx="4" />
        <circle className="s o" cx="37" cy="29" r="2.5" />
        <text className="t" x="62" y="33.5" fontSize="12" fontStyle="italic" textAnchor="middle">
          yours
        </text>
      </g>
      <g className="sway-key">
        <circle className="a" cx="88" cy="84" r="22" />
        <circle className="f" cx="88" cy="84" r="7" />
        <rect className="f" x="108" y="80" width="92" height="8" rx="2" />
        <path className="f" d="M172 88v12h8v-6h8v6h8V88" />
      </g>
    </>
  ),

  /* You talk to the people doing it. No relay in between. */
  direct: (
    <>
      <circle className="g" cx="120" cy="30" r="12" />
      <path className="s o" d="M115 25l10 10M125 25l-10 10" />
      <path className="g" d="M70 52C80 32 100 30 108 30M132 30c8 0 30 4 40 30" />
      <rect className="f" x="20" y="54" width="76" height="42" rx="14" />
      <path className="f" d="M36 95l-4 10 12-10" />
      <path className="s o" d="M34 70h44M34 80h30" />
      <rect className="a" x="144" y="74" width="76" height="42" rx="14" />
      <path className="a" d="M204 115l4 10-12-10" />
      <path className="s o" d="M158 90h44M158 100h30" />
      <path className="s flow-solid" d="M98 78C120 78 124 92 142 92" />
    </>
  ),

  /* Honest advice, even when it isn't the one you expected. */
  honest: (
    <>
      <circle className="f" cx="120" cy="80" r="56" />
      <circle className="g" cx="120" cy="80" r="46" />
      <path className="s o" d="M120 28v8M120 124v8M68 80h8M164 80h8" />
      <text className="l o" x="120" y="47" textAnchor="middle">
        N
      </text>
      <g className="needle">
        <path className="a" d="M120 42l8 38h-16z" />
        <path className="f" d="M120 118l8-38h-16z" />
      </g>
      <circle className="f" cx="120" cy="80" r="4" />
    </>
  ),
  /* The decision is in last Tuesday's call notes. Somewhere. */
  lost: (
    <>
      <g transform="rotate(-9 104 84)">
        <rect className="f" x="62" y="30" width="84" height="104" rx="4" />
        <rect className="a" x="72" y="104" width="48" height="8" rx="2" />
      </g>
      <g transform="rotate(5 132 80)">
        <rect className="f" x="92" y="26" width="84" height="104" rx="4" />
        <path className="s o" d="M104 46h56M104 56h48M104 66h58M104 76h40" />
      </g>
      <g className="float">
        <rect className="f" x="150" y="24" width="38" height="22" rx="4" />
        <text className="l" x="169" y="38.5" textAnchor="middle">
          Tue
        </text>
      </g>
      <path className="s" d="M42 108c0-9 12-9 12 0 0 6-6 6-6 12M48 128v.5" />
    </>
  ),

  /* The same update, retyped into three tools. */
  retype: (
    <>
      <rect className="f" x="18" y="58" width="52" height="44" rx="5" />
      <path className="s acc" d="M28 74h32" />
      <path className="s o" d="M28 84h24" />
      <path className="g flow" d="M72 80C96 80 98 34 124 34M72 80h52M72 80C96 80 98 126 124 126" />
      {[
        [124, 16, "CRM"],
        [124, 62, "Tracker"],
        [124, 108, "Email"],
      ].map(([x, y, t]) => (
        <g key={t as string}>
          <rect className="f" x={x as number} y={y as number} width="96" height="36" rx="5" />
          <text className="l o" x={(x as number) + 10} y={(y as number) + 13}>
            {t}
          </text>
          <path className="s acc" d={`M${(x as number) + 10} ${(y as number) + 24}h32`} />
        </g>
      ))}
    </>
  ),

  /* Onboarding means asking around. */
  askaround: (
    <>
      {[
        [48, 44],
        [192, 44],
        [48, 124],
        [192, 124],
      ].map(([x, y]) => (
        <g key={`${x}${y}`} className="faint">
          <circle className="f" cx={x} cy={y - 8} r="8" />
          <path className="f" d={`M${x - 14} ${y + 14}c0-10 6-14 14-14s14 4 14 14z`} />
        </g>
      ))}
      <path className="g" d="M106 72L64 48M134 72l42-24M106 98L64 120M134 98l42 22" />
      <circle className="a" cx="120" cy="74" r="10" />
      <path className="a" d="M101 104c0-13 8-19 19-19s19 6 19 19z" />
      <rect className="f" x="128" y="36" width="26" height="20" rx="8" />
      <text className="t" x="141" y="51" fontSize="13" textAnchor="middle">
        ?
      </text>
    </>
  ),

  /* The latest version is the one called "final-v3". Probably. */
  versions: (
    <>
      {["final", "final-v2", "final-v3", "v3 (1)"].map((t, k) => (
        <g key={t} transform={`translate(${18 + k * 54} ${k === 3 ? 44 : 52})`}>
          <path className={k === 3 ? "a" : "f"} d="M0 0h30l10 10v46H0z" />
          <path className="s" d="M30 0v10h10" />
          <path className="s o" d="M7 22h24M7 30h20M7 38h24" />
          <text className="l o" x="20" y="72" textAnchor="middle">
            {t}
          </text>
        </g>
      ))}
      <text className="t" x="210" y="36" fontSize="20" textAnchor="middle">
        ?
      </text>
    </>
  ),

  /* Find: the right card pulled from the drawer. */
  find: (
    <>
      <rect className="f" x="62" y="48" width="116" height="96" rx="5" />
      <path className="s o" d="M62 80h116M62 112h116" />
      <path className="s" d="M110 64h20M110 96h20M110 128h20" />
      <g className="float">
        <rect className="f" x="76" y="22" width="88" height="34" rx="3" />
        <rect className="a" x="96" y="12" width="48" height="22" rx="3" />
        <path className="s" d="M104 23h32" />
      </g>
      <path className="g" d="M184 24h26M184 34h18" />
    </>
  ),

  /* Surface: the thing with no owner gets flagged for a person. */
  surface: (
    <>
      {[30, 58, 114].map((y) => (
        <g key={y}>
          <rect className="f" x="40" y={y} width="140" height="22" rx="4" />
          <rect className="s" x="48" y={y + 6} width="10" height="10" rx="2" />
          <path className="s" d={`M50 ${y + 11.5}l2.5 2.5 4-4.5`} />
          <path className="s o" d={`M66 ${y + 11}h70`} />
        </g>
      ))}
      <g className="lift-x">
        <rect className="f" x="56" y="84" width="140" height="24" rx="4" />
        <rect className="s" x="64" y="91" width="10" height="10" rx="2" />
        <path className="s" d="M82 96h64" />
        <path className="s" d="M204 78v34" />
        <path className="a" d="M204 78h22l-6 7 6 7h-22z" />
      </g>
    </>
  ),

  /* Move: a draft, a person's approval, then it goes. */
  move: (
    <>
      <path className="f" d="M18 40h40l10 10v62H18z" />
      <path className="s" d="M58 40v10h10" />
      <path className="s o" d="M26 64h32M26 74h28M26 84h34M26 94h20" />
      <path className="g flow" d="M74 76h30M138 76h28" />
      <circle className="a" cx="121" cy="76" r="16" />
      <path className="s" d={check(121, 76)} />
      <g className="float">
        <path className="f" d="M176 76l46-22-12 48-12-14z" />
        <path className="s" d="M198 88l24-34" />
      </g>
    </>
  ),

  /* A pilot: one small thing, measured. */
  pilot: (
    <>
      <path className="a" d="M70 132l5-26h38l5 26z" />
      <path className="s" d="M94 106c0-12-1-20 0-30" />
      <path className="f" d="M94 88c-11-1-16-8-16-14 9 0 15 5 16 14z" />
      <path className="f" d="M94 80c11-1 16-8 16-14-9 0-15 5-16 14z" />
      <rect className="f" x="132" y="34" width="14" height="98" rx="2" />
      {[44, 56, 68, 80, 92, 104, 116].map((y, k) => (
        <path key={y} className="s o" d={`M132 ${y}h${k % 2 ? 4 : 7}`} />
      ))}
      <path className="g" d="M104 72h28" />
      <rect className="f" x="164" y="54" width="56" height="62" rx="4" />
      {[70, 86, 102].map((y, k) => (
        <g key={y}>
          <rect className={k < 2 ? "a" : "s"} x="172" y={y - 5} width="10" height="10" rx="2" />
          <path className="s o" d={`M188 ${y}h${k === 1 ? 18 : 24}`} />
        </g>
      ))}
    </>
  ),
  /* Company and studio sites: the work, shown properly. */
  siteStudio: (
    <>
      <Browser />
      <path className="s thick" d="M36 44h62M36 54h44" />
      <path className="s o" d="M36 68h50M36 75h40" />
      <rect className="a" x="112" y="38" width="92" height="50" rx="3" />
      {[36, 98, 160].map((x) => (
        <g key={x}>
          <rect className="f" x={x} y="98" width="44" height="30" rx="3" />
          <path className="s o" d={`M${x} 134h28`} />
        </g>
      ))}
    </>
  ),

  /* Founder and personal-brand sites: the name is the business. */
  siteFounder: (
    <>
      <Browser />
      <circle className="a" cx="72" cy="78" r="30" />
      <path className="s o" d="M58 84c4 6 24 6 28 0M64 70h2M80 70h2" />
      <path className="s thick" d="M118 56h80M118 70h60" />
      <path className="s o" d="M118 86h76M118 94h64M118 102h70" />
      <path className="s" d="M118 120c6-10 10 6 16-2s8-6 12 0" />
    </>
  ),

  /* SaaS marketing sites: show the product honestly. */
  siteSaas: (
    <>
      <Browser />
      <path className="s thick" d="M88 40h64" />
      <path className="s o" d="M96 50h48" />
      <rect className="f" x="62" y="60" width="116" height="62" rx="4" />
      <path className="s o" d="M62 72h116M86 72v50" />
      <path className="s" d="M96 106l14-12 12 6 18-16 22 8" />
      <rect className="a" x="96" y="112" width="70" height="4" rx="2" />
      {[84, 120, 156].map((x) => (
        <circle key={x} className="s o" cx={x} cy="134" r="4" />
      ))}
    </>
  ),

  /* Landing pages: one page, one job. */
  siteLanding: (
    <>
      <Browser x={70} w={100} />
      <path className="s thick" d="M88 46h64M94 56h52" />
      <path className="s o" d="M96 70h48M102 77h36" />
      <rect className="a" x="96" y="90" width="48" height="16" rx="8" />
      <path className="s" d="M120 116v14M114 124l6 6 6-6" />
      <path className="g" d="M40 98h28M172 98h28" />
    </>
  ),

  /* Interface design: screens that belong to the same company. */
  siteInterface: (
    <>
      <Browser />
      <path className="s o" d="M66 28v118" />
      <path className="s o" d="M32 40h24M32 50h20M32 60h22" />
      <rect className="a" x="30" y="36" width="28" height="9" rx="3" />
      <rect className="f" x="76" y="38" width="64" height="44" rx="4" />
      <rect className="f" x="148" y="38" width="60" height="44" rx="4" />
      <path className="s" d="M84 70l10-8 10 4 14-12 14 6" />
      <circle className="a" cx="178" cy="60" r="12" />
      <path className="s o" d="M76 96h132M76 110h132M76 124h100" />
    </>
  ),

  /* Frontend build: a design, built properly. */
  siteFrontend: (
    <>
      <rect className="f" x="18" y="24" width="94" height="112" rx="6" />
      <text className="l o" x="28" y="40">
        {"</>"}
      </text>
      <path className="s acc" d="M28 54h34" />
      <path className="s o" d="M36 64h50M36 74h38M44 84h44M36 94h30M28 104h24" />
      <path className="g flow" d="M116 80h12" />
      <Browser x={132} y={24} w={92} h={112} />
      <path className="s thick" d="M142 52h50" />
      <path className="s o" d="M142 62h40" />
      <rect className="a" x="142" y="74" width="72" height="34" rx="3" />
      <rect className="s" x="142" y="116" width="30" height="10" rx="5" />
    </>
  ),
  /* Craft evidence: judge the thinking and the finish. */
  craft: (
    <>
      <Browser x={30} y={34} w={150} h={108} />
      <path className="s thick" d="M44 66h58M44 76h40" />
      <rect className="a" x="112" y="60" width="54" height="40" rx="3" />
      <path className="s o" d="M44 116h120M44 124h90" />
      <path className="s" d="M30 22h150M30 18v8M180 18v8M105 19v6" />
      <g className="lift">
        <path className="f" d="M168 140l52-52v52z" />
        <path className="s o" d="M186 132l16-16v16z" />
      </g>
    </>
  ),

  /* Capability evidence: a working prototype, on sample data. */
  lab: (
    <>
      <path className="f" d="M98 26h44M106 26v40l-34 62c-3 6 1 12 8 12h80c7 0 11-6 8-12l-34-62V26" />
      <path className="a" d="M86 104h68l16 28c2 4-1 8-6 8H76c-5 0-8-4-6-8z" />
      <circle className="f float" cx="118" cy="92" r="4" />
      <circle className="f float" cx="128" cy="80" r="3" />
      <rect className="f" x="150" y="40" width="68" height="26" rx="10" />
      <path className="f" d="M160 65l-6 9 14-9" />
      <path className="s o" d="M162 53h44" />
      <g transform="rotate(8 44 70)">
        <rect className="f" x="20" y="58" width="54" height="22" rx="4" />
        <text className="l" x="47" y="72.5" textAnchor="middle">
          sample data
        </text>
      </g>
    </>
  ),

  /* We read your note ourselves. */
  letter: (
    <>
      <path className="f" d="M50 70l70-44 70 44v66H50z" />
      <g className="lift">
        <rect className="f" x="72" y="38" width="96" height="74" rx="3" />
        <path className="s o" d="M84 54h60M84 64h72M84 74h52" />
        <text className="t" x="150" y="100" fontSize="14" fontStyle="italic">
          a.
        </text>
      </g>
      <path className="f" d="M50 70l70 44 70-44v66H50z" />
      <path className="s o" d="M50 136l54-34M190 136l-54-34" />
    </>
  ),

  /* A short conversation, if it looks like a fit. */
  call: (
    <>
      <rect className="f" x="44" y="26" width="152" height="112" rx="8" />
      <path className="s o" d="M44 48h152" />
      <path className="s" d="M76 18v14M164 18v14" />
      {[0, 1, 2, 3, 4].map((c) =>
        [0, 1, 2].map((r) => (
          <rect key={`${c}${r}`} className={c === 3 && r === 1 ? "a" : "s o"} x={56 + c * 27} y={58 + r * 25} width="20" height="17" rx="3" />
        )),
      )}
      <circle className="f" cx="190" cy="126" r="20" />
      <path className="s" d="M190 114v12l8 5" />
    </>
  ),
};

/** The knowledge assistant, simplified: sample documents in, sourced answers out. */
export function Pipeline({ className = "" }: { className?: string }) {
  const stages = [
    { x: 46, label: "Sample docs" },
    { x: 148, label: "Index" },
    { x: 250, label: "Retrieve" },
    { x: 382, label: "Answer + sources" },
  ];
  return (
    <figure className={`illo !aspect-[12/5] ${className}`} aria-hidden="true">
      <svg viewBox="0 0 480 200" fill="none">
        {/* documents */}
        <path className="f" d="M22 46h36l10 10v52H22z" transform="rotate(-6 46 80)" />
        <path className="f" d="M26 42h36l10 10v52H26z" />
        <path className="s o" d="M33 62h28M33 70h24M33 78h30" />
        {/* index */}
        <rect className="f" x="122" y="44" width="52" height="64" rx="4" />
        <path className="s o" d="M122 65h52M122 86h52" />
        <path className="s" d="M142 54h12M142 75h12M142 96h12" />
        {/* retrieve */}
        <circle className="lens" cx="246" cy="72" r="18" />
        <path className="s handle" d="M259 85l14 14" />
        {/* answer */}
        <rect className="f" x="320" y="40" width="124" height="70" rx="8" />
        <circle className="a" cx="334" cy="54" r="5" />
        <path className="s" d="M346 54h84M334 70h96M334 80h70" />
        <circle className="a" cx="412" cy="96" r="5" />
        <circle className="a" cx="428" cy="96" r="5" />
        <text className="l" x="412" y="98.6" textAnchor="middle">
          1
        </text>
        <text className="l" x="428" y="98.6" textAnchor="middle">
          2
        </text>
        <path className="g flow" d="M76 76h38M182 76h40M280 76h34" />
        {/* branches */}
        <path className="g" d="M352 110v34M412 110v34" />
        <rect className="f" x="318" y="144" width="68" height="30" rx="4" />
        <path className="s o" d="M318 154h68" />
        <path className="s" d="M330 164h8M344 164h8M358 164h8" />
        <rect className="f" x="396" y="146" width="74" height="26" rx="10" />
        <text className="l" x="433" y="162.5" textAnchor="middle">
          not in the sources
        </text>
        {stages.map((st) => (
          <text key={st.label} className="l o" x={st.x} y="28" textAnchor="middle">
            {st.label}
          </text>
        ))}
        <text className="l o" x="352" y="190" textAnchor="middle">
          weekly briefing
        </text>
      </svg>
    </figure>
  );
}

const anatomy: { n: number; x: number; y: number }[] = [
  { n: 1, x: 74, y: 10 },
  { n: 2, x: 206, y: 86 },
  { n: 3, x: 336, y: 76 },
  { n: 4, x: 434, y: 104 },
  { n: 5, x: 254, y: 259 },
  { n: 6, x: 166, y: 142 },
  { n: 7, x: 346, y: 50 },
  { n: 8, x: 348, y: 178 },
  { n: 9, x: 70, y: 194 },
];

/**
 * Everything a website project includes, drawn as one page with numbered
 * callouts. The list it refers to is rendered beside it by the page.
 */
export function Anatomy({ className = "" }: { className?: string }) {
  return (
    <figure className={`illo !aspect-[8/5] ${className}`} aria-hidden="true">
      <svg viewBox="0 0 480 300" fill="none">
        {/* 9 · handover doc behind the page */}
        <g transform="rotate(-6 50 236)">
          <path className="f" d="M14 196h44l10 10v72H14z" />
          <path className="s o" d="M22 220h32M22 230h28M22 240h34M22 250h24" />
        </g>
        {/* the page */}
        <rect className="f" x="60" y="40" width="300" height="236" rx="10" />
        <path className="s o" d="M60 60h300" />
        <circle className="dot" cx="72" cy="50" r="2" />
        <circle className="dot" cx="80" cy="50" r="2" />
        <circle className="dot" cx="88" cy="50" r="2" />
        {/* 7 · performance gauge in the bar */}
        <path className="s" d="M318 54a8 8 0 0 1 16 0" />
        <path className="s" d="M326 54l5-5" />
        {/* 2 · headline and copy */}
        <path className="s thick" d="M84 86h110M84 100h84" />
        <path className="s o" d="M84 116h96M84 124h80" />
        {/* 6 · button with its focus ring */}
        <rect className="a" x="84" y="134" width="64" height="16" rx="8" />
        <rect className="g" x="79" y="129" width="74" height="26" rx="13" />
        {/* 3 · art direction */}
        <rect className="a" x="214" y="76" width="122" height="84" rx="4" />
        <path className="s o" d="M226 148l26-28 18 18 14-12 40 22" />
        {/* 8 · analytics in the cards row */}
        {[84, 176, 268].map((x) => (
          <rect key={x} className="f" x={x} y="178" width="80" height="54" rx="4" />
        ))}
        <path className="s" d="M280 222v-14M292 222v-24M304 222v-18M316 222v-30" />
        {/* 5 · code underneath */}
        <rect className="f" x="150" y="250" width="92" height="18" rx="9" />
        <text className="l" x="196" y="262" textAnchor="middle">
          {"</>  built by hand"}
        </text>
        {/* 4 · phone */}
        <rect className="f" x="370" y="104" width="64" height="124" rx="10" />
        <path className="s thick" d="M380 132h38" />
        <path className="s o" d="M380 142h30" />
        <rect className="a" x="380" y="152" width="44" height="34" rx="3" />
        <rect className="a" x="380" y="194" width="26" height="9" rx="4.5" />
        {/* 1 · positioning note */}
        <g transform="rotate(-6 46 30)">
          <rect className="f" x="14" y="6" width="58" height="42" rx="3" />
          <circle className="s" cx="43" cy="27" r="11" />
          <circle className="s" cx="43" cy="27" r="5" />
          <circle className="dot" cx="43" cy="27" r="1.6" />
        </g>
        {/* callouts */}
        {anatomy.map((c) => (
          <g key={c.n}>
            <circle className="f" cx={c.x} cy={c.y} r="9" />
            <text className="l" x={c.x} y={c.y + 2.8} textAnchor="middle">
              {c.n}
            </text>
          </g>
        ))}
      </svg>
    </figure>
  );
}
