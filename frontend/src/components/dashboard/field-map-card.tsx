"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import "maplibre-gl/dist/maplibre-gl.css";

import { Card } from "@/components/ui/card";

const DEFAULT_CENTER: [number, number] = [76.6529, 12.3041];

const ESRI_TILES = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
const ESRI_ATTR = "Imagery © Esri, Maxar, Earthstar Geographics";

function zoomForArea(area: number | null, unit: string | null): number {
  if (area == null) return 15;
  let acres = area;
  if (unit === "hectare" || unit === "ha") acres = area * 2.471;
  if (acres <= 0.5) return 18;
  if (acres <= 1) return 17;
  if (acres <= 3) return 16;
  if (acres <= 8) return 15;
  if (acres <= 20) return 14;
  if (acres <= 50) return 13;
  return 12;
}

export function FieldMapCard({
  farmName,
  latitude,
  longitude,
  area,
  unit,
  farmId,
  allFarms,
}: {
  farmName?: string;
  latitude?: string | null;
  longitude?: string | null;
  area?: string | null;
  unit?: string | null;
  farmId?: string;
  allFarms?: Array<{ id: string; farm_name: string; latitude: string | null; longitude: string | null; area: string | null; unit: string | null }>;
}) {
  const [mapError, setMapError] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<import("maplibre-gl").Marker[]>([]);

  const lat = latitude ? Number(latitude) : NaN;
  const lon = longitude ? Number(longitude) : NaN;
  const hasCoords = Number.isFinite(lat) && Number.isFinite(lon);

  useEffect(() => {
    if (!mapContainerRef.current) return;
    let map: import("maplibre-gl").Map | null = null;
    let marker: import("maplibre-gl").Marker | null = null;
    let cancelled = false;

    const center: [number, number] = hasCoords ? [lon, lat] : DEFAULT_CENTER;
    const zoom = hasCoords ? zoomForArea(area ? Number(area) : null, unit ?? null) : 13;

    void import("maplibre-gl").then((maplibregl) => {
      if (cancelled || !mapContainerRef.current) return;
      try {
        map = new maplibregl.Map({
          container: mapContainerRef.current,
          style: {
            version: 8,
            sources: {
              satellite: {
                type: "raster",
                tiles: [ESRI_TILES],
                tileSize: 256,
                attribution: ESRI_ATTR,
                maxzoom: 19,
              },
            },
            layers: [{ id: "satellite", type: "raster", source: "satellite" }],
          },
          center,
          zoom,
        });
        map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");

        if (hasCoords) {
          marker = new maplibregl.Marker({ color: "#1a7f37" }).setLngLat([lon, lat]).addTo(map);

          const popup = new maplibregl.Popup({ offset: 24, closeButton: false })
            .setLngLat([lon, lat])
            .setHTML(`<div style="font-family:inherit;font-size:12px"><strong>${(farmName ?? "Farm").replace(/</g, "")}</strong></div>`)
            .addTo(map);

          map.on("load", () => {
            marker?.setPopup(popup);
          });
        }

        const farmsToShow = allFarms?.filter((f) => {
          const fLat = f.latitude ? Number(f.latitude) : NaN;
          const fLon = f.longitude ? Number(f.longitude) : NaN;
          return Number.isFinite(fLat) && Number.isFinite(fLon);
        }) ?? [];

        if (farmsToShow.length > 1) {
          farmsToShow.forEach((f) => {
            const fLat = Number(f.latitude);
            const fLon = Number(f.longitude);
            const isCurrent = f.id === farmId;
            const el = document.createElement("div");
            el.style.cssText = `background:${isCurrent ? "#1a7f37" : "#fff"};border:2px solid ${isCurrent ? "#1a7f37" : "#aaa"};border-radius:50%;width:${isCurrent ? 14 : 10}px;height:${isCurrent ? 14 : 10}px;box-shadow:0 2px 6px rgba(0,0,0,0.3);cursor:pointer;`;
            const m = new maplibregl.Marker({ element: el }).setLngLat([fLon, fLat]).addTo(map!);
            const farmPopup = new maplibregl.Popup({ offset: 16, closeButton: false })
              .setHTML(`<div style="font-family:inherit;font-size:11px;padding:4px"><strong>${f.farm_name.replace(/</g, "")}</strong><br/>${f.area ? `${f.area} ${f.unit ?? ""}` : ""}</div>`);
            m.setPopup(farmPopup);
            markersRef.current.push(m);
          });
        }

        let failed = false;
        map.on("error", (event) => {
          const status = (event as { status?: number }).status;
          if (status === 401 || status === 403 || status === 404) {
            if (!failed) {
              failed = true;
              setMapError(true);
            }
          }
        });
      } catch {
        setMapError(true);
      }
    });

    return () => {
      cancelled = true;
      marker?.remove();
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map?.remove();
    };
  }, [latitude, longitude, area, unit, farmId, farmName, allFarms, hasCoords, lat, lon]);

  return (
    <Card elevated className="overflow-hidden p-0">
      <div className="flex items-center justify-between px-4 py-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--prakruti-green)]">Your field</p>
          <h2 className="text-lg font-bold">{farmName ?? "Farm blocks"}</h2>
        </div>
        <Link href={farmId ? `/farms/${farmId}` : "/farms"} className="text-sm font-semibold text-[var(--prakruti-green)]">
          Digital Farm →
        </Link>
      </div>
      <div className="relative mx-4 mb-4 h-64 overflow-hidden rounded-2xl">
        {mapError ? (
          <div className="h-full w-full field-aerial bg-cover bg-center" />
        ) : (
          <div ref={mapContainerRef} className="h-full w-full" />
        )}
      </div>
    </Card>
  );
}
