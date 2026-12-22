"use client";

import { ArrowUp, Loader2, Phone, RotateCcw, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Rating, Waveform } from "@/components/shared/bits";
import { Button, buttonVariants } from "@/components/ui/button";
import { api, errorMessage } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { AI_DISCLAIMER } from "@/lib/constants";
import { money } from "@/lib/format";
import type { Department, Doctor } from "@/lib/types";
import { cn } from "@/lib/utils";

interface Message {
  role: "user" | "assistant";
  content: string;
  department?: Pick<Department, "name" | "slug"> | null;
  doctors?: Doctor[];
  urgency?: "routine" | "soon" | "emergency";
  suggestions?: string[];
}

const STARTERS = [
  "I get a throbbing headache on one side, with nausea",
  "My 4 year old has had a fever for two days",
  "আমার তিন দিন ধরে জ্বর আর শরীর ব্যথা",
  "My lower back hurts after sitting all day",
];
const STORE = "caresync-chat";

export function Assistant() {
  const { data: session } = useSession();
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);

  // The conversation stays in this browser tab only
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const old = JSON.parse(sessionStorage.getItem(STORE) ?? "[]");
        if (Array.isArray(old) && old.length) setMessages(old);
      } catch {}
    });
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (messages.length) sessionStorage.setItem(STORE, JSON.stringify(messages));
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  async function ask(history: Message[]) {
    setBusy(true);
    setError(null);
    try {
      // Only the recent turns are sent; the first one is always yours
      let recent = history.slice(-20);
      while (recent.length && recent[0].role !== "user") recent = recent.slice(1);
      const res = await api<{ data: Omit<Message, "role" | "content"> & { reply: string } }>("/api/ai/chat", {
        method: "POST",
        auth: Boolean(session),
        body: { messages: recent.map(({ role, content }) => ({ role, content })) },
      });
      const { reply, ...rest } = res.data;
      setMessages([...history, { role: "assistant", content: reply, ...rest }]);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
      input.current?.focus({ preventScroll: true });
    }
  }

  function send(text: string) {
    const content = text.trim().slice(0, 2000);
    if (!content || busy) return;
    const next: Message[] = [...messages, { role: "user", content }];
    setMessages(next);
    setDraft("");
    ask(next);
  }

  const last = messages[messages.length - 1];
  return (
    <section className="flex h-[min(46rem,calc(100dvh-8rem))] min-h-[32rem] flex-col overflow-hidden rounded-xl border bg-card" aria-label="AI Health Assistant chat">
      <div ref={log} className="chart-paper flex-1 space-y-6 overflow-y-auto overscroll-contain p-4 sm:p-6" role="log" aria-live="polite">
        {messages.length === 0 && (
          <div className="flex min-h-full flex-col justify-end">
            <p className="max-w-[24ch] font-heading text-3xl leading-tight font-semibold tracking-tight">Tell me what you feel, in your own words.</p>
            <p className="mt-2 max-w-[52ch] text-muted-foreground">Bangla or English. I will suggest the right department and show doctors with open times.</p>
            <ul className="mt-6 grid gap-2 sm:grid-cols-2">
              {STARTERS.map((s) => (
                <li key={s}>
                  <button type="button" onClick={() => send(s)} className="h-full w-full rounded-[6px] border bg-card px-4 py-3 text-left hover:border-primary hover:text-primary">
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        {messages.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="flex justify-end">
              <p className="max-w-[85%] rounded-xl rounded-br-none bg-primary px-4 py-3 whitespace-pre-wrap text-primary-foreground sm:max-w-[70%]">{m.content}</p>
            </div>
          ) : (
            <div key={i} className="max-w-[95%] sm:max-w-[85%]">
              {m.urgency === "emergency" && (
                <div className="mb-3 flex flex-wrap items-center gap-3 rounded-xl border-2 border-destructive bg-card p-4">
                  <TriangleAlert className="size-6 shrink-0 text-destructive" />
                  <p className="flex-1 font-semibold">This may be an emergency. Do not wait for an online visit.</p>
                  <a href="tel:999" className={cn(buttonVariants(), "bg-destructive text-white hover:bg-destructive/90 dark:text-black")}>
                    <Phone /> Call 999
                  </a>
                </div>
              )}
              <div className="rounded-xl rounded-bl-none border bg-card px-4 py-3">
                <p className="whitespace-pre-wrap">{m.content}</p>
              </div>
              {m.department && (
                <div className="mt-3 rounded-xl border bg-card p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p>
                      Recommended department: <strong>{m.department.name}</strong>
                    </p>
                    <Link href={`/specialists?department=${m.department.slug}`} className="py-1 font-semibold text-primary underline underline-offset-4">
                      See all
                    </Link>
                  </div>
                  <Waveform slug={m.department.slug} className="mt-2 h-9" />
                  <ul className="mt-2 divide-y">
                    {m.doctors?.map((d) => (
                      <li key={d._id} className="flex items-center gap-3 py-3 last:pb-0">
                        <UserAvatar name={d.name} image={d.image} className="size-12" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold">{d.name}</p>
                          <p className="flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
                            <Rating value={d.rating} /> {d.city}, {money(d.fee)}
                          </p>
                        </div>
                        <Link href={`/specialists/${d._id}`} className={buttonVariants({ variant: "outline", size: "sm" })} aria-label={`Book ${d.name}`}>
                          Book
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ),
        )}
        {busy && (
          <div role="status" className="max-w-52 rounded-xl rounded-bl-none border bg-card px-4 py-3">
            <Waveform slug="cardiology" className="h-8 animate-pulse" />
            <span className="sr-only">The assistant is thinking</span>
          </div>
        )}
        {error && (
          <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-destructive/50 bg-card p-4">
            <p className="flex-1">{error}</p>
            <Button type="button" variant="outline" size="sm" onClick={() => ask(messages)}>
              Try again
            </Button>
          </div>
        )}
      </div>
      <div className="border-t p-3 sm:p-4">
        {!busy && last?.role === "assistant" && Boolean(last.suggestions?.length) && (
          <div className="mb-3 flex flex-wrap gap-2">
            {last.suggestions!.map((s) => (
              <button key={s} type="button" onClick={() => send(s)} className="min-h-9 rounded-[6px] border px-3 py-1.5 text-left text-sm hover:border-primary hover:text-primary">
                {s}
              </button>
            ))}
          </div>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(draft);
          }}
          className="flex items-end gap-2"
        >
          <textarea
            ref={input}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send(draft);
              }
            }}
            rows={1}
            maxLength={2000}
            aria-label="Describe your symptoms"
            placeholder="Describe your symptoms"
            className="field max-h-32 [field-sizing:content] resize-none"
          />
          {messages.length > 0 && (
            <Button
              type="button"
              variant="outline"
              aria-label="Start a new conversation"
              title="Start a new conversation"
              className="px-3.5"
              disabled={busy}
              onClick={() => {
                sessionStorage.removeItem(STORE);
                setMessages([]);
                setError(null);
              }}
            >
              <RotateCcw />
            </Button>
          )}
          <Button type="submit" aria-label="Send" className="px-3.5" disabled={busy || !draft.trim()}>
            {busy ? <Loader2 className="animate-spin" /> : <ArrowUp />}
          </Button>
        </form>
        <p className="mt-2.5 text-sm text-muted-foreground">{AI_DISCLAIMER}</p>
      </div>
    </section>
  );
}
