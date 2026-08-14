"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { KARNATAKA_DISTRICTS, getTalukOptionsForDistrict } from "@/lib/karnataka-locations";
import type { LocationFieldErrors } from "@/lib/location-validation";

const selectClassName =
  "mt-1 w-full rounded-xl border-2 border-transparent bg-[var(--prakruti-grey)] px-4 py-3 text-[var(--foreground)]";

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
  onUseDeviceLocation,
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
  onUseDeviceLocation: () => void;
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

  return (
    <div className="space-y-4">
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
