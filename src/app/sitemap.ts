import type { MetadataRoute } from "next";
import { serverApiSafe } from "@/lib/server-api";
import type { Doctor } from "@/lib/types";

const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { data } = await serverApiSafe<{ data: Doctor[] }>("/api/doctors?limit=24", { data: [] }, 3600);
  const pages = ["", "/specialists", "/clinics", "/how-it-works", "/ai-assistant", "/about", "/contact", "/privacy"];
  return [...pages, ...data.map((d) => `/specialists/${d._id}`)].map((path) => ({ url: site + path }));
}
