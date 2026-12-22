"use client";

import { useEffect } from "react";
import { toast } from "sonner";

/** Shows a message that was saved just before a full page load. */
export function FlashToast() {
  useEffect(() => {
    const message = sessionStorage.getItem("caresync-toast");
    if (!message) return;
    const timer = setTimeout(() => {
      sessionStorage.removeItem("caresync-toast");
      toast.success(message);
    }, 150);
    return () => clearTimeout(timer);
  }, []);
  return null;
}
