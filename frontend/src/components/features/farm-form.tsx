"use client";

import { FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Farm, FarmCreateRequest, FarmUpdateRequest } from "@/lib/api";

const SOIL_TYPES = ["black", "red", "loam", "sandy", "clay", "alluvial"];
const WATER_SOURCES = ["borewell", "well", "canal", "tank", "river"];
const IRRIGATION_TYPES = ["drip", "sprinkler", "flood", "canal", "surface"];

export interface FarmFormValues {
  farm_name: string;
  district: string;
  taluk: string;
  village: string;
  latitude: string;
  longitude: string;
  area: string;
  unit: string;
  soil_type: string;
  water_source: string;
  irrigation: string;
}

export function farmToFormValues(farm: Farm): FarmFormValues {
  return {
    farm_name: farm.farm_name,
    district: farm.district ?? "",
    taluk: farm.taluk ?? "",
    village: farm.village ?? "",
    latitude: farm.latitude ?? "",
    longitude: farm.longitude ?? "",
    area: farm.area ?? "",
    unit: farm.unit ?? "acre",
    soil_type: farm.soil_type ?? "",
    water_source: farm.water_source ?? "",
    irrigation: farm.irrigation ?? "",
  };
}

export const emptyFarmFormValues: FarmFormValues = {
  farm_name: "",
  district: "",
  taluk: "",
  village: "",
  latitude: "",
  longitude: "",
  area: "",
  unit: "acre",
  soil_type: "black",
  water_source: "borewell",
  irrigation: "drip",
};

function toCreatePayload(values: FarmFormValues): FarmCreateRequest {
  return {
    farm_name: values.farm_name.trim(),
    district: values.district.trim(),
    taluk: values.taluk.trim(),
    village: values.village.trim(),
    latitude: values.latitude.trim() || null,
    longitude: values.longitude.trim() || null,
    area: values.area.trim(),
    unit: values.unit.trim(),
    soil_type: values.soil_type,
    water_source: values.water_source,
    irrigation: values.irrigation,
  };
}

function toUpdatePayload(values: FarmFormValues): FarmUpdateRequest {
  return toCreatePayload(values);
}

interface FarmFormProps {
  mode?: "create" | "edit";
  initialValues?: FarmFormValues;
  submitLabel: string;
  onSubmit: (payload: FarmCreateRequest | FarmUpdateRequest) => Promise<void>;
  onCancel?: () => void;
}

export function FarmForm({
  mode = "create",
  initialValues = emptyFarmFormValues,
  submitLabel,
  onSubmit,
  onCancel,
}: FarmFormProps) {
  const [values, setValues] = useState(initialValues);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateField<K extends keyof FarmFormValues>(key: K, value: FarmFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const payload = mode === "create" ? toCreatePayload(values) : toUpdatePayload(values);
      await onSubmit(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save farm.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={(event) => void handleSubmit(event)}>
      <Field label="Farm name">
        <Input value={values.farm_name} onChange={(event) => updateField("farm_name", event.target.value)} required />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="District">
          <Input value={values.district} onChange={(event) => updateField("district", event.target.value)} required />
        </Field>
        <Field label="Taluk">
          <Input value={values.taluk} onChange={(event) => updateField("taluk", event.target.value)} required />
        </Field>
      </div>
      <Field label="Village">
        <Input value={values.village} onChange={(event) => updateField("village", event.target.value)} required />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Latitude (optional)">
          <Input value={values.latitude} onChange={(event) => updateField("latitude", event.target.value)} />
        </Field>
        <Field label="Longitude (optional)">
          <Input value={values.longitude} onChange={(event) => updateField("longitude", event.target.value)} />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
        <Field label="Area">
          <Input value={values.area} onChange={(event) => updateField("area", event.target.value)} required />
        </Field>
        <Field label="Unit">
          <Input value={values.unit} onChange={(event) => updateField("unit", event.target.value)} required />
        </Field>
      </div>
      <Field label="Soil type">
        <Select value={values.soil_type} onChange={(value) => updateField("soil_type", value)} options={SOIL_TYPES} />
      </Field>
      <Field label="Water source">
        <Select
          value={values.water_source}
          onChange={(value) => updateField("water_source", value)}
          options={WATER_SOURCES}
        />
      </Field>
      <Field label="Irrigation">
        <Select
          value={values.irrigation}
          onChange={(value) => updateField("irrigation", value)}
          options={IRRIGATION_TYPES}
        />
      </Field>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <div className="flex flex-wrap gap-3 pt-2">
        <Button type="submit" disabled={loading}>
          {loading ? "Saving..." : submitLabel}
        </Button>
        {onCancel ? (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-[var(--foreground)]">{label}</span>
      {children}
    </label>
  );
}

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <select
      className="w-full rounded-xl border-2 border-transparent bg-[var(--prakruti-grey)] px-4 py-3 text-base outline-none transition focus:border-[var(--prakruti-green)] focus:bg-white"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}
