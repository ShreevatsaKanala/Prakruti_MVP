"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { GeoPlace, PincodeOffice, PrakrutiApiClient } from "@/lib/api";
import { KARNATAKA_DISTRICTS, getTalukOptionsForDistrict } from "@/lib/karnataka-locations";
import type { LocationFieldErrors } from "@/lib/location-validation";

const selectClassName =
  "mt-1 w-full rounded-xl border-2 border-transparent bg-[var(--prakruti-grey)] px-4 py-3 text-[var(--foreground)]";

function matchDistrict(value: string | null | undefined): string {
  if (!value) return "";
  const normalized = value.toLowerCase().replace("mysore", "mysuru").replace("bangalore", "bengaluru");
  const exact = KARNATAKA_DISTRICTS.find((district) => district.toLowerCase() === normalized);
  if (exact) return exact;
  return KARNATAKA_DISTRICTS.find((district) => normalized.includes(district.toLowerCase())) ?? "";
}

export function LocationFields({
  district,
  taluk,
  hobli,
  village,
  latitude,
  longitude,
  onDistrictChange,
  onTalukChange,
  onHobliChange,
  onVillageChange,
  onCoordinatesChange,
  onUseDeviceLocation,
  api,
  labels,
  errors,
  villageRequired = true,
  locationPermissionError,
}: {
  district: string;
  taluk: string;
  hobli: string;
  village: string;
  latitude: string;
  longitude: string;
  onDistrictChange: (value: string) => void;
  onTalukChange: (value: string) => void;
  onHobliChange: (value: string) => void;
  onVillageChange: (value: string) => void;
  onCoordinatesChange?: (latitude: string, longitude: string) => void;
  onUseDeviceLocation: () => void;
  api?: Pick<PrakrutiApiClient, "geocode" | "lookupPincode">;
  labels: {
    district: string;
    taluk: string;
    hobli: string;
    village: string;
    useLocation: string;
    talukPlaceholder: string;
    villagePlaceholder: string;
    hobliPlaceholder: string;
  };
  errors?: LocationFieldErrors;
  villageRequired?: boolean;
  locationPermissionError?: string | null;
}) {
  const talukOptions = getTalukOptionsForDistrict(district);
  const useTalukDropdown = talukOptions.length > 0;
  const [placeQuery, setPlaceQuery] = useState("");
  const [pincode, setPincode] = useState("");
  const [places, setPlaces] = useState<GeoPlace[]>([]);
  const [offices, setOffices] = useState<PincodeOffice[]>([]);
  const [lookupBusy, setLookupBusy] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [placeNote, setPlaceNote] = useState<string | null>(null);
  const [pinNote, setPinNote] = useState<string | null>(null);

  async function searchPlace() {
    if (!api || placeQuery.trim().length < 2) return;
    setLookupBusy(true);
    setLookupError(null);
    setPlaceNote(null);
    try {
      const result = await api.geocode(placeQuery.trim());
      setPlaces(result.places);
      if (result.places.length === 0) {
        setPlaceNote(`No places found for "${placeQuery.trim()}".`);
        return;
      }
      applyPlace(result.places[0]);
      setPlaceNote(
        `Filled ${result.places[0].name}${result.places[0].district ? `, ${result.places[0].district}` : ""}${
          result.places[0].taluk ? `, ${result.places[0].taluk}` : ""
        }. ${
          result.places.length > 1
            ? `${result.places.length - 1} more match${result.places.length > 2 ? "es" : ""} below — tap to switch.`
            : ""
        }`,
      );
    } catch {
      setLookupError("Place search is unavailable right now.");
    } finally {
      setLookupBusy(false);
    }
  }

  async function searchPin() {
    const digits = pincode.replace(/\D/g, "");
    if (!api || digits.length !== 6) return;
    setLookupBusy(true);
    setLookupError(null);
    setPinNote(null);
    try {
      const result = await api.lookupPincode(digits);
      setOffices(result.offices);
      const office = result.offices[0];
      if (office) {
        const matched = matchDistrict(office.district);
        if (matched) onDistrictChange(matched);
        if (office.taluk) onTalukChange(office.taluk);
        if (office.office) onVillageChange(office.office);
        setPinNote(
          `Filled district, taluk and village from PIN ${digits} (${office.office}).`,
        );
      } else {
        setPinNote(`No post office found for PIN ${digits}. Enter details manually.`);
      }
    } catch {
      setLookupError("PIN lookup is unavailable right now.");
    } finally {
      setLookupBusy(false);
    }
  }

  function applyPlace(place: GeoPlace) {
    const matched = matchDistrict(place.district) || matchDistrict(place.name);
    if (matched) onDistrictChange(matched);
    if (place.taluk) onTalukChange(place.taluk);
    onVillageChange(place.name);
    onCoordinatesChange?.(place.latitude.toFixed(6), place.longitude.toFixed(6));
  }

  return (
    <div className="space-y-4">
      {api ? (
        <div className="space-y-3 rounded-2xl bg-[var(--prakruti-green-light)]/50 p-3">
          <label className="block">
            <span className="text-sm font-medium">Search place</span>
            <div className="mt-1 flex gap-2">
              <Input
                value={placeQuery}
                onChange={(e) => setPlaceQuery(e.target.value)}
                placeholder="Mysore, Mandya, village name"
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    void searchPlace();
                  }
                }}
              />
              <Button type="button" variant="secondary" onClick={() => void searchPlace()} disabled={lookupBusy} className="min-w-[80px] shrink-0">
                {lookupBusy ? "Finding…" : "Find"}
              </Button>
            </div>
          </label>
          {places.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {places.map((place) => (
                <button
                  key={`${place.source}-${place.latitude}-${place.longitude}`}
                  type="button"
                  className="rounded-full bg-white px-3 py-1 text-xs font-medium"
                  onClick={() => applyPlace(place)}
                >
                  {place.name}
                </button>
              ))}
            </div>
          ) : null}
          {placeNote ? <p className="text-xs text-[var(--prakruti-grey-dark)]">{placeNote}</p> : null}
          <label className="block">
            <span className="text-sm font-medium">PIN code</span>
            <div className="mt-1 flex gap-2">
              <Input
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="570001"
              />
              <Button type="button" variant="secondary" onClick={() => void searchPin()} disabled={lookupBusy} className="min-w-[80px] shrink-0">
                {lookupBusy ? "Looking…" : "Lookup"}
              </Button>
            </div>
          </label>
          {offices.length > 0 ? (
            <p className="text-xs text-[var(--prakruti-grey-dark)]">
              {offices[0].district}, {offices[0].state} · {offices.length} post offices
            </p>
          ) : null}
          {pinNote ? <p className="text-xs text-[var(--prakruti-grey-dark)]">{pinNote}</p> : null}
          {lookupError ? <p className="text-sm text-red-600">{lookupError}</p> : null}
        </div>
      ) : null}

      <label className="block">
        <span className="text-sm font-medium">{labels.district}</span>
        <select
          className={selectClassName}
          value={district}
          onChange={(e) => onDistrictChange(e.target.value)}
        >
          <option value="">Select district</option>
          {KARNATAKA_DISTRICTS.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
        {errors?.district ? (
          <p className="mt-1 text-sm text-red-600">{errors.district}</p>
        ) : null}
      </label>

      <label className="block">
        <span className="text-sm font-medium">{labels.taluk}</span>
        {useTalukDropdown ? (
          <select
            className={selectClassName}
            value={taluk}
            onChange={(e) => onTalukChange(e.target.value)}
          >
            <option value="">Select taluk</option>
            {talukOptions.map((tk) => (
              <option key={tk} value={tk}>{tk}</option>
            ))}
          </select>
        ) : (
          <Input
            className="mt-1"
            value={taluk}
            onChange={(e) => onTalukChange(e.target.value)}
            placeholder={labels.talukPlaceholder}
          />
        )}
        {errors?.taluk ? (
          <p className="mt-1 text-sm text-red-600">{errors.taluk}</p>
        ) : null}
      </label>

      <label className="block">
        <span className="text-sm font-medium">{labels.hobli}</span>
        <Input
          className="mt-1"
          value={hobli}
          onChange={(e) => onHobliChange(e.target.value)}
          placeholder={labels.hobliPlaceholder}
        />
      </label>

      <label className="block">
        <span className="text-sm font-medium">{labels.village}</span>
        <Input
          className="mt-1"
          value={village}
          onChange={(e) => onVillageChange(e.target.value)}
          placeholder={labels.villagePlaceholder}
          required={villageRequired}
        />
        {errors?.village ? (
          <p className="mt-1 text-sm text-red-600">{errors.village}</p>
        ) : null}
      </label>

      <Button type="button" variant="secondary" onClick={onUseDeviceLocation}>
        {labels.useLocation}
      </Button>
      {locationPermissionError ? (
        <p className="text-sm text-red-600">{locationPermissionError}</p>
      ) : null}
      {latitude && longitude ? (
        <p className="text-xs text-[var(--prakruti-grey-mid)]">
          {latitude}, {longitude}
        </p>
      ) : null}
    </div>
  );
}
