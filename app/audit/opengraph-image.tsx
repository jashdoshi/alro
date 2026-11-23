import { ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "alro: Find where your knowledge leaks.";

export default function Image() {
  return ogImage({ label: "Free knowledge audit", headline: "Find where your knowledge leaks.", inside: true });
}
