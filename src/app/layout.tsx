import type { Metadata, Viewport } from "next";
import { Funnel_Display, Funnel_Sans, Martian_Mono } from "next/font/google";
import { FlashToast } from "@/components/layout/flash-toast";
import { Providers } from "@/components/providers";
import "./globals.css";

const display = Funnel_Display({ variable: "--font-display", subsets: ["latin"], weight: ["500", "600", "700", "800"], display: "swap" });
const body = Funnel_Sans({ variable: "--font-body", subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap" });
// Only for readings: times, fees and reference numbers
const readout = Martian_Mono({ variable: "--font-readout", subsets: ["latin"], weight: ["400", "600"], display: "swap" });

const description = "Find a verified specialist in Bangladesh, pick an open time, pay securely and meet online or in person. Not sure which doctor you need? Ask the CareSync AI Health Assistant.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "CareSync: specialist appointments and telehealth", template: "%s | CareSync" },
  description,
  openGraph: { title: "CareSync: specialist appointments and telehealth", description, type: "website", siteName: "CareSync" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fff6f3" },
    { media: "(prefers-color-scheme: dark)", color: "#050d0b" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className={`${display.variable} ${body.variable} ${readout.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <Providers>
          {children}
          <FlashToast />
        </Providers>
      </body>
    </html>
  );
}
