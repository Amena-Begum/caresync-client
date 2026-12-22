import type { Metadata } from "next";
import { DepartmentManagement } from "@/components/dashboard/admin/departments";

export const metadata: Metadata = { title: "Departments" };

export default function Page() {
  return <DepartmentManagement />;
}
