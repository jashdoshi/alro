import Link from "next/link";
import { site } from "@/content/site";
import css from "./pages.module.css";

export const Foot = () => <footer className={css.foot}><span>&copy; 2026 Alro. {site.city}.</span><span><a href={`mailto:${site.email}`}>{site.email}</a><Link href="/privacy">Privacy</Link><Link href="/">Back to the start</Link></span></footer>;
