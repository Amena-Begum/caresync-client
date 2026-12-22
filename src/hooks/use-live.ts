"use client";

import { useEffect } from "react";

/** Refreshes while the tab is visible, so a status change on the other side shows up by itself. */
export function useLive(reload: () => void, seconds = 20) {
  useEffect(() => {
    const tick = () => document.visibilityState === "visible" && reload();
    const timer = setInterval(tick, seconds * 1000);
    window.addEventListener("focus", tick);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", tick);
    };
  }, [reload, seconds]);
}
