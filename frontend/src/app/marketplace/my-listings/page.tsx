"use client";

import Link from "next/link";
import { useState } from "react";

import { CropPhoto } from "@/components/marketplace/crop-photo";
import { ForwardContractTooltip } from "@/components/marketplace/forward-contract-tooltip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { DEMO_LISTINGS, type MarketplaceListing } from "@/lib/marketplace/listings";
import { getFarmerListings, setFarmerListings } from "@/lib/marketplace/state";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";

function formatPosted(iso?: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export default function MarketplaceMyListingsPage() {
  const t = useFarmerT();
  const [editId, setEditId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState("");
  const [editQty, setEditQty] = useState("");
  const [editGrade, setEditGrade] = useState("");
  const [editQuality, setEditQuality] = useState("");
  const [editWindow, setEditWindow] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const saved = getFarmerListings();
  const demoFarmerListings = DEMO_LISTINGS.filter((l) => l.sellerType === "farmer");
  const listings = saved.length > 0 ? saved : demoFarmerListings;

  function openEdit(listing: MarketplaceListing) {
    setEditId(listing.id);
    setEditPrice(String(listing.pricePerQuintal));
    setEditQty(String(listing.availableQuintals));
    setEditGrade(listing.grade);
    setEditQuality(listing.quality);
    setEditWindow(listing.harvestOrDelivery);
  }

  function saveEdit() {
    if (!editId) return;
    const all = getFarmerListings();
    const updated = all.map((l) => {
      if (l.id !== editId) return l;
      const price = Number.parseFloat(editPrice) || l.pricePerQuintal;
      const qty = Number.parseFloat(editQty) || l.availableQuintals;
      return {
        ...l,
        pricePerQuintal: price,
        availableQuintals: qty,
        grade: editGrade || l.grade,
        quality: editQuality || l.quality,
        harvestOrDelivery: editWindow || l.harvestOrDelivery,
      };
    });
    setFarmerListings(updated);
    setEditId(null);
  }

  function deleteListing(id: string) {
    const all = getFarmerListings();
    setFarmerListings(all.filter((l) => l.id !== id));
    setConfirmDeleteId(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t("myListings")}</h1>
          <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">
            {t("myListingsSubtitle")}
          </p>
        </div>
        <Link href="/marketplace/sell">
          <Button size="sm">{t("newListing")}</Button>
        </Link>
      </div>

      {listings.length === 0 ? (
        <Card className="p-6 text-sm">
          <p>{t("noListingsYet")}</p>
          <Link href="/marketplace/sell" className="mt-3 inline-block font-semibold text-[var(--prakruti-green)]">
            {t("listProduce")}
          </Link>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {listings.map((listing) => (
            <Card key={listing.id} className="overflow-hidden p-0">
              <div className="relative h-28 overflow-hidden">
                <CropPhoto crop={listing.crop} alt={listing.title} className="h-full w-full object-cover" />
              </div>
              <div className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className="font-bold">{listing.title || listing.crop}</h2>
                  <div className="flex items-center gap-1">
                    <Badge tone={listing.listingType === "forward" ? "orange" : "green"} size="sm">
                      {listing.listingType === "forward" ? t("forward") : t("active")}
                    </Badge>
                    {listing.listingType === "forward" ? <ForwardContractTooltip /> : null}
                  </div>
                </div>
                <p className="mt-1 text-sm text-[var(--prakruti-grey-mid)]">{listing.location || "Your district"}</p>
                <p className="mt-2 text-xl font-bold tabular-nums">
                  {listing.pricePerQuintal > 0
                    ? <>₹{listing.pricePerQuintal.toLocaleString("en-IN")}
                      <span className="text-sm font-medium text-[var(--prakruti-grey-mid)]"> /q</span></>
                    : <span className="text-sm text-[var(--prakruti-grey-mid)]">Price not set</span>}
                </p>
                <p className="mt-1 text-sm">
                  {listing.availableQuintals > 0
                    ? <>{listing.availableQuintals} q available</>
                    : <span className="text-[var(--prakruti-grey-mid)]">Qty not set</span>}
                  {listing.harvestOrDelivery && listing.harvestOrDelivery !== "—" ? <> · {listing.harvestOrDelivery}</> : null}
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                  <div className="rounded-lg bg-[var(--prakruti-grey)]/50 px-2.5 py-1.5">
                    <p className="text-[11px] uppercase tracking-wide text-[var(--prakruti-grey-mid)]">Crop</p>
                    <p className="font-semibold capitalize">{listing.crop}</p>
                  </div>
                  <div className="rounded-lg bg-[var(--prakruti-grey)]/50 px-2.5 py-1.5">
                    <p className="text-[11px] uppercase tracking-wide text-[var(--prakruti-grey-mid)]">Grade</p>
                    <p className="font-semibold">{listing.grade || "—"}</p>
                  </div>
                  <div className="rounded-lg bg-[var(--prakruti-grey)]/50 px-2.5 py-1.5">
                    <p className="text-[11px] uppercase tracking-wide text-[var(--prakruti-grey-mid)]">Quality</p>
                    <p className="font-semibold">{listing.quality || "—"}</p>
                  </div>
                  <div className="rounded-lg bg-[var(--prakruti-grey)]/50 px-2.5 py-1.5">
                    <p className="text-[11px] uppercase tracking-wide text-[var(--prakruti-grey-mid)]">Posted</p>
                    <p className="font-semibold">{formatPosted(listing.postedAt) || "—"}</p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <Button variant="secondary" size="sm" onClick={() => openEdit(listing)}>{t("edit")}</Button>
                  <Button variant="secondary" size="sm" onClick={() => setConfirmDeleteId(listing.id)}>
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {editId ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md">
            <Modal title="Edit listing">
              <div className="space-y-4">
                <label className="block">
                  <span className="text-sm font-medium">Price (₹/quintal)</span>
                  <Input className="mt-1" inputMode="decimal" value={editPrice} onChange={(e) => setEditPrice(e.target.value)} />
                </label>
                <label className="block">
                  <span className="text-sm font-medium">Available quantity (q)</span>
                  <Input className="mt-1" inputMode="decimal" value={editQty} onChange={(e) => setEditQty(e.target.value)} />
                </label>
                <label className="block">
                  <span className="text-sm font-medium">Grade</span>
                  <Input className="mt-1" value={editGrade} onChange={(e) => setEditGrade(e.target.value)} />
                </label>
                <label className="block">
                  <span className="text-sm font-medium">Quality notes</span>
                  <Input className="mt-1" value={editQuality} onChange={(e) => setEditQuality(e.target.value)} />
                </label>
                <label className="block">
                  <span className="text-sm font-medium">Availability window</span>
                  <Input className="mt-1" value={editWindow} onChange={(e) => setEditWindow(e.target.value)} />
                </label>
                <div className="flex gap-2">
                  <Button onClick={saveEdit}>Save changes</Button>
                  <Button variant="secondary" onClick={() => setEditId(null)}>Cancel</Button>
                </div>
              </div>
            </Modal>
          </div>
        </div>
      ) : null}

      {confirmDeleteId ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm">
            <Modal title="Delete listing">
              <p className="text-sm text-[var(--prakruti-grey-dark)]">
                Are you sure you want to delete this listing? This action cannot be undone.
              </p>
              <div className="mt-4 flex gap-2">
                <Button onClick={() => deleteListing(confirmDeleteId)}>Delete</Button>
                <Button variant="secondary" onClick={() => setConfirmDeleteId(null)}>Cancel</Button>
              </div>
            </Modal>
          </div>
        </div>
      ) : null}
    </div>
  );
}
