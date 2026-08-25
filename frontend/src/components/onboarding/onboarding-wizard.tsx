"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { ApiError, type OnboardingStatus } from "@/lib/api";
import { onboardingT } from "@/lib/i18n/onboarding";
import { getStoredLocale, storeLocale, type Locale } from "@/lib/i18n/locale";
import { COMMON_CROPS } from "@/lib/karnataka-locations";
import { LocationFields } from "@/components/onboarding/location-fields";
import { hasLocationFieldErrors, validateLocationFields, type LocationFieldErrors } from "@/lib/location-validation";

const SOIL_TYPES = ["black", "red", "loam", "sandy", "clay", "alluvial"];
const WATER_SOURCES = ["borewell", "well", "canal", "tank", "river"];
const IRRIGATION_TYPES = ["drip", "sprinkler", "flood", "canal", "surface"];
const AREA_UNITS = ["acre", "hectare", "gunta"];

const STEP_ORDER = [
  "language",
  "profile",
  "location",
  "land",
  "soil",
  "irrigation",
  "history",
  "season",
  "complete",
] as const;

type StepId = (typeof STEP_ORDER)[number];

function stepIndex(step: StepId): number {
  return STEP_ORDER.indexOf(step);
}

function ChoiceButton({
  selected,
  label,
  onClick,
}: {
  selected: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl border-2 px-4 py-3 text-left text-sm font-semibold transition ${
        selected
          ? "border-[var(--prakruti-green)] bg-[var(--prakruti-green-light)] text-[var(--prakruti-green)]"
          : "border-transparent bg-[var(--prakruti-grey)] text-[var(--foreground)] hover:border-[var(--prakruti-green)]"
      }`}
    >
      {label}
    </button>
  );
}

export function OnboardingWizard() {
  const router = useRouter();
  const { api, refreshUser } = useAuth();
  const [locale, setLocale] = useState<Locale>(() => getStoredLocale());
  const [step, setStep] = useState<StepId>("language");
  const [, setStatus] = useState<OnboardingStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [locationErrors, setLocationErrors] = useState<LocationFieldErrors>({});
  const [locationPermissionError, setLocationPermissionError] = useState<string | null>(null);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("");
  const [taluk, setTaluk] = useState("");
  const [hobli, setHobli] = useState("");
  const [village, setVillage] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [farmName, setFarmName] = useState("");
  const [area, setArea] = useState("");
  const [unit, setUnit] = useState("acre");
  const [ownershipType, setOwnershipType] = useState<"own" | "lease">("own");
  const [plotCount, setPlotCount] = useState(1);
  const [plotSoils, setPlotSoils] = useState<Record<number, string>>({});
  const [plotIrrigation, setPlotIrrigation] = useState<Record<number, string>>({});
  const [plotWater, setPlotWater] = useState<Record<number, string>>({});
  const [previousCrop, setPreviousCrop] = useState("");
  const [seasonBeforeCrop, setSeasonBeforeCrop] = useState("");
  const [hasSown, setHasSown] = useState<boolean | null>(null);
  const [currentCrop, setCurrentCrop] = useState("");
  const [cropAgeBand, setCropAgeBand] = useState("");
  const [cropCondition, setCropCondition] = useState("");

  const t = useMemo(() => onboardingT(locale), [locale]);

  const handleDistrictChange = (value: string) => {
    setDistrict(value);
    setTaluk("");
    setLocationErrors((prev) => {
      const next = { ...prev };
      delete next.district;
      delete next.taluk;
      return next;
    });
  };

  const hydrateFromStatus = useCallback((data: OnboardingStatus) => {
    setStatus(data);
    if (data.preferred_language === "kn" || data.preferred_language === "en") {
      setLocale(data.preferred_language);
      storeLocale(data.preferred_language);
    }
    if (data.full_name) setFullName(data.full_name);
    if (data.phone) setPhone(data.phone);
    if (data.district) setDistrict(data.district);
    if (data.taluk) setTaluk(data.taluk);
    if (data.hobli) setHobli(data.hobli);
    if (data.village) setVillage(data.village);
    if (data.latitude) setLatitude(String(data.latitude));
    if (data.longitude) setLongitude(String(data.longitude));
    if (data.previous_season_crop) setPreviousCrop(data.previous_season_crop);
    if (data.season_before_crop) setSeasonBeforeCrop(data.season_before_crop);
    if (data.has_sown_this_season !== null) setHasSown(data.has_sown_this_season);
    if (data.farm) {
      setFarmName(data.farm.farm_name);
      if (data.farm.area) setArea(String(data.farm.area));
      if (data.farm.unit) setUnit(data.farm.unit);
      if (data.farm.ownership_type === "own" || data.farm.ownership_type === "lease") {
        setOwnershipType(data.farm.ownership_type);
      }
      if (data.farm.plot_count) setPlotCount(data.farm.plot_count);
      const soils: Record<number, string> = {};
      const irr: Record<number, string> = {};
      const water: Record<number, string> = {};
      for (const plot of data.farm.plots) {
        if (plot.soil_type) soils[plot.plot_number] = plot.soil_type;
        if (plot.irrigation) irr[plot.plot_number] = plot.irrigation;
        if (plot.water_source) water[plot.plot_number] = plot.water_source;
      }
      setPlotSoils(soils);
      setPlotIrrigation(irr);
      setPlotWater(water);
    }
    if (data.season_crop) {
      setCurrentCrop(data.season_crop.crop);
      if (data.season_crop.crop_age_band) setCropAgeBand(data.season_crop.crop_age_band);
      if (data.season_crop.crop_condition) setCropCondition(data.season_crop.crop_condition);
    }
    if (data.onboarding_completed) {
      setStep("complete");
    } else if (data.current_step) {
      const mapped = data.current_step === "complete" ? "complete" : data.current_step;
      if (STEP_ORDER.includes(mapped as StepId)) {
        setStep(mapped as StepId);
      }
    }
  }, []);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.getOnboardingStatus();
        if (data.onboarding_completed) {
          router.replace("/dashboard");
          return;
        }
        hydrateFromStatus(data);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : onboardingT(getStoredLocale()).errorGeneric);
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [api, hydrateFromStatus, router]);

  const progress = ((stepIndex(step) + 1) / STEP_ORDER.length) * 100;

  async function goNext() {
    setError(null);
    setSaving(true);
    try {
      if (step === "language") {
        storeLocale(locale);
        setStep("profile");
        return;
      }
      if (step === "profile") {
        const digits = phone.replace(/\D/g, "");
        if (digits.length >= 7) {
          try {
            await api.updateCurrentUser({ phone: phone.trim() });
          } catch (err) {
            setError(err instanceof Error ? err.message : "Could not update phone number.");
            setSaving(false);
            return;
          }
        }
        const data = await api.updateOnboardingProfile({
          full_name: fullName.trim(),
          preferred_language: locale,
        });
        hydrateFromStatus(data);
        setStep("location");
        return;
      }
      if (step === "location") {
        const locErrors = validateLocationFields({
          district,
          taluk,
          hobli,
          village,
        });
        if (hasLocationFieldErrors(locErrors)) {
          setLocationErrors(locErrors);
          return;
        }
        setLocationErrors({});
        setLocationPermissionError(null);

        const trimmedTaluk = taluk.trim();
        const trimmedVillage = village.trim();
        const data = await api.updateOnboardingLocation({
          district: district.trim(),
          taluk: trimmedTaluk,
          hobli: hobli.trim() || null,
          village: trimmedVillage,
          latitude: latitude.trim() || null,
          longitude: longitude.trim() || null,
        });
        hydrateFromStatus(data);
        setStep("land");
        return;
      }
      if (step === "land") {
        const data = await api.updateOnboardingFarm({
          farm_name: farmName.trim(),
          area: area.trim(),
          unit,
          ownership_type: ownershipType,
          plot_count: plotCount,
        });
        hydrateFromStatus(data);
        setStep("soil");
        return;
      }
      if (step === "soil") {
        const plots = Array.from({ length: plotCount }, (_, index) => ({
          plot_number: index + 1,
          soil_type: plotSoils[index + 1] ?? "black",
        }));
        const data = await api.updateOnboardingSoil({ plots });
        hydrateFromStatus(data);
        setStep("irrigation");
        return;
      }
      if (step === "irrigation") {
        const plots = Array.from({ length: plotCount }, (_, index) => ({
          plot_number: index + 1,
          irrigation: plotIrrigation[index + 1] ?? "drip",
          water_source: plotWater[index + 1] ?? "borewell",
        }));
        const data = await api.updateOnboardingIrrigation({ plots });
        hydrateFromStatus(data);
        setStep("history");
        return;
      }
      if (step === "history") {
        const data = await api.updateOnboardingHistory({
          previous_season_crop: previousCrop.trim(),
          season_before_crop: seasonBeforeCrop.trim(),
        });
        hydrateFromStatus(data);
        setStep("season");
        return;
      }
      if (step === "season") {
        if (hasSown === null) {
          setError(t.alreadySownQuestion);
          return;
        }
        if (hasSown && (!currentCrop.trim() || !cropAgeBand || !cropCondition)) {
          setError(t.errorGeneric);
          return;
        }
        const data = await api.updateOnboardingSeason({
          has_sown_this_season: hasSown,
          crop: hasSown ? currentCrop.trim() : null,
          crop_age_band: hasSown ? cropAgeBand : null,
          crop_condition: hasSown ? cropCondition : null,
        });
        hydrateFromStatus(data);
        await api.completeOnboarding();
        await refreshUser();
        setStep("complete");
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t.errorGeneric);
    } finally {
      setSaving(false);
    }
  }

  function goBack() {
    const index = stepIndex(step);
    if (index > 0) {
      setStep(STEP_ORDER[index - 1]);
    }
  }

  function handleUseLocation() {
    setLocationPermissionError(null);
    if (!navigator.geolocation) {
      setLocationPermissionError("Device location is not available in this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude.toFixed(6));
        setLongitude(position.coords.longitude.toFixed(6));
      },
      (geoError) => {
        if (geoError.code === geoError.PERMISSION_DENIED) {
          setLocationPermissionError("Location permission denied. Enter taluk and village manually.");
        } else {
          setLocationPermissionError(t.errorGeneric);
        }
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-6">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--prakruti-green)]">
          {t.progressLabel}
        </p>
        <div className="mt-3 h-2 rounded-full bg-[var(--prakruti-grey)]">
          <div
            className="h-2 rounded-full bg-[var(--prakruti-green)] transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <Card elevated className="p-6">
        {step === "language" && (
          <>
            <h1 className="text-2xl font-bold">{t.languageTitle}</h1>
            <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">{t.languageSubtitle}</p>
            <div className="mt-6 grid gap-3">
              <ChoiceButton
                selected={locale === "en"}
                label="English"
                onClick={() => {
                  setLocale("en");
                  storeLocale("en");
                }}
              />
              <ChoiceButton
                selected={locale === "kn"}
                label="ಕನ್ನಡ"
                onClick={() => {
                  setLocale("kn");
                  storeLocale("kn");
                }}
              />
            </div>
          </>
        )}

        {step === "profile" && (
          <>
            <h1 className="text-2xl font-bold">{t.profileTitle}</h1>
            <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">{t.profileSubtitle}</p>
            <div className="mt-6 space-y-4">
              <label className="block">
                <span className="text-sm font-medium text-[var(--prakruti-grey-dark)]">{t.fullNameLabel}</span>
                <Input className="mt-1" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-[var(--prakruti-grey-dark)]">{t.phoneLabel}</span>
                <Input
                  className="mt-1"
                  inputMode="tel"
                  placeholder="Your phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </label>
            </div>
          </>
        )}

        {step === "location" && (
          <>
            <h1 className="text-2xl font-bold">{t.locationTitle}</h1>
            <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">{t.locationSubtitle}</p>
            <div className="mt-6">
              <LocationFields
                district={district}
                taluk={taluk}
                hobli={hobli}
                village={village}
                latitude={latitude}
                longitude={longitude}
                api={api}
                onCoordinatesChange={(lat, lon) => {
                  setLatitude(lat);
                  setLongitude(lon);
                }}
                onDistrictChange={handleDistrictChange}
                onTalukChange={(value) => {
                  setTaluk(value);
                  setLocationErrors((prev) => {
                    const next = { ...prev };
                    delete next.taluk;
                    return next;
                  });
                }}
                onHobliChange={setHobli}
                onVillageChange={(value) => {
                  setVillage(value);
                  setLocationErrors((prev) => {
                    const next = { ...prev };
                    delete next.village;
                    return next;
                  });
                }}
                onUseDeviceLocation={handleUseLocation}
                labels={{
                  district: t.districtLabel,
                  taluk: t.talukLabel,
                  hobli: t.hobliLabel,
                  village: t.villageLabel,
                  useLocation: t.useLocation,
                  talukPlaceholder: t.talukPlaceholder,
                  villagePlaceholder: t.villagePlaceholder,
                  hobliPlaceholder: t.hobliPlaceholder,
                }}
                errors={locationErrors}
                locationPermissionError={locationPermissionError}
              />
            </div>
          </>
        )}

        {step === "land" && (
          <>
            <h1 className="text-2xl font-bold">{t.landTitle}</h1>
            <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">{t.landSubtitle}</p>
            <div className="mt-6 space-y-4">
              <Input placeholder={t.farmNameLabel} value={farmName} onChange={(e) => setFarmName(e.target.value)} />
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder={t.areaLabel} inputMode="decimal" value={area} onChange={(e) => setArea(e.target.value)} />
                <select
                  className="rounded-xl border-2 border-transparent bg-[var(--prakruti-grey)] px-4 py-3"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                >
                  {AREA_UNITS.map((u) => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </select>
              </div>
              <div className="grid gap-2">
                <ChoiceButton selected={ownershipType === "own"} label={t.ownershipOwn} onClick={() => setOwnershipType("own")} />
                <ChoiceButton selected={ownershipType === "lease"} label={t.ownershipLease} onClick={() => setOwnershipType("lease")} />
              </div>
              <label className="block">
                <span className="text-sm font-medium">{t.plotCountLabel}</span>
                <Input
                  className="mt-1"
                  type="number"
                  min={1}
                  max={50}
                  value={plotCount}
                  onChange={(e) => setPlotCount(Number(e.target.value) || 1)}
                />
              </label>
            </div>
          </>
        )}

        {step === "soil" && (
          <>
            <h1 className="text-2xl font-bold">{t.soilTitle}</h1>
            <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">{t.soilSubtitle}</p>
            <div className="mt-6 space-y-4">
              {Array.from({ length: plotCount }, (_, index) => {
                const plotNumber = index + 1;
                return (
                  <div key={plotNumber}>
                    <p className="text-sm font-semibold">{t.plotLabel} {plotNumber}</p>
                    <select
                      className="mt-1 w-full rounded-xl border-2 border-transparent bg-[var(--prakruti-grey)] px-4 py-3"
                      value={plotSoils[plotNumber] ?? "black"}
                      onChange={(e) => setPlotSoils({ ...plotSoils, [plotNumber]: e.target.value })}
                    >
                      {SOIL_TYPES.map((soil) => (
                        <option key={soil} value={soil}>{soil}</option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {step === "irrigation" && (
          <>
            <h1 className="text-2xl font-bold">{t.irrigationTitle}</h1>
            <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">{t.irrigationSubtitle}</p>
            <div className="mt-6 space-y-4">
              {Array.from({ length: plotCount }, (_, index) => {
                const plotNumber = index + 1;
                return (
                  <div key={plotNumber} className="space-y-2 rounded-xl bg-[var(--prakruti-grey)] p-3">
                    <p className="text-sm font-semibold">{t.plotLabel} {plotNumber}</p>
                    <select
                      className="w-full rounded-xl border-2 border-transparent bg-white px-4 py-3"
                      value={plotIrrigation[plotNumber] ?? "drip"}
                      onChange={(e) => setPlotIrrigation({ ...plotIrrigation, [plotNumber]: e.target.value })}
                    >
                      {IRRIGATION_TYPES.map((type) => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                    <select
                      className="w-full rounded-xl border-2 border-transparent bg-white px-4 py-3"
                      value={plotWater[plotNumber] ?? "borewell"}
                      onChange={(e) => setPlotWater({ ...plotWater, [plotNumber]: e.target.value })}
                    >
                      {WATER_SOURCES.map((source) => (
                        <option key={source} value={source}>{source}</option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {step === "history" && (
          <>
            <h1 className="text-2xl font-bold">{t.historyTitle}</h1>
            <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">{t.historySubtitle}</p>
            <div className="mt-6 space-y-4">
              <label className="block">
                <span className="text-sm font-medium">{t.previousSeasonCrop}</span>
                <Input className="mt-1" value={previousCrop} onChange={(e) => setPreviousCrop(e.target.value)} />
              </label>
              <div className="flex flex-wrap gap-2">
                {COMMON_CROPS.map((crop) => (
                  <button
                    key={crop}
                    type="button"
                    className="rounded-full bg-[var(--prakruti-grey)] px-3 py-1 text-xs font-medium"
                    onClick={() => setPreviousCrop(crop)}
                  >
                    {crop}
                  </button>
                ))}
              </div>
              <label className="block">
                <span className="text-sm font-medium">{t.seasonBeforeCrop}</span>
                <Input className="mt-1" value={seasonBeforeCrop} onChange={(e) => setSeasonBeforeCrop(e.target.value)} />
              </label>
            </div>
          </>
        )}

        {step === "season" && (
          <>
            <h1 className="text-2xl font-bold">{t.seasonTitle}</h1>
            <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">{t.alreadySownQuestion}</p>
            <div className="mt-6 grid gap-2">
              <ChoiceButton selected={hasSown === true} label={t.alreadySownYes} onClick={() => setHasSown(true)} />
              <ChoiceButton selected={hasSown === false} label={t.alreadySownNo} onClick={() => setHasSown(false)} />
            </div>
            {hasSown ? (
              <div className="mt-6 space-y-4">
                <Input placeholder={t.cropLabel} value={currentCrop} onChange={(e) => setCurrentCrop(e.target.value)} />
                <div className="grid gap-2">
                  <p className="text-sm font-medium">{t.cropAgeLabel}</p>
                  <ChoiceButton selected={cropAgeBand === "under_1_month"} label={t.ageUnder1Month} onClick={() => setCropAgeBand("under_1_month")} />
                  <ChoiceButton selected={cropAgeBand === "1_2_months"} label={t.age1To2Months} onClick={() => setCropAgeBand("1_2_months")} />
                  <ChoiceButton selected={cropAgeBand === "over_2_months"} label={t.ageOver2Months} onClick={() => setCropAgeBand("over_2_months")} />
                </div>
                <div className="grid gap-2">
                  <p className="text-sm font-medium">{t.cropConditionLabel}</p>
                  <ChoiceButton selected={cropCondition === "healthy"} label={t.conditionHealthy} onClick={() => setCropCondition("healthy")} />
                  <ChoiceButton selected={cropCondition === "some_problems"} label={t.conditionSomeProblems} onClick={() => setCropCondition("some_problems")} />
                  <ChoiceButton selected={cropCondition === "not_sure"} label={t.conditionNotSure} onClick={() => setCropCondition("not_sure")} />
                  <ChoiceButton selected={cropCondition === "serious_losses"} label={t.conditionSeriousLosses} onClick={() => setCropCondition("serious_losses")} />
                </div>
              </div>
            ) : null}
          </>
        )}

        {step === "complete" && (
          <>
            <h1 className="text-2xl font-bold">{t.completeTitle}</h1>
            <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">{t.completeSubtitle}</p>
            <Button className="mt-6 w-full" size="lg" onClick={() => router.replace("/dashboard")}>
              {t.completeCta}
            </Button>
          </>
        )}

        {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

        {step !== "complete" ? (
          <div className="mt-6 flex gap-3">
            {stepIndex(step) > 0 ? (
              <Button type="button" variant="ghost" onClick={goBack} disabled={saving}>
                {t.back}
              </Button>
            ) : null}
            <Button className="flex-1" size="lg" disabled={saving} onClick={() => void goNext()}>
              {saving ? t.saving : t.continue}
            </Button>
          </div>
        ) : null}
      </Card>
    </div>
  );
}
