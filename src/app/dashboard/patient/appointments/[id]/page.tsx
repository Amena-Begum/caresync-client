import type { Metadata } from "next";
import { AppointmentDetail } from "@/components/dashboard/patient/appointment-detail";

export const metadata: Metadata = { title: "Appointment" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <AppointmentDetail id={(await params).id} />;
}
