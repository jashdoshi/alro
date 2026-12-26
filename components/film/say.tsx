import { site } from "@/content/site";
import type { Shot } from "@/components/sky/engine";
import css from "@/components/sky/sky.module.css";

/** The screens that fly past at night. First screens first: those are the ones that land. */
export const SHOTS: Shot[] = [...site.projects.map((w, i) => ({ src: w.shots[0], owner: i })), ...site.projects.flatMap((w, i) => w.shots.slice(1).map((src) => ({ src, owner: i })))];

const has = (slug: string) => site.projects.some((p) => p.slug === slug);
/** Only what the site can show. Each one plays the thing it is talking about, and says where to see the rest. */
export const SERVICES: { name: string; see: string; clip: string; slug?: string }[] = [
  { name: "Brand and words", see: "What you stand for, said so well that people repeat it.", clip: "araaha-1", slug: "araaha" },
  { name: "Launch sites", see: "Coachivaa read 200 quotations. Ours took ten days to become this.", clip: "coach-1", slug: "coachivaa" },
  { name: "Launch films", see: "Twenty-eight seconds, and a coach feels understood.", clip: "coach-2", slug: "coachivaa" },
  { name: "Online stores", see: "Where a ring gets the light a counter would give it.", clip: "araaha-2", slug: "araaha" },
  { name: "Portfolios", see: "Dheer was offered work after his.", clip: "dheer-3", slug: "dheer" },
  { name: "Whole worlds", see: "Skies, storms, streets. You\u2019re inside one.", clip: has("sumedh") ? "sumedh-1" : "dheer-2", slug: has("sumedh") ? "sumedh" : undefined },
];

export const STAGES = [
  { h: "Listen", p: "Hard questions first. We\u2019re after the one sentence your competitors can\u2019t say." },
  { h: "Shape", p: "You see it as a real page you can scroll, words and all. No mood boards, no imagining." },
  { h: "Build", p: "The two people who designed it build it. What you fell for is what goes live." },
  { h: "Launch", p: "It goes out, we watch real people use it, and we keep sharpening until it cuts." },
];

/** Words that come up one after another. */
export function Say({ children, stop = false }: { children: string; stop?: boolean }) {
  const words = children.split(" ");
  return <>{words.map((w, i) => <span key={i}><span className={css.wd} style={{ "--i": i } as React.CSSProperties}>{w}{stop && i === words.length - 1 ? <Stop /> : null}</span>{i < words.length - 1 ? " " : ""}</span>)}</>;
}
/** Where a full stop belongs. The real one is out in the sky, and flies here. */
export const Stop = () => <><i className={css.stop} data-stop aria-hidden="true" /><span className={css.w}>.</span></>;
