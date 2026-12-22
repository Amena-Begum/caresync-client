import type { Metadata } from "next";
import { AllBookings } from "@/components/dashboard/admin/records";

export const metadata: Metadata = { title: "All Bookings" };

export default function Page() {
  return <AllBookings />;
}
