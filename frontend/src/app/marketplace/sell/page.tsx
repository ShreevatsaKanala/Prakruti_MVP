"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { PageHeader } from "@/components/design-system/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/components/auth/auth-provider";
import { getCategoryIdForCrop } from "@/lib/marketplace/categories";
import { type ListingType } from "@/lib/marketplace/listings";
import { getFarmerListings, setFarmerListings } from "@/lib/marketplace/state";
import { syncEntryCookiesFromStorage } from "@/lib/entry-state";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";

export default function MarketplaceSellPage() {
  const router = useRouter();
  const t = useFarmerT();
  const { api } = useAuth();
  const [crop, setCrop] = useState("tomato");
  const [quantity, setQuantity] = useState("20");
  const [price, setPrice] = useState("3200");
  const [windowLabel, setWindowLabel] = useState("Ready now");
  const [location, setLocation] = useState("Mysuru");
  const [grade, setGrade] = useState("A");
  const [quality, setQuality] = useState("Fresh, well dried");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMethod, setContactMethod] = useState("phone");
  const [listingType, setListingType] = useState<ListingType>("current");
  const saved = getFarmerListings();
  const myListingCount = saved.length;

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const [farms, status] = await Promise.all([
          api.listFarms().catch(() => []),
          api.getOnboardingStatus().catch(() => null),
        ]);
        if (cancelled) return;
        const place =
          farms[0]?.village ||
          farms[0]?.district ||
          status?.farm?.village ||
          status?.farm?.district;
        if (place) setLocation(place);
      } catch {
        /* keep default */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [api]);

  function publish() {
    const qty = Number.parseFloat(quantity) || 0;
    const ask = Number.parseFloat(price) || 0;
    const next = {
      id: `farm-list-${Date.now()}`,
      crop: crop.trim().toLowerCase() || "crop",
      title: crop.trim().charAt(0).toUpperCase() + crop.trim().slice(1),
      seller: "Your farm",
      sellerType: "farmer" as const,
      location: location.trim() || "Your district",
      quantityQuintals: qty,
      availableQuintals: qty,
      pricePerQuintal: ask,
      grade: grade.trim() || "A",
      quality: quality.trim() || "Farm lot",
      harvestOrDelivery: windowLabel.trim() || "Ready now",
      listingType,
      verified: true,
      categoryId: getCategoryIdForCrop(crop),
      source: "listed" as const,
      postedAt: new Date().toISOString(),
      contactPhone: contactPhone.trim() || undefined,
      contactEmail: contactEmail.trim() || undefined,
      contactMethod,
    };
    setFarmerListings([next, ...getFarmerListings()]);
    syncEntryCookiesFromStorage();
    router.push("/marketplace/my-listings");
  }

  const valid = crop.trim() && quantity.trim() && price.trim();

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        eyebrow={t("sellEyebrow")}
        title={t("sellTitle")}
        subtitle={t("sellSubtitle")}
        actions={
          <Link href="/marketplace/my-listings">
            <Button variant="secondary" size="sm">{t("myListings")} ({myListingCount})</Button>
          </Link>
        }
      />

      <Card className="p-6 space-y-4">
        <h2 className="text-lg font-bold">{t("newListing")}</h2>
        <p className="text-sm text-[var(--prakruti-grey-dark)]">
          These details appear on your public listing exactly as you enter them.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-[var(--prakruti-grey-dark)]">Crop</span>
            <Input className="mt-1" placeholder="e.g. Tomato" value={crop} onChange={(e) => setCrop(e.target.value)} />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-[var(--prakruti-grey-dark)]">Quantity (quintals)</span>
            <Input className="mt-1" inputMode="decimal" placeholder="e.g. 20" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-[var(--prakruti-grey-dark)]">Asking price (₹ per quintal)</span>
            <Input className="mt-1" inputMode="decimal" placeholder="e.g. 3200" value={price} onChange={(e) => setPrice(e.target.value)} />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-[var(--prakruti-grey-dark)]">Location</span>
            <Input className="mt-1" placeholder="Village / district" value={location} onChange={(e) => setLocation(e.target.value)} />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-[var(--prakruti-grey-dark)]">Availability / delivery window</span>
            <Input className="mt-1" placeholder="e.g. Ready now or 15–25 Nov" value={windowLabel} onChange={(e) => setWindowLabel(e.target.value)} />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-[var(--prakruti-grey-dark)]">Grade</span>
            <Input className="mt-1" placeholder="A / B" value={grade} onChange={(e) => setGrade(e.target.value)} />
          </label>
          <label className="block sm:col-span-2">
            <span className="text-sm font-medium text-[var(--prakruti-grey-dark)]">Quality notes</span>
            <Input className="mt-1" placeholder="e.g. Firm, uniform colour, machine cleaned" value={quality} onChange={(e) => setQuality(e.target.value)} />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-[var(--prakruti-grey-dark)]">Contact phone</span>
            <Input className="mt-1" placeholder="Your phone number" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-[var(--prakruti-grey-dark)]">Contact email (optional)</span>
            <Input className="mt-1" placeholder="your@email.com" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-[var(--prakruti-grey-dark)]">Preferred contact method</span>
            <select
              className="mt-1 w-full rounded-xl border border-[var(--prakruti-grey)] bg-white px-3 py-2 text-sm"
              value={contactMethod}
              onChange={(e) => setContactMethod(e.target.value)}
            >
              <option value="phone">Phone call</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="email">Email</option>
            </select>
          </label>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant={listingType === "current" ? "primary" : "secondary"}
            size="sm"
            onClick={() => setListingType("current")}
          >
            {t("currentHarvest")}
          </Button>
          <Button
            type="button"
            variant={listingType === "forward" ? "primary" : "secondary"}
            size="sm"
            onClick={() => setListingType("forward")}
          >
            {t("forwardContract")}
          </Button>
        </div>
        <Button onClick={publish} disabled={!valid}>
          {listingType === "forward" ? t("setForward") : t("publishListing")}
        </Button>
      </Card>

      <Card className="p-5 text-sm">
        <p className="font-semibold">{t("sellerDashboard")}</p>
        <p className="mt-1 text-[var(--prakruti-grey-dark)]">
          {t("sellerDashboardNote")}
        </p>
        <Link href="/marketplace/my-listings" className="mt-3 inline-block font-semibold text-[var(--prakruti-green)]">
          {t("manageListings")}
        </Link>
      </Card>
    </div>
  );
}
