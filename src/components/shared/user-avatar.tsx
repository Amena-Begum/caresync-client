import { cn } from "@/lib/utils";

const initials = (name: string) =>
  name.replace(/^(dr|prof)\.?\s+/i, "").split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("");

export function UserAvatar({ name, image, className }: { name: string; image?: string | null; className?: string }) {
  return (
    <span className={cn("relative inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-[6px] bg-accent text-sm font-bold text-accent-foreground", className)}>
      {initials(name)}
      {image && (
        // People can paste any https photo link, so this stays a plain img.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" referrerPolicy="no-referrer" loading="lazy" className="absolute inset-0 size-full object-cover" />
      )}
    </span>
  );
}
