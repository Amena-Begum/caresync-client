import Link from "next/link";
import { LogoMark } from "@/components/brand/logo";
import { SocialLinks } from "@/components/brand/social-icons";
import { HOTLINE, SUPPORT_EMAIL } from "@/lib/constants";

const COLUMNS = [
  {
    title: "Patients",
    links: [
      { href: "/specialists", label: "Find Specialists" },
      { href: "/clinics", label: "Clinics & Departments" },
      { href: "/ai-assistant", label: "AI Health Assistant" },
      { href: "/how-it-works", label: "How It Works" },
    ],
  },
  {
    title: "CareSync",
    links: [
      { href: "/about", label: "About Us" },
      { href: "/contact", label: "Contact & Support" },
      { href: "/register?role=doctor", label: "Join as a Doctor" },
      { href: "/privacy", label: "Privacy" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="monitor chart-paper no-print mt-auto">
      <div className="wrap grid gap-12 py-16 md:grid-cols-[1.6fr_1fr_1fr_1.2fr]">
        <div className="max-w-sm">
          <p className="flex items-center gap-2.5">
            <LogoMark />
            <span className="font-heading text-2xl font-bold tracking-[-0.04em]">CareSync</span>
          </p>
          <p className="mt-5 text-sm leading-relaxed text-monitor-dim">
            CareSync helps you find and book a doctor. It does not replace emergency care, and AI guidance is never a diagnosis. In an emergency call <a href="tel:999" className="font-semibold text-monitor-ink underline underline-offset-2">999</a> or go to the nearest hospital.
          </p>
        </div>
        {COLUMNS.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="text-base font-semibold tracking-normal">{c.title}</h2>
            <ul className="mt-3">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="inline-block py-1.5 text-[0.95rem] text-monitor-dim transition-colors hover:text-phosphor">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div>
          <h2 className="text-base font-semibold tracking-normal">Talk to us</h2>
          <p className="mt-3 text-[0.95rem] text-monitor-dim">
            <a href={`tel:${HOTLINE.replace(/\s/g, "")}`} className="block py-1.5 hover:text-phosphor">{HOTLINE}</a>
            <a href={`mailto:${SUPPORT_EMAIL}`} className="block py-1.5 hover:text-phosphor">{SUPPORT_EMAIL}</a>
          </p>
          <div className="mt-4">
            <SocialLinks />
          </div>
        </div>
      </div>
      <div className="border-t">
        <p className="wrap py-5 text-sm text-monitor-dim">© {new Date().getFullYear()} CareSync. All rights reserved.</p>
      </div>
    </footer>
  );
}
