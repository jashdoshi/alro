"use client";

import { useRef } from "react";

/** A sheet that leans toward the cursor, as if held up to the light. Mouse only; touch leaves it flat. */
export function Tilt({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = ref.current!.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    ref.current!.style.setProperty("--ry", `${x * 6}deg`);
    ref.current!.style.setProperty("--rx", `${-y * 5}deg`);
    ref.current!.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
    ref.current!.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
  };
  const leave = () => {
    ref.current!.style.setProperty("--ry", "0deg");
    ref.current!.style.setProperty("--rx", "0deg");
  };
  return (
    <div ref={ref} className={`tilt ${className}`} onPointerMove={move} onPointerLeave={leave}>
      {children}
    </div>
  );
}
