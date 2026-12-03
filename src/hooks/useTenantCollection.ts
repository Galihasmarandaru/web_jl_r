import * as React from "react";
import type { TenantSlug } from "@/types/knowledge";

function loadLocal<T>(storageKey: string): T[] {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function saveLocal<T>(storageKey: string, items: T[]): void {
  try {
    localStorage.setItem(storageKey, JSON.stringify(items));
  } catch {
    /* ignore storage quota errors */
  }
}

/**
 * Shared hook to synchronize a tenant-scoped collection between localStorage and Supabase,
 * with error reporting and automatic state reset on tenant switch.
 */
export function useTenantCollection<T>(
  tenantSlug: TenantSlug,
  storagePrefix: string,
  fetcher: (slug: TenantSlug) => Promise<T[] | null>
) {
  const storageKey = `${storagePrefix}_${tenantSlug}_v1`;
  const [items, setItems] = React.useState<T[]>(() => loadLocal<T>(storageKey));
  const [syncError, setSyncError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState<boolean>(false);

  React.useEffect(() => {
    setItems(loadLocal<T>(storageKey));
    setSyncError(null);
    let mounted = true;
    setIsLoading(true);

    fetcher(tenantSlug)
      .then((remote) => {
        if (!mounted) return;
        if (remote !== null) {
          setItems(remote);
          saveLocal(storageKey, remote);
        }
      })
      .catch(() => {
        if (mounted) {
          setSyncError("Gagal memuat data dari database. Menampilkan salinan lokal.");
        }
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [tenantSlug, storageKey, fetcher]);

  const updateItems = React.useCallback(
    (updater: (prev: T[]) => T[]) => {
      setItems((prev) => {
        const next = updater(prev);
        saveLocal(storageKey, next);
        return next;
      });
    },
    [storageKey]
  );

  return {
    items,
    updateItems,
    syncError,
    setSyncError,
    isLoading,
  };
}
