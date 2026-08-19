"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/components/auth/auth-provider";

type Zone = {
  id: string;
  name: string;
  crop: string;
  health: number;
  top: string;
  left: string;
};

export function FieldMapCard({
  farmName,
  crop,
  latitude,
  longitude,
}: {
  farmName?: string;
  crop?: string | null;
  latitude?: string | null;
  longitude?: string | null;
}) {
  const { api } = useAuth();
  const [tileUrl, setTileUrl] = useState<string | null>(null);
  const primary = crop || "ragi";
  const zones: Zone[] = [
    { id: "z1", name: "Block A", crop: primary, health: 87, top: "28%", left: "32%" },
    { id: "z2", name: "Block B", crop: primary === "tomato" ? "onion" : "tomato", health: 74, top: "52%", left: "58%" },
    { id: "z3", name: "Block C", crop: "maize", health: 91, top: "64%", left: "24%" },
  ];

  useEffect(() => {
    const lat = latitude ? Number(latitude) : NaN;
    const lon = longitude ? Number(longitude) : NaN;
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
    let objectUrl: string | null = null;
    let cancelled = false;
    void api
      .getMapStatic(lat, lon)
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setTileUrl(objectUrl);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [api, latitude, longitude]);

  return (
    <Card elevated className="overflow-hidden p-0">
      <div className="flex items-center justify-between px-4 py-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--prakruti-green)]">Your field</p>
          <h2 className="text-lg font-bold">{farmName ?? "Farm blocks"}</h2>
        </div>
        <Link href="/farms" className="text-sm font-semibold text-[var(--prakruti-green)]">
          Manage →
        </Link>
      </div>
      <div
        className="relative mx-4 mb-4 h-56 overflow-hidden rounded-2xl field-aerial bg-cover bg-center"
        style={tileUrl ? { backgroundImage: `url(${tileUrl})` } : undefined}
      >
        {zones.map((z) => (
          <div
            key={z.id}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ top: z.top, left: z.left }}
          >
            <div className="rounded-2xl border border-white/50 bg-white/80 px-2.5 py-1.5 shadow-md backdrop-blur-md">
              <p className="text-[10px] font-bold uppercase tracking-wide">{z.name}</p>
              <p className="text-xs capitalize text-[var(--prakruti-grey-dark)]">{z.crop}</p>
              <Badge tone={z.health >= 85 ? "green" : "orange"} size="sm">
                {z.health}% health
              </Badge>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
