"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { DealerTierCard } from "@/components/dealer/dealer-tier-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { clearDealerSession, clearSelectedRole } from "@/lib/entry-state";

export default function DealerSettingsPage() {
  const router = useRouter();

  function handleSignOut() {
    clearDealerSession();
    clearSelectedRole();
    router.replace("/");
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <Card className="p-6 space-y-4">
        <h1 className="text-2xl font-bold">Dealer settings</h1>
        <Badge tone="green">Verified Partner (demo)</Badge>
        <dl className="space-y-2 text-sm">
          <div><dt className="text-[var(--prakruti-grey-mid)]">Shop</dt><dd>Sri Venkateswara Agro</dd></div>
          <div><dt className="text-[var(--prakruti-grey-mid)]">Phone</dt><dd>+91 98765 43210</dd></div>
          <div><dt className="text-[var(--prakruti-grey-mid)]">Location</dt><dd>Mysuru district</dd></div>
          <div><dt className="text-[var(--prakruti-grey-mid)]">Years in business</dt><dd>12 (demo)</dd></div>
        </dl>
        <div className="flex flex-wrap gap-2">
          <Link href="/dealer/dashboard"><Button variant="secondary">Back to dashboard</Button></Link>
          <Button variant="ghost" onClick={handleSignOut}>Sign out</Button>
        </div>
      </Card>
      <DealerTierCard />
    </div>
  );
}
