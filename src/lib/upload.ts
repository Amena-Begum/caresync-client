"use client";

const MAX = 4 * 1024 * 1024;

/** Sends one image to our /api/upload route (which forwards it to ImgBB) and returns its URL. */
export async function uploadImage(file: File, purpose: "avatar" | "document"): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file.");
  if (file.size > MAX) throw new Error("Image is too large. Please use an image under 4 MB.");
  const body = new FormData();
  body.append("image", file);
  body.append("purpose", purpose);
  let res: Response;
  try {
    res = await fetch("/api/upload", { method: "POST", body });
  } catch {
    throw new Error("Upload failed. Check your connection and try again.");
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.url) throw new Error(json.message ?? "Image upload failed. Please try another image.");
  return json.url as string;
}
