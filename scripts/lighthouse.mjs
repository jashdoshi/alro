// Writes content/lighthouse.json from a real Lighthouse run (mobile).
// Usage: npm run audit -- http://localhost:3001/   (serve a production build for honest numbers)
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const url = process.argv[2] ?? "http://localhost:3000/";
const out = join(mkdtempSync(join(tmpdir(), "lh-")), "r.json");
execFileSync("npx", ["--yes", "lighthouse", url, "--output=json", `--output-path=${out}`, "--only-categories=performance,accessibility,best-practices,seo", "--chrome-flags=--headless=new", "--quiet"], { stdio: "inherit" });
const c = JSON.parse(readFileSync(out, "utf8")).categories;
const pct = (k) => Math.round(c[k].score * 100);
writeFileSync(new URL("../content/lighthouse.json", import.meta.url), JSON.stringify({ generatedAt: new Date().toISOString(), url, scores: { performance: pct("performance"), accessibility: pct("accessibility"), bestPractices: pct("best-practices"), seo: pct("seo") } }, null, 2) + "\n");
console.log("wrote content/lighthouse.json");
