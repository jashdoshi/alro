import { ogSiteImage, ogSiteSize } from "@/lib/og-site";

export const size = ogSiteSize;
export const contentType = "image/png";
export const alt = "alro: websites for businesses that are better than their website";

export default function Image() {
  return ogSiteImage("Websites for businesses that are better than their website.");
}
