import { NextResponse, type NextRequest } from "next/server";
import { getSession, roleOf } from "@/lib/session";

export const dynamic = "force-dynamic";

const MAX_BYTES = 4 * 1024 * 1024; // Vercel functions accept bodies up to ~4.5 MB
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];

function fail(message: string, status = 400) {
  return NextResponse.json({ message }, { status });
}

/**
 * Uploads one image to ImgBB and returns its URL. The ImgBB key never reaches the browser.
 * purpose=avatar is allowed during sign-up (no session yet); license papers and visit files need a signed-in doctor.
 */
export async function POST(request: NextRequest) {
  const key = process.env.IMGBB_API_KEY;
  if (!key) return fail("Image uploads are not configured on the server.", 500);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail("Please choose an image to upload.");
  }

  const purpose = String(form.get("purpose") ?? "avatar");
  if (purpose === "document") {
    const session = await getSession();
    if (!session) return fail("Unauthorized: please sign in first.", 401);
    if (roleOf(session.user) !== "operator") return fail("Forbidden: only doctors can upload documents.", 403);
  } else if (purpose !== "avatar") {
    return fail("Unknown upload type.");
  }

  const file = form.get("image");
  if (!(file instanceof File) || file.size === 0) return fail("Please choose an image to upload.");
  if (!ALLOWED.includes(file.type)) return fail("Only JPG, PNG, WEBP, GIF or AVIF images are allowed.");
  if (file.size > MAX_BYTES) return fail("Image is too large. Please use an image under 4 MB.");

  const body = new FormData();
  body.append("image", Buffer.from(await file.arrayBuffer()).toString("base64"));
  body.append("name", `caresync-${purpose}-${Date.now()}`);

  try {
    const res = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, { method: "POST", body });
    const json = (await res.json().catch(() => null)) as { success?: boolean; data?: { display_url?: string; url?: string } } | null;
    const url = json?.data?.display_url ?? json?.data?.url;
    if (!res.ok || !json?.success || !url) return fail("The image host rejected this upload. Please try another image.", 502);
    return NextResponse.json({ url });
  } catch {
    return fail("Could not reach the image host. Please try again.", 502);
  }
}
