"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="chart-paper flex flex-1 items-center">
      <div className="wrap py-24">
        <h1 className="text-[clamp(2.25rem,6vw,4rem)] font-bold">The connection skipped a beat</h1>
        <p className="mt-4 max-w-[48ch] text-lg text-muted-foreground">We could not load this page. It is usually temporary, so please try once more.</p>
        <Button size="lg" className="mt-8" onClick={reset}>
          Try again
        </Button>
      </div>
    </main>
  );
}
