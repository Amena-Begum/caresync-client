"use client";

import { toast } from "sonner";
import { clearApiToken } from "@/lib/api";
import { signOut } from "@/lib/auth-client";

/** Clears the session and the in-memory API token, then reloads so no private data stays on screen. */
export async function logout() {
  const { error } = await signOut();
  if (error) {
    toast.error("Could not log you out. Please try again.");
    return;
  }
  clearApiToken();
  sessionStorage.setItem("caresync-toast", "You are logged out. Take care!");
  window.location.assign("/");
}
