"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import "maplibre-gl/dist/maplibre-gl.css";
import type { StyleSpecification } from "maplibre-gl";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/components/auth/auth-provider";
import { getStoredAccessToken } from "@/lib/auth-storage";

type Zone = {
  id: string;
  name: string;
  crop: string;
  health: number;
  top: string;
  left: string;
};

const DEFAULT_CENTER: [number, number] = [76.6529, 12.3041];
const DEFAULT_ZOOM = 13;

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
  const [mapError, setMapError] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const primary = crop || "ragi";
  const zones: Zone[] = [
    { id: "z1", name: "Block A", crop: primary, health: 87, top: "28%", left: "32%" },
    { id: "z2", name: "Block B", crop: primary === "tomato" ? "onion" : "tomato", health: 74, top: "52%", left: "58%" },
    { id: "z3", name: "Block C", crop: "maize", health: 91, top: "64%", left: "24%" },
  ];

  useEffect(() => {
    if (!mapContainerRef.current) return;
    let map: import("maplibre-gl").Map | null = null;
    let marker: import("maplibre-gl").Marker | null = null;
    let cancelled = false;

    const lat = latitude ? Number(latitude) : NaN;
    const lon = longitude ? Number(longitude) : NaN;
    const center: [number, number] = Number.isFinite(lat) && Number.isFinite(lon) ? [lon, lat] : DEFAULT_CENTER;

    void import("maplibre-gl").then((maplibregl) => {
      if (cancelled || !mapContainerRef.current) return;
      try {
        const token = getStoredAccessToken();
        const style: StyleSpecification = {
          version: 8,
          sources: {
            satellite: {
              type: "raster",
              tiles: [api.getMapTileTemplate()],
              tileSize: 256,
              attribution: "MapTiler",
              maxzoom: 20,
            },
          },
          layers: [{ id: "satellite", type: "raster", source: "satellite" }],
        };
        map = new maplibregl.Map({
          container: mapContainerRef.current,
          style,
          center,
          zoom: Number.isFinite(lat) && Number.isFinite(lon) ? DEFAULT_ZOOM : 12,
          transformRequest: (url: string) =>
            token ? { url, headers: { Authorization: `Bearer ${token}` } } : { url },
        });
        map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
        if (Number.isFinite(lat) && Number.isFinite(lon)) {
          marker = new maplibregl.Marker({ color: "#1a7f37" }).setLngLat([lon, lat]).addTo(map);
        }
      } catch {
        setMapError(true);
      }
    });

    return () => {
      cancelled = true;
      marker?.remove();
      map?.remove();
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
      <div className="relative mx-4 mb-4 h-56 overflow-hidden rounded-2xl field-aerial bg-cover bg-center">
        {mapError ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-6 text-center">
            <p className="text-sm font-semibold text-[var(--foreground)]">Satellite map is loading…</p>
            <p className="text-xs text-[var(--prakruti-grey-mid)]">
              Drag to explore the field. Refresh if the map stays blank.
            </p>
          </div>
        ) : (
          <div ref={mapContainerRef} className="absolute inset-0" />
        )}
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