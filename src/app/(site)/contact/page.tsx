import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { PageIntro } from "@/components/shared/bits";
import { HOTLINE, SUPPORT_EMAIL } from "@/lib/constants";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Contact & Support", description: "CareSync support hotlines, emergency numbers, office map and support tickets." };

const LINES = [
  ["Patient support", HOTLINE, "Every day, 8 am to 11 pm"],
  ["Doctor and clinic desk", "+880 9610 100 201", "Saturday to Thursday, 9 am to 6 pm"],
  ["Payments", "+880 9610 100 202", "Every day, 9 am to 9 pm"],
];
const tel = (n: string) => `tel:${n.replace(/\s/g, "")}`;

export default async function ContactPage() {
  const session = await getSession();
  return (
    <div className="wrap py-12 lg:py-16">
      <PageIntro title="Contact and support">Write to us, call, or visit the office. For anything urgent about your health, use the numbers in red.</PageIntro>
      <div className="mt-10 grid gap-8 lg:grid-cols-[1.35fr_1fr]">
        <ContactForm name={session?.user.name ?? ""} email={session?.user.email ?? ""} />
        <div className="space-y-8">
          <section className="rounded-xl border-2 border-destructive p-6">
            <h2 className="text-2xl font-semibold text-destructive">Emergency</h2>
            <ul className="mt-3 divide-y">
              <li className="flex items-baseline justify-between gap-4 py-3">
                <span>National emergency service</span>
                <a href="tel:999" className="font-heading text-3xl font-bold">
                  999
                </a>
              </li>
              <li className="flex items-baseline justify-between gap-4 py-3">
                <span>Government health line (Shastho Batayon)</span>
                <a href="tel:16263" className="font-heading text-3xl font-bold">
                  16263
                </a>
              </li>
            </ul>
            <p className="mt-2 text-sm text-muted-foreground">CareSync does not provide emergency care.</p>
          </section>
          <section>
            <h2 className="text-2xl font-semibold">Support hotlines</h2>
            <ul className="mt-3 divide-y border-y">
              {LINES.map(([name, number, hours]) => (
                <li key={name} className="py-3.5">
                  <span className="flex flex-wrap justify-between gap-x-4">
                    <span className="font-semibold">{name}</span>
                    <a href={tel(number)} className="font-semibold text-primary">
                      {number}
                    </a>
                  </span>
                  <span className="text-sm text-muted-foreground">{hours}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4">
              <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-primary underline underline-offset-4">
                {SUPPORT_EMAIL}
              </a>
            </p>
          </section>
        </div>
      </div>
      <section className="mt-14">
        <h2 className="text-2xl font-semibold">Visit the office</h2>
        <p className="mt-1 text-muted-foreground">Level 5, Road 11, Banani, Dhaka 1213</p>
        <iframe title="Map of the CareSync office in Banani, Dhaka" src="https://www.openstreetmap.org/export/embed.html?bbox=90.3960%2C23.7850%2C90.4160%2C23.7985&layer=mapnik&marker=23.7917%2C90.4061" className="mt-4 h-96 w-full rounded-xl border dark:[filter:invert(.9)_hue-rotate(180deg)_saturate(.6)]" loading="lazy" />
        <a href="https://www.openstreetmap.org/?mlat=23.7917&mlon=90.4061#map=17/23.7917/90.4061" target="_blank" rel="noreferrer" className="mt-3 inline-block py-1 font-semibold text-primary underline underline-offset-4">
          Open the full map
        </a>
      </section>
    </div>
  );
}
