"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Field } from "@/components/auth/form-bits";
import { ConfirmDialog, LoadError, PageTitle, TableSkeleton, Tag } from "@/components/dashboard/ui";
import { Waveform } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useAction } from "@/hooks/use-action";
import { useApi } from "@/hooks/use-api";
import { plural } from "@/lib/format";
import type { Department } from "@/lib/types";

export function DepartmentManagement() {
  const { data, loading, error, reload } = useApi<{ data: Department[] }>("/api/admin/departments");
  const [editing, setEditing] = useState<Department | "new" | null>(null);
  const [removing, setRemoving] = useState<Department | null>(null);
  const { busy, run } = useAction();
  return (
    <>
      <PageTitle
        title="Departments"
        text="These appear on the home page, in the search filter and in the AI assistant's advice."
        action={
          <Button onClick={() => setEditing("new")}>
            <Plus /> Add department
          </Button>
        }
      />
      {loading ? (
        <TableSkeleton />
      ) : !data ? (
        <LoadError message={error ?? "Could not load departments."} retry={reload} />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {data.data.map((d) => (
            <li key={d._id} className="flex flex-col rounded-xl border bg-card p-5">
              <Waveform slug={d.slug} className="h-10" />
              <div className="mt-4 flex items-center justify-between gap-3">
                <h2 className="text-xl font-semibold">{d.name}</h2>
                <Tag tone={d.isActive ? "good" : "mute"}>{d.isActive ? "Visible" : "Hidden"}</Tag>
              </div>
              <p className="mt-1.5 text-[0.95rem] text-muted-foreground">{d.description}</p>
              <div className="mt-auto flex items-center gap-2 pt-4">
                <span className="mr-auto text-sm font-semibold">{plural(d.doctorCount, "doctor")}</span>
                <Button variant="outline" size="icon" className="size-11" aria-label={`Edit ${d.name}`} onClick={() => setEditing(d)}>
                  <Pencil />
                </Button>
                <Button variant="destructive" size="icon" className="size-11" aria-label={`Delete ${d.name}`} onClick={() => setRemoving(d)}>
                  <Trash2 />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing && <DepartmentDialog key={editing === "new" ? "new" : editing._id} department={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSaved={reload} />}
      <ConfirmDialog
        open={Boolean(removing)}
        title={`Delete ${removing?.name ?? ""}?`}
        text="This cannot be undone. A department that still has doctors cannot be deleted, but you can hide it."
        action="Delete department"
        busy={busy}
        onClose={() => setRemoving(null)}
        onConfirm={async () => {
          await run(`/api/admin/departments/${removing!._id}`, "DELETE");
          setRemoving(null);
          reload();
        }}
      />
    </>
  );
}

function DepartmentDialog({ department, onClose, onSaved }: { department: Department | null; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({ name: department?.name ?? "", description: department?.description ?? "", conditions: department?.conditions.join(", ") ?? "", isActive: department?.isActive ?? true });
  const { busy, run } = useAction();
  return (
    <Dialog open onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent className="max-w-lg! gap-0 p-6">
        <DialogTitle className="text-2xl font-semibold">{department ? `Edit ${department.name}` : "Add a department"}</DialogTitle>
        <DialogDescription className="text-muted-foreground">Patients read this when they choose where to go.</DialogDescription>
        <form
          noValidate
          className="mt-5 space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            const body = { ...form, icon: department?.icon ?? "stethoscope", conditions: form.conditions.split(",").map((c) => c.trim()).filter(Boolean) };
            if (await run(department ? `/api/admin/departments/${department._id}` : "/api/admin/departments", department ? "PATCH" : "POST", body)) {
              onSaved();
              onClose();
            }
          }}
        >
          <Field id="dep-name" label="Name" value={form.name} onChange={(name) => setForm({ ...form, name })} maxLength={60} placeholder="Endocrinology" />
          <div>
            <label htmlFor="dep-text" className="mb-1.5 block text-sm font-semibold">
              Description
            </label>
            <textarea id="dep-text" rows={3} maxLength={300} className="field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <Field id="dep-conditions" label="Typical conditions" value={form.conditions} onChange={(conditions) => setForm({ ...form, conditions })} hint="Separate with commas. The AI assistant uses these." />
          <label className="flex items-center gap-3 py-1">
            <input type="checkbox" className="size-5 accent-primary" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Visible to patients
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={busy}>
              Go back
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? "Saving…" : "Save department"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
