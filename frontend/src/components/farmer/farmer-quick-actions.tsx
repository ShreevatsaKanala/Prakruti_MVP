"use client";

import Link from "next/link";

import { IconMark } from "@/components/design-system/icon-mark";
import { IconEye, IconMessage } from "@/components/icons/prakruti-icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";

export function FarmerQuickActions() {
  const t = useFarmerT();

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Card className="p-4">
        <div className="flex items-center gap-2">
          <IconMark tone="purple" size="sm"><IconMessage size={16} /></IconMark>
          <p className="font-semibold">{t("chat")}</p>
        </div>
        <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">{t("ankurSubtitle")}</p>
        <Link href="/chat" className="mt-3 inline-block">
          <Button size="sm">{t("chat")}</Button>
        </Link>
      </Card>
      <Card className="p-4">
        <div className="flex items-center gap-2">
          <IconMark tone="green" size="sm"><IconEye size={16} /></IconMark>
          <p className="font-semibold">{t("observe")}</p>
        </div>
        <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">{t("photoOrDescribe")}</p>
        <Link href="/observe" className="mt-3 inline-block">
          <Button size="sm" variant="secondary">{t("analyze")}</Button>
        </Link>
      </Card>
    </div>
  );
}
