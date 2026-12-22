"use client";

import { BadgeCheck, FileText } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog, PageTitle, Tag } from "@/components/dashboard/ui";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useAction } from "@/hooks/use-action";
import { usePaged } from "@/hooks/use-paged";
import { money, stamp } from "@/lib/format";
import type { OwnDoctor } from "@/lib/types";
import { PagedTable } from "./paged-table";

const VERDICT = { pending: ["warn", "Pending"], approved: ["good", "Approved"], rejected: ["bad", "Rejected"] } as const;

export function DoctorVerification() {
  const list = usePaged<OwnDoctor>("/api/admin/doctors");
  const [open, setOpen] = useState<OwnDoctor | null>(null);
  const counts = list.data?.meta.counts ?? {};
  const label = (name: string, key: string) => (counts[key] ? `${name} (${counts[key]})` : name);
  return (
    <>
      <PageTitle title="Doctor verification" text="Compare each license with the BMDC register, then decide who can see patients." />
      <PagedTable
        list={list}
        noun="doctor"
        caption="Doctors"
        placeholder="Search name, license, city"
        filters={[
          { value: "", label: "All" },
          { value: "pending", label: label("Pending", "pending") },
          { value: "approved", label: label("Approved", "approved") },
          { value: "rejected", label: label("Rejected", "rejected") },
        ]}
        columns={[
          {
            head: "Doctor",
            cell: (d) => (
              <span className="flex items-center gap-3">
                <UserAvatar name={d.name} image={d.image} className="hidden sm:inline-flex" />
                <span>
                  <span className="font-semibold">{d.name}</span>
                  <span className="block text-sm text-muted-foreground">{d.title || "Profile not completed"}</span>
                </span>
              </span>
            ),
          },
          { head: "License", cell: (d) => <span className="font-mono text-xs">{d.licenseNumber || "Missing"}</span> },
          { head: "City", cell: (d) => d.city || "Not set" },
          {
            head: "Status",
            cell: (d) => (
              <span className="inline-flex flex-wrap gap-1.5">
                <Tag tone={VERDICT[d.verificationStatus][0]}>{VERDICT[d.verificationStatus][1]}</Tag>
                {d.isVerified && <Tag tone="info">Badge</Tag>}
                {d.isSuspended && <Tag tone="bad">Suspended</Tag>}
              </span>
            ),
          },
          {
            head: "Review",
            bare: true,
            cell: (d) => (
              <Button size="sm" className="h-11 w-full md:w-auto" variant={d.verificationStatus === "pending" ? "default" : "outline"} onClick={() => setOpen(d)}>
                {d.verificationStatus === "pending" ? "Review" : "Manage"}
              </Button>
            ),
          },
        ]}
      />
      {open && <DoctorDialog key={open._id} doctor={open} onClose={() => setOpen(null)} onChanged={list.reload} />}
    </>
  );
}

function DoctorDialog({ doctor: d, onClose, onChanged }: { doctor: OwnDoctor; onClose: () => void; onChanged: () => void }) {
  const { busy, run } = useAction();
  const [rejecting, setRejecting] = useState(false);
  const [suspending, setSuspending] = useState(false);
  const [reason, setReason] = useState("");
  const account = typeof d.userId === "object" && d.userId ? d.userId : null;
  const act = async (body: object) => {
    if (await run(`/api/admin/doctors/${d._id}`, "PATCH", body)) {
      onChanged();
      onClose();
    }
  };
  return (
    <>
      <Dialog open={!rejecting && !suspending} onOpenChange={(o) => !o && !rejecting && !suspending && onClose()}>
        <DialogContent className="max-w-2xl! gap-0 p-0 text-base">
          <div className="chart-paper flex items-center gap-4 border-b p-6 pr-14">
            <UserAvatar name={d.name} image={d.image} className="size-16 text-xl" />
            <div>
              <DialogTitle className="text-2xl font-bold">{d.name}</DialogTitle>
              <DialogDescription className="text-base text-muted-foreground">
                {d.title || "No title yet"} {account && <span className="block text-sm break-all">{account.email}</span>}
              </DialogDescription>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-x-6 px-6 pt-2">
            {[
              ["License number", d.licenseNumber || "Missing"],
              ["Department", d.department.replace(/-/g, " ") || "Missing"],
              ["Clinic", [d.clinicName, d.city].filter(Boolean).join(", ") || "Missing"],
              ["Consultation fee", d.fee ? money(d.fee) : "Missing"],
              ["Qualifications", d.qualifications.join(", ") || "None given"],
              ["Applied", stamp(d.createdAt, false)],
            ].map(([k, v]) => (
              <div key={k} className="border-b py-3">
                <dt className="text-sm text-muted-foreground">{k}</dt>
                <dd className="font-semibold first-letter:uppercase">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="px-6 py-5">
            <h3 className="font-semibold">Submitted documents</h3>
            {d.documents.length ? (
              <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {d.documents.map((doc) => (
                  <li key={doc.url}>
                    <a href={doc.url} target="_blank" rel="noreferrer" className="group block">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={doc.url} alt={doc.label} className="aspect-[4/3] w-full rounded-[6px] border bg-muted object-cover group-hover:border-primary" />
                      <span className="mt-1.5 flex items-center gap-1.5 text-sm text-primary underline underline-offset-4">
                        <FileText className="size-3.5 shrink-0" /> <span className="truncate">{doc.label}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-muted-foreground">No documents uploaded yet.</p>
            )}
            {d.rejectionReason && <p className="mt-4 text-destructive">Rejected: {d.rejectionReason}</p>}
          </div>
          <div className="sticky bottom-0 flex flex-wrap gap-2 border-t bg-popover p-4">
            {d.verificationStatus !== "approved" && (
              <Button onClick={() => act({ action: "approve" })} disabled={busy}>
                <BadgeCheck /> Approve
              </Button>
            )}
            {d.verificationStatus !== "rejected" && (
              <Button variant="destructive" onClick={() => setRejecting(true)} disabled={busy}>
                Reject
              </Button>
            )}
            {d.verificationStatus === "approved" && (
              <Button variant="outline" onClick={() => act({ action: "badge", value: !d.isVerified })} disabled={busy}>
                {d.isVerified ? "Remove verified badge" : "Give verified badge"}
              </Button>
            )}
            <Button variant={d.isSuspended ? "outline" : "destructive"} className="sm:ml-auto" onClick={() => (d.isSuspended ? act({ action: "suspend", value: false }) : setSuspending(true))} disabled={busy}>
              {d.isSuspended ? "Reactivate account" : "Suspend account"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <ConfirmDialog open={rejecting} title={`Reject ${d.name}?`} text="The doctor sees your reason and can correct the details." action="Reject application" busy={busy} onClose={() => setRejecting(false)} onConfirm={() => act({ action: "reject", reason })}>
        <label className="mt-4 block">
          <span className="mb-1.5 block text-sm font-semibold">Reason</span>
          <textarea className="field" rows={3} maxLength={400} value={reason} onChange={(e) => setReason(e.target.value)} />
        </label>
      </ConfirmDialog>
      <ConfirmDialog open={suspending} title={`Suspend ${d.name}?`} text="The profile leaves the directory and the doctor cannot log in until you reactivate the account." action="Suspend account" busy={busy} onClose={() => setSuspending(false)} onConfirm={() => act({ action: "suspend", value: true })} />
    </>
  );
}
