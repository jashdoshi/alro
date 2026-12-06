import type { Metadata } from "next";
import { Glace } from "@/components/glace/glace";
import "./glace.css";

export const metadata: Metadata = {
  title: "GLACÉ — Cooling, reimagined",
  description: "Introducing Glacé. Every unit is a limited edition.",
  robots: { index: false },
};

export default function Page() {
  return <Glace />;
}
