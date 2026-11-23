import { iconImage } from "@/lib/icon-image";

/** PNG fallback beside icon.svg, for browsers and crawlers that skip SVG favicons. */
export const size = { width: 96, height: 96 };
export const contentType = "image/png";

export default function Icon() {
  return iconImage(96, 18);
}
