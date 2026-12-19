"use client";

import { useEffect } from "react";

/** Pages without the loader are ready at once. */
export function Ready() {
  useEffect(() => {
    document.documentElement.classList.add("ready");
  }, []);
  return null;
}
