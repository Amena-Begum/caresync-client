import type { Metadata } from "next";
import { UserManagement } from "@/components/dashboard/admin/users";

export const metadata: Metadata = { title: "Users & Roles" };

export default function Page() {
  return <UserManagement />;
}
