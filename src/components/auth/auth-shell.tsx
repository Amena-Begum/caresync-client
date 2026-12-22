import { ecgPath } from "@/lib/ecg";

/** Form on paper, promise on the monitor. */
export function AuthShell({ title, points, children }: { title: string; points: string[]; children: React.ReactNode }) {
  return (
    <div className="grid flex-1 lg:grid-cols-[1fr_1.1fr]">
      <aside className="monitor chart-paper relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-center">
        <div className="mx-auto w-full max-w-lg px-10 py-16">
          <p className="font-heading text-5xl leading-[1.02] font-bold tracking-[-0.04em] text-balance">{title}</p>
          <ul className="mt-8 space-y-3 text-lg text-monitor-dim">
            {points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
        <svg viewBox="0 0 900 130" className="w-full" aria-hidden>
          <path d={ecgPath([0.8, 0.95, 0.75, 0.9], 225, 100, 84)} pathLength={1} className="trace draw" style={{ vectorEffect: "none", "--draw-time": "2.6s" } as React.CSSProperties} />
        </svg>
      </aside>
      <div className="flex items-center px-4 py-12 sm:px-8 lg:py-16">
        <div className="mx-auto w-full max-w-lg">{children}</div>
      </div>
    </div>
  );
}
