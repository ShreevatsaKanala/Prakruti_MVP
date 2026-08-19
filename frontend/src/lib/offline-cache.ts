const PREFIX = "prakruti_cache_v1_";

export type CachedEnvelope<T> = {
  fetchedAt: string;
  farmId?: string;
  data: T;
};

export function writeFarmCache<T>(kind: string, farmId: string | undefined, data: T): void {
  if (typeof window === "undefined" || data == null) return;
  const key = `${PREFIX}${kind}_${farmId || "default"}`;
  const envelope: CachedEnvelope<T> = { fetchedAt: new Date().toISOString(), farmId, data };
  window.localStorage.setItem(key, JSON.stringify(envelope));
}

export function readFarmCache<T>(kind: string, farmId: string | undefined): CachedEnvelope<T> | null {
  if (typeof window === "undefined") return null;
  const key = `${PREFIX}${kind}_${farmId || "default"}`;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedEnvelope<T>;
    if (!parsed?.fetchedAt || parsed.data == null) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function formatAsOf(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}
