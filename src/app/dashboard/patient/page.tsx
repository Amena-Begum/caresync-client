import type { Metadata } from "next";
import { MyAppointments } from "@/components/dashboard/patient/appointments";

export const metadata: Metadata = { title: "My Appointments" };

export default function Page() {
  return <MyAppointments />;
}
