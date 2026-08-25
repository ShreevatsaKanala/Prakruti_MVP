"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { FarmForm } from "@/components/features/farm-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { Spinner } from "@/components/ui/spinner";
import { ApiError, type Farm, type FarmCreateRequest, type FarmUpdateRequest } from "@/lib/api";

export default function FarmsPage() {
  const { api } = useAuth();
  const [farms, setFarms] = useState<Farm[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  const loadFarms = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await api.listFarms();
      setFarms(items);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to load farms.");
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const items = await api.listFarms();
        if (!cancelled) setFarms(items);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Unable to load farms.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [api]);

  async function handleCreate(payload: FarmCreateRequest | FarmUpdateRequest) {
    await api.createFarm(payload as FarmCreateRequest);
    setShowCreate(false);
    setSuccess("Farm created successfully.");
    await loadFarms();
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--prakruti-green)]">Farms</p>
          <h1 className="mt-2 text-3xl font-bold text-[var(--foreground)]">Manage your farms</h1>
          <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">
            Register farm details to unlock personalized crop recommendations.
          </p>
        </div>
        <Button onClick={() => setShowCreate(true)}>Add farm</Button>
      </div>

      {success ? (
        <Card className="border-[var(--prakruti-green-light)] bg-[var(--prakruti-green-light)] p-4 text-sm text-[var(--prakruti-green)]">
          {success}
        </Card>
      ) : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      {loading ? (
        <Spinner />
      ) : farms.length === 0 ? (
        <Card elevated className="p-8 text-center">
          <p className="text-lg font-semibold text-[var(--foreground)]">No farms yet</p>
          <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">
            Add your first farm with district, soil, and irrigation details.
          </p>
          <Button className="mt-6" onClick={() => setShowCreate(true)}>
            Create farm
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {farms.map((farm) => (
            <Card key={farm.id} elevated className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-[var(--foreground)]">{farm.farm_name}</h2>
                  <p className="mt-1 text-sm text-[var(--prakruti-grey-dark)]">
                    {farm.village}, {farm.taluk}, {farm.district}
                  </p>
                </div>
                <Badge tone="green">{farm.soil_type}</Badge>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-[var(--prakruti-grey-dark)]">
                <p>Area: {farm.area} {farm.unit}</p>
                <p>Irrigation: {farm.irrigation}</p>
                <p>Water: {farm.water_source}</p>
                <p>Updated: {new Date(farm.updated_at).toLocaleDateString()}</p>
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href={`/farms/${farm.id}`}>
                  <Button size="sm">
                    Open Digital Farm
                  </Button>
                </Link>
                <Link href={`/recommendations?farmId=${farm.id}`}>
                  <Button variant="secondary" size="sm">Recommend</Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}

      {showCreate ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto">
            <Modal title="Register a farm">
              <FarmForm
                submitLabel="Create farm"
                onCancel={() => setShowCreate(false)}
                onSubmit={handleCreate}
              />
            </Modal>
          </div>
        </div>
      ) : null}
    </div>
  );
}
