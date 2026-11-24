"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";

const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

/** Every pair of people is a path an answer can get lost on. */
function Paths() {
  return (
    <div className="h-paths" role="img" aria-label="5 people have 10 paths between them, 12 have 66, 25 have 300.">
      {[5, 12, 25].map((n) => {
        const pts = Array.from({ length: n }, (_, i) => {
          const a = (i / n) * Math.PI * 2 - Math.PI / 2;
          return [50 + Math.cos(a) * 42, 50 + Math.sin(a) * 42];
        });
        let d = "";
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) d += `M${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)}L${pts[j][0].toFixed(1)} ${pts[j][1].toFixed(1)}`;
        return (
          <figure key={n} aria-hidden="true">
            <svg viewBox="0 0 100 100">
              <path d={d} style={{ stroke: n === 25 ? "var(--signal-text)" : "currentColor" }} strokeOpacity={n === 25 ? 0.6 : 0.35} strokeWidth={n === 25 ? ".3" : ".6"} fill="none" />
            </svg>
            <b>{(n * (n - 1)) / 2}</b>
            <span className="meta">{n} people</span>
          </figure>
        );
      })}
    </div>
  );
}

function Slider({ id, label, value, min, max, step = 1, show, onChange }: { id: string; label: string; value: number; min: number; max: number; step?: number; show: string; onChange: (n: number) => void }) {
  return (
    <label htmlFor={id}>
      <span className="top">
        {label}
        <b>{show}</b>
      </span>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
        style={{ "--p": `${((value - min) / (max - min)) * 100}%` } as CSSProperties}
      />
    </label>
  );
}

/** What the asking and searching costs a year, from three sliders. */
export function Cost() {
  const [people, setPeople] = useState(25);
  const [hours, setHours] = useState(5);
  const [rate, setRate] = useState(60);
  const weekly = people * hours;

  return (
    <section className="h-sec" aria-labelledby="h-cost">
      <div className="wrap h-split">
        <div>
          <div className="h-hd !mb-8">
            <h2 id="h-cost" className="t-h2">
              Here’s what “quick questions” are really costing you.
            </h2>
            <p className="lead">Move the sliders. Try not to wince.</p>
          </div>
          <div className="h-sl">
            <Slider id="s-p" label="People on the team" value={people} min={5} max={80} show={String(people)} onChange={setPeople} />
            <Slider id="s-h" label="Hours a week each, asking and searching" value={hours} min={1} max={15} show={String(hours)} onChange={setHours} />
            <Slider id="s-r" label="Blended cost per hour" value={rate} min={10} max={200} step={5} show={`$${rate}`} onChange={setRate} />
          </div>
        </div>
        <div>
          <div className="h-res" aria-live="polite">
            <span className="meta">Burned every year</span>
            <span className="h-big">
              {usd(weekly * rate * 50)}
            </span>
            <div className="row">
              <span>Hours lost every week</span>
              <b>{weekly.toLocaleString("en-US")}</b>
            </div>
            <div className="row">
              <span>Every week</span>
              <b>{usd(weekly * rate)}</b>
            </div>
          </div>
          <Link href="/audit" className="btn btn-lg h-stop" data-cta>
            Stop the {usd(weekly * rate)}/week leak <span aria-hidden="true">→</span>
          </Link>
          <p className="h-note">
            And that’s the conservative version. McKinsey found knowledge workers spend about 19% of their week searching for information (2012). Hiring more people doesn’t fix it. It just adds more ways for answers to get lost:
          </p>
          <Paths />
        </div>
      </div>
    </section>
  );
}
