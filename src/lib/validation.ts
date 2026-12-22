// Shared by the register form and the Better Auth server hook, so the rules are enforced twice
export function passwordProblem(password: string): string | null {
  if (password.length < 6) return "Password must be at least 6 characters.";
  if (!/[A-Z]/.test(password)) return "Password must include at least one uppercase letter.";
  if (!/[a-z]/.test(password)) return "Password must include at least one lowercase letter.";
  if (password.length > 128) return "Password is too long.";
  return null;
}

export function emailProblem(email: string): string | null {
  if (!email.trim()) return "Email is required.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return "Please enter a valid email address.";
  return null;
}

export function nameProblem(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length < 2) return "Please enter your full name.";
  if (trimmed.length > 60) return "Name is too long.";
  return null;
}

export const SIGNUP_ROLES = ["patient", "operator"] as const;
export type SignupRole = (typeof SIGNUP_ROLES)[number];
export const isSignupRole = (value: unknown): value is SignupRole => SIGNUP_ROLES.includes(value as SignupRole);

// Set on the browser right before "Continue with Google" so a brand-new Google account gets the chosen role
export const GOOGLE_ROLE_COOKIE = "cs_google_role";

/** Extra details a doctor gives while registering. Checked in the form and again on the server. */
export interface DoctorApplication {
  department: string;
  title: string;
  licenseNumber: string;
  fee: number;
  clinicName: string;
  city: string;
}

export function applicationProblems(a: Partial<DoctorApplication>): Partial<Record<keyof DoctorApplication, string>> {
  const out: Partial<Record<keyof DoctorApplication, string>> = {};
  const text = (v: unknown) => String(v ?? "").trim();
  if (!text(a.department)) out.department = "Choose your department.";
  if (text(a.title).length < 3 || text(a.title).length > 80) out.title = "Enter your specialty title.";
  if (text(a.licenseNumber).length < 4 || text(a.licenseNumber).length > 40) out.licenseNumber = "Enter your BMDC / license number.";
  if (!(Number(a.fee) >= 100 && Number(a.fee) <= 20000)) out.fee = "Enter a fee between 100 and 20,000.";
  if (text(a.clinicName).length < 2 || text(a.clinicName).length > 100) out.clinicName = "Enter your clinic or hospital.";
  if (text(a.city).length < 2 || text(a.city).length > 60) out.city = "Enter your city.";
  return out;
}

export function imageUrlProblem(url: string): string | null {
  if (!url.trim()) return null;
  return /^https:\/\/[^\s]+\.[^\s]+$/.test(url.trim()) ? null : "The photo link must start with https://";
}
