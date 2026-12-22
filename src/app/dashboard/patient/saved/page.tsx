import type { Metadata } from "next";
import { SavedSpecialists } from "@/components/dashboard/patient/saved";

export const metadata: Metadata = { title: "Saved Specialists" };

export default function Page() {
  return <SavedSpecialists />;
}
