"use client";

import { Card } from "@/components/ui/card";

export default function ChatPage() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <Card elevated className="overflow-hidden p-0">
        <div className="bg-[var(--prakruti-green-light)] px-6 py-8">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--prakruti-green)]">AI Agronomist</p>
          <h1 className="mt-2 text-3xl font-bold text-[var(--foreground)]">Chat coming soon</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--prakruti-grey-dark)]">
            The conversational agronomist will explain recommendations, weather, and market context in a future phase.
            Backend chat endpoints exist, but full client integration is not part of this MVP slice.
          </p>
        </div>
      </Card>
      <Card className="p-6">
        <p className="text-sm text-[var(--prakruti-grey-dark)]">
          For now, review your latest recommendation details and farm profile to plan the season.
        </p>
      </Card>
    </div>
  );
}
