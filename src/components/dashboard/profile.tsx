"use client";

import { ImageUp, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Field } from "@/components/auth/form-bits";
import { LoadError, PageTitle, TableSkeleton, Tag } from "@/components/dashboard/ui";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { useAction } from "@/hooks/use-action";
import { useApi } from "@/hooks/use-api";
import { useSession } from "@/lib/auth-client";
import { ROLE_LABEL } from "@/lib/constants";
import { stamp } from "@/lib/format";
import type { AppUser } from "@/lib/types";
import { uploadImage } from "@/lib/upload";
import { imageUrlProblem, nameProblem } from "@/lib/validation";

export function ProfileSettings() {
  const { data, loading, error, reload } = useApi<{ data: AppUser }>("/api/users/me");
  if (loading) return <TableSkeleton />;
  if (!data) return <LoadError message={error ?? "Could not load your profile."} retry={reload} />;
  return <ProfileForm user={data.data} />;
}

function ProfileForm({ user }: { user: AppUser }) {
  const router = useRouter();
  const { refetch } = useSession();
  const file = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({ name: user.name, phone: user.phone ?? "", city: user.city ?? "", bio: user.bio ?? "", image: user.image ?? "" });
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [uploading, setUploading] = useState(false);
  const { busy, run } = useAction();
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function save(values = form) {
    const next = {
      name: nameProblem(values.name) ?? undefined,
      phone: values.phone && !/^\+?[\d\s-]{8,18}$/.test(values.phone.trim()) ? "Enter a valid phone number." : undefined,
      image: imageUrlProblem(values.image) ?? undefined,
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;
    if (await run("/api/users/me", "PATCH", values)) {
      // Refresh the session copy too, so the avatar and name change in the header
      await refetch({ query: { disableCookieCache: true } });
      router.refresh();
    }
  }

  return (
    <>
      <PageTitle title="Profile settings" text={`${ROLE_LABEL[user.role]} account, member since ${stamp(user.createdAt, false)}.`} action={<Tag tone="info">{ROLE_LABEL[user.role]}</Tag>} />
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
        className="max-w-3xl space-y-5 rounded-xl border bg-card p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center gap-5">
          <UserAvatar name={form.name} image={/^https:\/\//.test(form.image) ? form.image : null} className="size-24 text-2xl" />
          <div>
            <Button type="button" variant="outline" disabled={uploading || busy} onClick={() => file.current?.click()}>
              {uploading ? <Loader2 className="animate-spin" /> : <ImageUp />} {uploading ? "Uploading…" : "Upload a new photo"}
            </Button>
            <p className="mt-2 text-sm text-muted-foreground">JPG, PNG or WEBP, up to 4 MB.</p>
          </div>
          <input
            ref={file}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            aria-label="Upload a profile photo"
            onChange={async (e) => {
              const picked = e.target.files?.[0];
              if (!picked) return;
              setUploading(true);
              try {
                const image = await uploadImage(picked, "avatar");
                setForm((f) => ({ ...f, image }));
                await save({ ...form, image });
              } catch (err) {
                toast.error(err instanceof Error ? err.message : "Upload failed.");
              } finally {
                setUploading(false);
                if (file.current) file.current.value = "";
              }
            }}
          />
        </div>
        <Field id="image" label="Photo URL" type="url" value={form.image} onChange={set("image")} error={errors.image} placeholder="https://" />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="name" label="Full name" autoComplete="name" value={form.name} onChange={set("name")} error={errors.name} />
          <Field id="email" label="Email" value={user.email} onChange={() => {}} readOnly disabled hint="Your login email cannot be changed." />
          <Field id="phone" label="Phone" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} error={errors.phone} placeholder="+880 1700 000 000" />
          <Field id="city" label="City" value={form.city} onChange={set("city")} maxLength={60} />
        </div>
        <div>
          <label htmlFor="bio" className="mb-1.5 block text-sm font-semibold">
            Bio
          </label>
          <textarea id="bio" rows={4} maxLength={500} className="field" value={form.bio} onChange={(e) => set("bio")(e.target.value)} placeholder="Allergies, long-term conditions or anything a doctor should know." />
          <p className="mt-1 text-sm text-muted-foreground">{form.bio.length} of 500 characters</p>
        </div>
        <Button type="submit" size="lg" disabled={busy || uploading}>
          {busy ? "Saving…" : "Save changes"}
        </Button>
      </form>
    </>
  );
}
