import { ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "alro: Your data stays yours.";

export default function Image() {
  return ogImage({ label: "Security", headline: "Your data stays yours.", inside: true });
}
