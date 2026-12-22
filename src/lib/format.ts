const LOCALE = "en-GB";

export const money = (n: number) => `৳${Math.round(n).toLocaleString("en-US")}`;

/** "2026-12-24" → "Thu, 24 Dec". Parsed as UTC so it never shifts a day. */
export function dayLabel(date: string, long = false) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString(LOCALE, { weekday: long ? "long" : "short", day: "numeric", month: long ? "long" : "short", ...(long && { year: "numeric" }), timeZone: "UTC" });
}

/** "17:30" → "5:30 pm" */
export function timeLabel(time: string) {
  const [h, m] = time.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

export const stamp = (iso: string | null | undefined, withTime = true) =>
  iso ? new Date(iso).toLocaleString(LOCALE, { day: "numeric", month: "short", year: "numeric", ...(withTime && { hour: "numeric", minute: "2-digit", hour12: true }), timeZone: "Asia/Dhaka" }) : "";

export const monthLabel = (month: string) => new Date(`${month}-01T00:00:00Z`).toLocaleDateString(LOCALE, { month: "short", year: "2-digit", timeZone: "UTC" });

export const todayInDhaka = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());

export const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
