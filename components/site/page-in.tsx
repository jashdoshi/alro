import { ViewTransition } from "react";
import { ScrollFx } from "@/components/site/scroll-fx";

/**
 * Wraps each page so navigations tagged "page" play the column wipe in site.css.
 * It lives in every page, not the layout, because layouts persist and never enter or exit.
 * Scroll effects mount here too, so each page wires up its own reveals.
 */
export function PageIn({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter={{ page: "s-page", default: "none" }} exit={{ page: "s-page", default: "none" }} default="none">
      <main className="s-main">
        <ScrollFx />
        {children}
      </main>
    </ViewTransition>
  );
}
