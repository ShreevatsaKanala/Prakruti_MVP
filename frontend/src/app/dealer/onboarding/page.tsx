"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";

import { LocationFields } from "@/components/onboarding/location-fields";
import { EntryBrand, EntryPanel } from "@/components/entry/entry-shell";
import { SourceLabel } from "@/components/farmer/source-label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  isDealerAuthenticated,
  setDealerOnboardingComplete,
} from "@/lib/entry-state";
import { hasLocationFieldErrors, validateLocationFields, type LocationFieldErrors } from "@/lib/location-validation";

const CATEGORIES = ["Seeds", "Fertilizers", "Pesticides", "Herbicides", "Tools", "Other"];

function subscribe() {
  return () => {};
}

export default function DealerOnboardingPage() {
  const router = useRouter();
  const authed = useSyncExternalStore(subscribe, isDealerAuthenticated, () => false);
  const [step, setStep] = useState(0);
  const [shopName, setShopName] = useState("");
  const [district, setDistrict] = useState("");
  const [taluk, setTaluk] = useState("");
  const [hobli, setHobli] = useState("");
  const [village, setVillage] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [locationErrors, setLocationErrors] = useState<LocationFieldErrors>({});
  const [locationPermissionError, setLocationPermissionError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    if (!authed) {
      router.replace("/dealer/login");
    }
  }, [authed, router]);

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
          setLocationPermissionError("Location permission denied. Enter taluk manually.");
        } else {
          setLocationPermissionError("Unable to read device location. Enter taluk manually.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  function continueShopDetails() {
    if (!shopName.trim()) return;
    const locErrors = validateLocationFields(
      { district, taluk, hobli, village },
      { villageRequired: false },
    );
    if (hasLocationFieldErrors(locErrors)) {
      setLocationErrors(locErrors);
      return;
    }
    setLocationErrors({});
    setStep(1);
  }

  if (!authed) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  if (step === 0) {
    return (
      <>
        <EntryBrand compact role="dealer" />
        <EntryPanel title="Shop details" subtitle="Tell Prakruti about your agri-input business.">
          <div className="mt-6 space-y-4">
            <Input placeholder="Shop name" value={shopName} onChange={(e) => setShopName(e.target.value)} />
            <LocationFields
              district={district}
              taluk={taluk}
              hobli={hobli}
              village={village}
              latitude={latitude}
              longitude={longitude}
              onDistrictChange={(value) => {
                setDistrict(value);
                setTaluk("");
                setLocationErrors((prev) => {
                  const next = { ...prev };
                  delete next.district;
                  delete next.taluk;
                  return next;
                });
              }}
              onTalukChange={(value) => {
                setTaluk(value);
                setLocationErrors((prev) => {
                  const next = { ...prev };
                  delete next.taluk;
                  return next;
                });
              }}
              onHobliChange={setHobli}
              onVillageChange={setVillage}
              onUseDeviceLocation={handleUseLocation}
              labels={{
                district: "District",
                taluk: "Taluk",
                hobli: "Hobli (optional)",
                village: "Village (optional)",
                useLocation: "Use device location",
                talukPlaceholder: "Enter your taluk",
                villagePlaceholder: "Enter village (optional)",
                hobliPlaceholder: "Enter hobli (optional)",
              }}
              errors={locationErrors}
              villageRequired={false}
              locationPermissionError={locationPermissionError}
            />
            <Input placeholder="Years in business" />
            <Input placeholder="Approximate farmer customers" />
            <Button className="w-full" onClick={continueShopDetails}>Continue</Button>
          </div>
        </EntryPanel>
      </>
    );
  }

  if (step === 1) {
    return (
      <>
        <EntryBrand compact role="dealer" />
        <EntryPanel title="Stock categories" subtitle="What do you typically stock for local farmers?">
          <SourceLabel source="demo" />
          <div className="mt-4 flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() =>
                  setSelected((prev) =>
                    prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c],
                  )
                }
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  selected.includes(c)
                    ? "bg-[var(--prakruti-brown)] text-white"
                    : "bg-[var(--prakruti-grey)] text-[var(--prakruti-grey-dark)]"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <Button className="mt-6 w-full" onClick={() => setStep(2)}>Continue</Button>
        </EntryPanel>
      </>
    );
  }

  return (
    <>
      <EntryBrand compact role="dealer" />
      <EntryPanel title="Dealer intelligence" subtitle="Unlock crop intent, input timing, and forward contracting signals.">
        <div className="mt-4 space-y-3 text-sm text-[var(--prakruti-grey-dark)]">
          <p>See what farmers plan to grow nearby and when they will need inputs.</p>
          <p>Link more farmers and grow Prakruti-linked commerce with transparent commission.</p>
        </div>
        {shopName ? <Badge tone="green" className="mt-4">{shopName}</Badge> : null}
        {district && taluk ? (
          <p className="mt-2 text-sm text-[var(--prakruti-grey-mid)]">
            {district} · {taluk}{village ? ` · ${village}` : ""}
          </p>
        ) : null}
        <Button
          className="mt-6 w-full"
          onClick={() => {
            setDealerOnboardingComplete();
            router.push("/dealer/dashboard");
          }}
        >
          Open dealer dashboard
        </Button>
      </EntryPanel>
    </>
  );
}
