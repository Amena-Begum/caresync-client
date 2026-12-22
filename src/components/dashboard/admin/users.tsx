"use client";

import { useState } from "react";
import { PageTitle, Tag } from "@/components/dashboard/ui";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useAction } from "@/hooks/use-action";
import { usePaged } from "@/hooks/use-paged";
import { useSession } from "@/lib/auth-client";
import { ROLE_LABEL } from "@/lib/constants";
import { stamp } from "@/lib/format";
import type { AppUser, Role } from "@/lib/types";
import { PagedTable } from "./paged-table";

export function UserManagement() {
  const list = usePaged<AppUser>("/api/admin/users", "role");
  const { data: session } = useSession();
  const [editing, setEditing] = useState<AppUser | null>(null);
  return (
    <>
      <PageTitle title="Users and roles" text="Change what someone can do on the platform, or suspend an account." />
      <PagedTable
        list={list}
        noun="user"
        caption="Users"
        placeholder="Search name, email, phone"
        filters={[
          { value: "", label: "All" },
          { value: "patient", label: "Patients" },
          { value: "operator", label: "Doctors" },
          { value: "admin", label: "Admins" },
        ]}
        columns={[
          {
            head: "User",
            cell: (u) => (
              <span className="flex items-center gap-3">
                <UserAvatar name={u.name} image={u.image} className="hidden sm:inline-flex" />
                <span className="min-w-0">
                  <span className="font-semibold">{u.name}</span>
                  <span className="block text-sm break-all text-muted-foreground">{u.email}</span>
                </span>
              </span>
            ),
          },
          { head: "Role", cell: (u) => <Tag tone="info">{ROLE_LABEL[u.role]}</Tag> },
          { head: "Status", cell: (u) => <Tag tone={u.isSuspended ? "bad" : "good"}>{u.isSuspended ? "Suspended" : "Active"}</Tag> },
          { head: "Joined", cell: (u) => stamp(u.createdAt, false) },
          {
            head: "Edit",
            bare: true,
            cell: (u) =>
              u._id === session?.user.id ? (
                <span className="text-sm text-muted-foreground">This is you</span>
              ) : (
                <Button variant="outline" size="sm" className="h-11 w-full md:w-auto" onClick={() => setEditing(u)}>
                  Edit
                </Button>
              ),
          },
        ]}
      />
      {editing && <UserDialog key={editing._id} user={editing} onClose={() => setEditing(null)} onSaved={list.reload} />}
    </>
  );
}

function UserDialog({ user, onClose, onSaved }: { user: AppUser; onClose: () => void; onSaved: () => void }) {
  const [role, setRole] = useState<Role>(user.role);
  const [isSuspended, setSuspended] = useState(user.isSuspended);
  const { busy, run } = useAction();
  return (
    <Dialog open onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent className="max-w-md! gap-0 p-6">
        <DialogTitle className="text-2xl font-semibold">{user.name}</DialogTitle>
        <DialogDescription className="break-all text-muted-foreground">{user.email}</DialogDescription>
        <form
          className="mt-5 space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            if (await run(`/api/admin/users/${user._id}`, "PATCH", { role, isSuspended })) {
              onSaved();
              onClose();
            }
          }}
        >
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Role</span>
            <select className="field" value={role} onChange={(e) => setRole(e.target.value as Role)}>
              {(["patient", "operator", "admin"] as const).map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABEL[r]}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Account status</span>
            <select className="field" value={isSuspended ? "suspended" : "active"} onChange={(e) => setSuspended(e.target.value === "suspended")}>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </select>
          </label>
          {role === "admin" && user.role !== "admin" && <p className="text-sm font-medium text-warn">Admins can see all bookings and payments and change every account.</p>}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={busy}>
              Go back
            </Button>
            <Button type="submit" disabled={busy || (role === user.role && isSuspended === user.isSuspended)}>
              {busy ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
