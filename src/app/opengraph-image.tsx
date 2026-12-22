import { ImageResponse } from "next/og";
import { ecgPath } from "@/lib/ecg";

export const alt = "CareSync: every peak is a doctor who is free to see you";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture shown when someone shares a CareSync link. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#fff6f3", color: "#14163a", paddingTop: 70 }}>
        <div style={{ display: "flex", flexDirection: "column", padding: "0 80px" }}>
          <div style={{ display: "flex", fontSize: 40, fontWeight: 700, color: "#1f35d6" }}>CareSync</div>
          <div style={{ display: "flex", marginTop: 24, fontSize: 80, lineHeight: 1.05, letterSpacing: -3, fontWeight: 700, maxWidth: 1000 }}>Every peak is a doctor who is free to see you.</div>
        </div>
        <svg width="1200" height="240" viewBox="0 0 1200 240">
          <path d={ecgPath([0.7, 1, 0.85, 0.6, 0.9], 240, 180, 150)} fill="none" stroke="#1f35d6" strokeWidth="6" strokeLinejoin="round" />
        </svg>
      </div>
    ),
    size,
  );
}
