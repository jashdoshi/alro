import { ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "alro: Your team already knows the answer. They just can’t find it.";

export default function Image() {
  return ogImage({ label: "Alro Brain", headline: "Your team already knows the answer. They just can’t find it." });
}
