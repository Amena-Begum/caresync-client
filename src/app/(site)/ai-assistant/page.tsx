import type { Metadata } from "next";
import { Assistant } from "@/components/ai/assistant";

export const metadata: Metadata = { title: "AI Health Assistant", description: "Describe your symptoms in Bangla or English and get pointed to the right department and doctors." };

export default function AssistantPage() {
  return (
    <div className="wrap grid gap-8 py-8 lg:grid-cols-[20rem_1fr] lg:gap-12 lg:py-12">
      <div>
        <h1 className="text-4xl font-bold lg:text-5xl">Which doctor do I need?</h1>
        <p className="mt-4 text-lg text-muted-foreground">The assistant listens, asks what matters and names the department to visit.</p>
        <div className="mt-6 hidden border-l-2 border-destructive pl-4 lg:block">
          <h2 className="text-lg font-semibold">Go to hospital now for</h2>
          <p className="mt-1 text-muted-foreground">chest pain with sweating, trouble breathing, a drooping face, a seizure, heavy bleeding, or thoughts of harming yourself. Call 999.</p>
        </div>
        <p className="mt-6 hidden text-sm text-muted-foreground lg:block">Your conversation stays in this tab. It is sent to our AI provider to write the answer and is not saved to your medical record.</p>
      </div>
      <Assistant />
    </div>
  );
}
