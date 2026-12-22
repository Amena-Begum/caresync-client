"use client";

import { FileText, Loader2, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Field } from "@/components/auth/form-bits";
import { LoadError, PageTitle, TableSkeleton, Tag } from "@/components/dashboard/ui";
import { Button } from "@/components/ui/button";
import { useAction } from "@/hooks/use-action";
import { useApi } from "@/hooks/use-api";
import type { Department, OwnDoctor } from "@/lib/types";
import { uploadImage } from "@/lib/upload";
import { VerificationNotice } from "./verification-notice";

export function Credentials() {
  const me = useApi<{ data: OwnDoctor }>("/api/doctors/me");
  const departments = useApi<{ data: Department[] }>("/api/departments");
  if (me.loading || departments.loading) return <TableSkeleton />;
  if (!me.data || !departments.data) return <LoadError message={me.error ?? departments.error ?? "Could not load your profile."} retry={() => (me.reload(), departments.reload())} />;
  return <CredentialsForm key={me.data.data.verificationStatus} doctor={me.data.data} departments={departments.data.data} onSaved={me.reload} />;
}

const split = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

function CredentialsForm({ doctor, departments, onSaved }: { doctor: OwnDoctor; departments: Department[]; onSaved: () => void }) {
  const [form, setForm] = useState({
    title: doctor.title,
    department: doctor.department,
    licenseNumber: doctor.licenseNumber,
    clinicName: doctor.clinicName,
    city: doctor.city,
    address: doctor.address ?? "",
    fee: doctor.fee ? String(doctor.fee) : "",
    experienceYears: String(doctor.experienceYears ?? 0),
    qualifications: doctor.qualifications.join(", "),
    conditions: doctor.conditions.join(", "),
    languages: doctor.languages.join(", "),
    bio: doctor.bio ?? "",
  });
  const [documents, setDocuments] = useState(doctor.documents);
  const [uploading, setUploading] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const { busy, run } = useAction();
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <>
      <PageTitle title="Credentials and profile" text="What patients see on your page, and the papers our admins check." action={<Tag tone={doctor.verificationStatus === "approved" ? "good" : doctor.verificationStatus === "pending" ? "warn" : "bad"}>{{ approved: "Approved", pending: "Waiting for review", rejected: "Rejected" }[doctor.verificationStatus]}</Tag>} />
      <VerificationNotice status={doctor.verificationStatus} reason={doctor.rejectionReason} onCredentials />
      <form
        noValidate
        className="space-y-8 rounded-xl border bg-card p-6 sm:p-8"
        onSubmit={async (e) => {
          e.preventDefault();
          const body = { ...form, fee: Number(form.fee), experienceYears: Number(form.experienceYears), qualifications: split(form.qualifications), conditions: split(form.conditions), languages: split(form.languages), documents };
          if (await run("/api/doctors/me", "PUT", body)) onSaved();
        }}
      >
        <section>
          <h2 className="text-xl font-semibold">Medical license</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field id="licenseNumber" label="BMDC / license number" value={form.licenseNumber} onChange={set("licenseNumber")} hint={doctor.verificationStatus === "approved" ? "Changing this sends your profile back for review." : undefined} />
            <Field id="qualifications" label="Qualifications" value={form.qualifications} onChange={set("qualifications")} hint="Separate with commas." placeholder="MBBS (DMC), FCPS Medicine" />
          </div>
          <p className="mt-5 text-sm font-semibold">License documents and certificates</p>
          <ul className="mt-2 divide-y border-y">
            {documents.map((d, i) => (
              <li key={d.url} className="flex items-center justify-between gap-3 py-2">
                <a href={d.url} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-2 text-primary underline underline-offset-4">
                  <FileText className="size-4 shrink-0" /> <span className="truncate">{d.label}</span>
                </a>
                <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${d.label}`} onClick={() => setDocuments((list) => list.filter((_, n) => n !== i))}>
                  <Trash2 />
                </Button>
              </li>
            ))}
            {!documents.length && <li className="py-3 text-muted-foreground">No documents yet. Admins need at least your BMDC certificate.</li>}
          </ul>
          <Button type="button" variant="outline" className="mt-3" disabled={uploading || documents.length >= 6} onClick={() => file.current?.click()}>
            {uploading ? <Loader2 className="animate-spin" /> : <Upload />} Upload a document photo
          </Button>
          <input
            ref={file}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            aria-label="Upload a license document"
            onChange={async (e) => {
              const picked = e.target.files?.[0];
              if (!picked) return;
              setUploading(true);
              try {
                const url = await uploadImage(picked, "document");
                setDocuments((list) => [...list, { label: picked.name.slice(0, 60), url }]);
                toast.success("Document added. Save to send it.");
              } catch (err) {
                toast.error(err instanceof Error ? err.message : "Upload failed.");
              } finally {
                setUploading(false);
                if (file.current) file.current.value = "";
              }
            }}
          />
        </section>
        <section>
          <h2 className="text-xl font-semibold">Practice</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field id="title" label="Specialty title" value={form.title} onChange={set("title")} />
            <label>
              <span className="mb-1.5 block text-sm font-semibold">Department</span>
              <select className="field" value={form.department} onChange={(e) => set("department")(e.target.value)}>
                <option value="">Choose one</option>
                {departments.map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.name}
                  </option>
                ))}
              </select>
            </label>
            <Field id="clinicName" label="Clinic or hospital" value={form.clinicName} onChange={set("clinicName")} />
            <Field id="city" label="City" value={form.city} onChange={set("city")} />
            <Field id="address" label="Address" value={form.address} onChange={set("address")} className="sm:col-span-2" />
            <Field id="fee" label="Default consultation fee (৳)" type="number" min={100} value={form.fee} onChange={set("fee")} />
            <Field id="experienceYears" label="Years of experience" type="number" min={0} max={60} value={form.experienceYears} onChange={set("experienceYears")} />
            <Field id="conditions" label="Conditions you treat" value={form.conditions} onChange={set("conditions")} hint="Patients search by these. Separate with commas." />
            <Field id="languages" label="Languages" value={form.languages} onChange={set("languages")} hint="Separate with commas." placeholder="Bangla, English" />
          </div>
          <div className="mt-4">
            <label htmlFor="bio" className="mb-1.5 block text-sm font-semibold">
              About your practice
            </label>
            <textarea id="bio" rows={5} maxLength={1200} className="field" value={form.bio} onChange={(e) => set("bio")(e.target.value)} placeholder="Who you treat, how a first visit goes and what patients can expect." />
          </div>
        </section>
        <Button type="submit" size="lg" disabled={busy || uploading}>
          {busy ? "Saving…" : "Save profile"}
        </Button>
      </form>
    </>
  );
}
