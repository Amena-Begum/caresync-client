import type { Metadata } from "next";
import { PatientQueue } from "@/components/dashboard/operator/queue";

export const metadata: Metadata = { title: "My Patients Queue" };

export default function Page() {
  return <PatientQueue />;
}
