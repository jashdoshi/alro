import type { Metadata } from "next";
import { Teardown } from "@/components/film/city";

export const metadata: Metadata = { title: "A free teardown, by Alro", description: "Send us your site. We\u2019ll record what stops people, what loses them, and one idea. Three to five minutes, free.", alternates: { canonical: "/teardown" } };

export default function Page() {
  return <Teardown />;
}
