import type { Metadata } from "next";
import { PageIntro } from "@/components/shared/bits";
import { SUPPORT_EMAIL } from "@/lib/constants";

export const metadata: Metadata = { title: "Privacy", description: "What CareSync stores, who can see it and which services it uses." };

const SECTIONS = [
  ["What we store", "Your name, email, phone, city, bio and photo; your bookings with the symptoms and medical history you write; prescriptions, notes and files from your doctor; reviews; and payment records. Passwords are stored only as a hash."],
  ["Signing in with Google", "We receive your name, email address and profile photo to create your account. We do not read anything else in your Google account."],
  ["Who can see your health details", "Only you and the doctor you booked. Admins see bookings and payments, but not symptoms, diagnoses or prescriptions. Reviews are public and carry your name."],
  ["Services that process data for us", "MongoDB Atlas stores the database, Vercel hosts the site, SSLCommerz handles payments, ImgBB hosts uploaded images, Jitsi Meet runs video rooms and Google Gemini writes the assistant's answers. We never see your card or wallet details."],
  ["Uploaded images", "Photos and scans are kept on ImgBB behind long, unlisted links. Anyone who has a link can open the image, so share links with care."],
  ["AI Health Assistant", "Your messages are sent to Google Gemini to write an answer. We do not save the conversation. Please leave out names and phone numbers."],
  ["Cookies", "One cookie keeps you logged in. Your theme choice is saved in your browser. There are no advertising or tracking cookies."],
];

export default function PrivacyPage() {
  return (
    <div className="wrap py-12 lg:py-16">
      <PageIntro title="Privacy">What we store, who can see it and which services help us run CareSync.</PageIntro>
      <dl className="mt-12 border-t">
        {SECTIONS.map(([title, text]) => (
          <div key={title} className="grid gap-2 border-b py-6 lg:grid-cols-[20rem_1fr] lg:gap-10">
            <dt className="font-heading text-xl font-semibold">{title}</dt>
            <dd className="max-w-[68ch] text-lg text-muted-foreground">{text}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-8 text-lg">
        To see, correct or delete your data, write to{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-primary underline underline-offset-4">
          {SUPPORT_EMAIL}
        </a>
        .
      </p>
    </div>
  );
}
