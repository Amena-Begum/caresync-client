import type { Metadata } from "next";
import { Credentials } from "@/components/dashboard/operator/credentials";

export const metadata: Metadata = { title: "Credentials & Profile" };

export default function Page() {
  return <Credentials />;
}
