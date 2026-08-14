"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { FarmForm, farmToFormValues } from "@/components/features/farm-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { ApiError, type Farm, type FarmUpdateRequest } from "@/lib/api";

export default function FarmDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { api } = useAuth();
  const [farm, setFarm] = useState<Farm | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const item = await api.getFarm(params.id);
        if (!cancelled) setFarm(item);
      } catch (err) {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Unable to load farm.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [api, params.id]);

  async function handleUpdate(payload: FarmUpdateRequest) {
    const updated = await api.updateFarm(params.id, payload);
    setFarm(updated);
    setSuccess("Farm updated successfully.");
  }

  async function handleDelete() {
    if (!window.confirm("Delete this farm? This cannot be undone.")) return;
    setDeleting(true);
    setError(null);
    try {
      await api.deleteFarm(params.id);
      router.push("/farms");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to delete farm.");
      setDeleting(false);
    }
  }

  if (loading) return <Spinner />;
  if (error && !farm) {
    return (
      <Card className="mx-auto max-w-3xl p-6">
        <p className="text-sm text-red-600">{error}</p>
        <Link href="/farms" className="mt-4 inline-block">
          <Button variant="secondary">Back to farms</Button>
        </Link>
      </Card>
    );
  }
  if (!farm) return null;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/farms" className="text-sm font-semibold text-[var(--prakruti-green)]">
            ← Back to farms
          </Link>
          <h1 className="mt-2 text-3xl font-bold text-[var(--foreground)]">{farm.farm_name}</h1>
        </div>
        <Link href={`/recommendations?farmId=${farm.id}`}>
          <Button>Generate recommendation</Button>
        </Link>
      </div>

      {success ? (
        <Card className="border-[var(--prakruti-green-light)] bg-[var(--prakruti-green-light)] p-4 text-sm text-[var(--prakruti-green)]">
          {success}
        </Card>
      ) : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <Card elevated className="p-6">
        <FarmForm
          mode="edit"
          initialValues={farmToFormValues(farm)}
          submitLabel="Save changes"
          onSubmit={handleUpdate}
        />
      </Card>

      <Card className="border-red-100 p-6">
        <h2 className="font-semibold text-[var(--foreground)]">Delete farm</h2>
        <p className="mt-2 text-sm text-[var(--prakruti-grey-dark)]">
          Removing this farm will not delete past recommendations, but you will no longer be able to generate new ones for it.
        </p>
        <Button className="mt-4" variant="danger" disabled={deleting} onClick={() => void handleDelete()}>
          {deleting ? "Deleting..." : "Delete farm"}
        </Button>
      </Card>
    </div>
  );
}
