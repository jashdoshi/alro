import type { Metadata } from "next";
import { Lost } from "@/components/film/city";

export const metadata: Metadata = { title: "Lost, by Alro", robots: { index: false } };

export default function NotFound() {
  return <Lost />;
}
