import type { Metadata } from "next";
import { Schedule } from "@/components/dashboard/operator/schedule";

export const metadata: Metadata = { title: "Schedule & Slots" };

export default function Page() {
  return <Schedule />;
}
