import type { AppointmentStatus, Role } from "./types";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000").replace(/\/$/, "");

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/specialists", label: "Find Specialists" },
  { href: "/clinics", label: "Clinics & Departments" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/ai-assistant", label: "AI Health Assistant" },
];

export const ROLE_LABEL: Record<Role, string> = { patient: "Patient", operator: "Doctor", admin: "Admin" };

/** The second entry of the account menu depends on the role. */
export const ROLE_WORK: Record<Role, { href: string; label: string }> = {
  patient: { href: "/dashboard/patient", label: "My Appointments" },
  operator: { href: "/dashboard/operator/queue", label: "Schedule Queue" },
  admin: { href: "/dashboard/admin/appointments", label: "All Bookings" },
};

export const STATUS_LABEL: Record<AppointmentStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  "in-progress": "In-Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const HOTLINE = "+880 9610 100 200";
export const SUPPORT_EMAIL = "support@caresync.com";
export const AI_DISCLAIMER = "This is general guidance from an AI, not a diagnosis. It does not replace professional medical advice.";
