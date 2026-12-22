import type { Metadata } from "next";
import { DoctorVerification } from "@/components/dashboard/admin/doctors";

export const metadata: Metadata = { title: "Doctor Verification" };

export default function Page() {
  return <DoctorVerification />;
}
