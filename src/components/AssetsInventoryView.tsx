import * as React from "react";
import {
  AlertCircle,
  Boxes,
  CalendarRange,
  CheckCircle2,
  Package,
  Pencil,
  Phone,
  Plus,
  Search,
  Store,
  Trash2,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ResponsiveModal } from "@/components/ui/ResponsiveModal";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTenantCollection } from "@/hooks/useTenantCollection";
import {
  deleteRentalStoreFromSupabase,
  deleteRentalStoreItemFromSupabase,
  deleteTenantAssetFromSupabase,
  fetchRentalStoreItemsFromSupabase,
  fetchRentalStoresFromSupabase,
  fetchTenantAssetsFromSupabase,
  upsertRentalStoreItemToSupabase,
  upsertRentalStoreToSupabase,
  upsertTenantAssetToSupabase,
} from "@/lib/supabase";
import type {
  RentalStoreCatalogItem,
  RentalStoreItem,
  TenantAssetItem,
  TenantOperationsConfig,
  TenantProfile,
} from "@/types/knowledge";

function fmtIDR(val: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(val);
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function calcInclusiveDays(start: string, end: string): number {
  if (!start || !end) return 1;
  const [sy, sm, sd] = start.split("-").map(Number);
  const [ey, em, ed] = end.split("-").map(Number);
  if (!sy || !sm || !sd || !ey || !em || !ed) return 1;
  const startUtc = Date.UTC(sy, sm - 1, sd);
  const endUtc = Date.UTC(ey, em - 1, ed);
  if (endUtc < startUtc) return 1;
  return Math.max(1, Math.round((endUtc - startUtc) / 86400000) + 1);
}

function formatDateShort(iso: string | null): string {
  if (!iso) return "-";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}/${y}`;
}

const CONDITION_BADGE_CLASS: Record<TenantAssetItem["assetCondition"], string> = {
  Baik: "border-emerald-200 bg-emerald-50 text-emerald-700",
  "Perlu Perawatan": "border-amber-200 bg-amber-50 text-amber-800",
  Rusak: "border-red-200 bg-red-50 text-red-700",
};

const RENTAL_STATUS_CLASS: Record<TenantAssetItem["rentalStatus"], string> = {
  "Sedang Disewa": "border-red-200 bg-red-50 text-red-700",
  "Sudah Dikembalikan": "border-emerald-200 bg-emerald-50 text-emerald-700",
};

const ASSET_CONDITIONS: TenantAssetItem["assetCondition"][] = [
  "Baik",
  "Perlu Perawatan",
  "Rusak",
];

const RENTAL_STATUSES: TenantAssetItem["rentalStatus"][] = [
  "Sedang Disewa",
  "Sudah Dikembalikan",
];

interface OwnedFormState {
  assetName: string;
  category: string;
  quantity: number;
  assetCondition: TenantAssetItem["assetCondition"];
  notes: string;
}

interface RentedFormState {
  rentalStoreId: string;
  rentalStoreItemId: string;
  assetName: string;
  storeNameSnapshot: string;
  dailyRentalPrice: number;
  quantity: number;
  rentalStartDate: string;
  rentalEndDate: string;
  rentalDays: number;
  rentalStatus: TenantAssetItem["rentalStatus"];
  notes: string;
}

interface StoreFormState {
  storeName: string;
  phone: string;
  address: string;
  notes: string;
}

interface CatalogItemFormState {
  storeId: string;
  itemName: string;
  dailyPrice: number;
  notes: string;
}

export function AssetsInventoryView({
  tenant,
  operationsConfig,
}: {
  tenant: TenantProfile;
  operationsConfig?: TenantOperationsConfig;
}) {
  const assetCategories = operationsConfig?.assetCategories ?? [
    "Peralatan",
    "Elektronik",
    "Aksesori",
  ];
  const placeholders = operationsConfig?.placeholders;

  const {
    items: assets,
    updateItems: updateAssets,
    syncError: assetSyncError,
    setSyncError: setAssetSyncError,
  } = useTenantCollection<TenantAssetItem>(
    tenant.slug,
    "portal_tenant_assets",
    fetchTenantAssetsFromSupabase
  );

  const {
    items: stores,
    updateItems: updateStores,
    syncError: storeSyncError,
    setSyncError: setStoreSyncError,
  } = useTenantCollection<RentalStoreItem>(
    tenant.slug,
    "portal_rental_stores",
    fetchRentalStoresFromSupabase
  );

  const {
    items: catalogItems,
    updateItems: updateCatalogItems,
    syncError: catalogSyncError,
    setSyncError: setCatalogSyncError,
  } = useTenantCollection<RentalStoreCatalogItem>(
    tenant.slug,
    "portal_rental_store_items",
    fetchRentalStoreItemsFromSupabase
  );

  const [activeTab, setActiveTab] = React.useState<"owned" | "rented" | "stores">("owned");
  const [search, setSearch] = React.useState("");
  const [selectedStoreFilter, setSelectedStoreFilter] = React.useState<string>("all");

  // Modal Aset Dimiliki
  const [ownedModalOpen, setOwnedModalOpen] = React.useState(false);
  const [editingOwnedId, setEditingOwnedId] = React.useState<string | null>(null);
  const [ownedForm, setOwnedForm] = React.useState<OwnedFormState>({
    assetName: "",
    category: assetCategories[0] ?? "Peralatan",
    quantity: 1,
    assetCondition: "Baik",
    notes: "",
  });
  const [ownedError, setOwnedError] = React.useState<string | null>(null);
  const [savingOwned, setSavingOwned] = React.useState(false);

  // Modal Sedang Disewa (Cascading Toko -> Barang & Harga)
  const [rentedModalOpen, setRentedModalOpen] = React.useState(false);
  const [editingRentedId, setEditingRentedId] = React.useState<string | null>(null);
  const [rentedForm, setRentedForm] = React.useState<RentedFormState>(() => {
    const today = getTodayIso();
    return {
      rentalStoreId: "",
      rentalStoreItemId: "",
      assetName: "",
      storeNameSnapshot: "",
      dailyRentalPrice: 0,
      quantity: 1,
      rentalStartDate: today,
      rentalEndDate: today,
      rentalDays: 1,
      rentalStatus: "Sedang Disewa",
      notes: "",
    };
  });
  const [rentedError, setRentedError] = React.useState<string | null>(null);
  const [savingRented, setSavingRented] = React.useState(false);

  // Modal Toko Sewa
  const [storeModalOpen, setStoreModalOpen] = React.useState(false);
  const [editingStoreId, setEditingStoreId] = React.useState<string | null>(null);
  const [storeForm, setStoreForm] = React.useState<StoreFormState>({
    storeName: "",
    phone: "",
    address: "",
    notes: "",
  });
  const [storeError, setStoreError] = React.useState<string | null>(null);
  const [savingStore, setSavingStore] = React.useState(false);

  // Modal Barang Katalog Toko Sewa
  const [catalogModalOpen, setCatalogModalOpen] = React.useState(false);
  const [editingCatalogId, setEditingCatalogId] = React.useState<string | null>(null);
  const [catalogForm, setCatalogForm] = React.useState<CatalogItemFormState>({
    storeId: "",
    itemName: "",
    dailyPrice: 0,
    notes: "",
  });
  const [catalogError, setCatalogError] = React.useState<string | null>(null);
  const [savingCatalog, setSavingCatalog] = React.useState(false);

  React.useEffect(() => {
    setSearch("");
    setSelectedStoreFilter("all");
    setOwnedModalOpen(false);
    setRentedModalOpen(false);
    setStoreModalOpen(false);
    setCatalogModalOpen(false);
    setOwnedError(null);
    setRentedError(null);
    setStoreError(null);
    setCatalogError(null);
  }, [tenant.slug]);

  const ownedAssets = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return assets
      .filter((a) => a.ownershipType === "owned")
      .filter(
        (a) =>
          !q ||
          a.assetName.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q) ||
          a.notes.toLowerCase().includes(q)
      );
  }, [assets, search]);

  const rentedAssets = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return assets
      .filter((a) => a.ownershipType === "rented")
      .filter(
        (a) =>
          !q ||
          a.assetName.toLowerCase().includes(q) ||
          a.storeNameSnapshot.toLowerCase().includes(q) ||
          a.notes.toLowerCase().includes(q)
      );
  }, [assets, search]);

  const totalOwnedUnits = React.useMemo(
    () =>
      assets
        .filter((a) => a.ownershipType === "owned")
        .reduce((acc, cur) => acc + cur.quantity, 0),
    [assets]
  );

  const activeRentals = React.useMemo(
    () =>
      assets.filter(
        (a) => a.ownershipType === "rented" && a.rentalStatus === "Sedang Disewa"
      ),
    [assets]
  );

  const activeRentalCostSum = React.useMemo(
    () => activeRentals.reduce((acc, cur) => acc + cur.totalRentalCost, 0),
    [activeRentals]
  );

  // Cascading items filtered exclusively by selected store in the Rental modal
  const itemsForSelectedStore = React.useMemo(
    () =>
      rentedForm.rentalStoreId
        ? catalogItems.filter((item) => item.storeId === rentedForm.rentalStoreId)
        : [],
    [catalogItems, rentedForm.rentalStoreId]
  );

  const selectedCatalogItem = React.useMemo(
    () =>
      itemsForSelectedStore.find((item) => item.id === rentedForm.rentalStoreItemId) ??
      null,
    [itemsForSelectedStore, rentedForm.rentalStoreItemId]
  );

  const estimatedRentalTotal = React.useMemo(
    () =>
      Math.max(0, rentedForm.dailyRentalPrice) *
      Math.max(1, rentedForm.rentalDays) *
      Math.max(1, rentedForm.quantity),
    [rentedForm.dailyRentalPrice, rentedForm.rentalDays, rentedForm.quantity]
  );

  const visibleStores = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return stores.filter((s) => {
      if (selectedStoreFilter !== "all" && s.id !== selectedStoreFilter) return false;
      if (!q) return true;
      const storeItems = catalogItems.filter((i) => i.storeId === s.id);
      return (
        s.storeName.toLowerCase().includes(q) ||
        s.notes.toLowerCase().includes(q) ||
        storeItems.some(
          (i) =>
            i.itemName.toLowerCase().includes(q) || i.notes.toLowerCase().includes(q)
        )
      );
    });
  }, [stores, catalogItems, selectedStoreFilter, search]);

  // ---------- Handlers: Aset Dimiliki ----------

  const openCreateOwned = () => {
    setEditingOwnedId(null);
    setOwnedError(null);
    setOwnedForm({
      assetName: "",
      category: assetCategories[0] ?? "Peralatan",
      quantity: 1,
      assetCondition: "Baik",
      notes: "",
    });
    setOwnedModalOpen(true);
  };

  const openEditOwned = (asset: TenantAssetItem) => {
    setEditingOwnedId(asset.id);
    setOwnedError(null);
    setOwnedForm({
      assetName: asset.assetName,
      category: asset.category,
      quantity: asset.quantity,
      assetCondition: asset.assetCondition,
      notes: asset.notes,
    });
    setOwnedModalOpen(true);
  };

  const handleSaveOwned = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = ownedForm.assetName.trim();
    if (!cleanName) {
      setOwnedError("Nama aset wajib diisi.");
      return;
    }

    setOwnedError(null);
    setAssetSyncError(null);
    setSavingOwned(true);

    const payload: Omit<TenantAssetItem, "id" | "createdAt" | "updatedAt"> & { id?: string } = {
      id: editingOwnedId ?? undefined,
      tenantSlug: tenant.slug,
      ownershipType: "owned",
      assetName: cleanName,
      category: ownedForm.category,
      quantity: Math.max(1, Math.round(ownedForm.quantity)),
      assetCondition: ownedForm.assetCondition,
      rentalStoreId: null,
      rentalStoreItemId: null,
      storeNameSnapshot: "",
      dailyRentalPrice: 0,
      rentalStartDate: null,
      rentalEndDate: null,
      rentalDays: 1,
      totalRentalCost: 0,
      rentalStatus: "Sudah Dikembalikan",
      notes: ownedForm.notes.trim(),
    };

    try {
      const targetId = editingOwnedId ?? `local-${Date.now()}`;
      const localItem: TenantAssetItem = { ...payload, id: targetId };

      if (editingOwnedId) {
        updateAssets((prev) => prev.map((a) => (a.id === editingOwnedId ? localItem : a)));
      } else {
        updateAssets((prev) => [localItem, ...prev]);
      }

      const saved = await upsertTenantAssetToSupabase(payload);
      if (saved) {
        updateAssets((prev) => prev.map((a) => (a.id === targetId ? saved : a)));
      } else {
        setAssetSyncError("Aset disimpan lokal, namun gagal sinkron ke database.");
      }
      setOwnedModalOpen(false);
    } catch {
      setAssetSyncError("Terjadi kesalahan saat menyimpan aset.");
    } finally {
      setSavingOwned(false);
    }
  };

  // ---------- Handlers: Sedang Disewa (Cascading) ----------

  const openCreateRented = () => {
    const today = getTodayIso();
    setEditingRentedId(null);
    setRentedError(null);
    setRentedForm({
      rentalStoreId: "",
      rentalStoreItemId: "",
      assetName: "",
      storeNameSnapshot: "",
      dailyRentalPrice: 0,
      quantity: 1,
      rentalStartDate: today,
      rentalEndDate: today,
      rentalDays: 1,
      rentalStatus: "Sedang Disewa",
      notes: "",
    });
    setRentedModalOpen(true);
  };

  const openEditRented = (asset: TenantAssetItem) => {
    const today = getTodayIso();
    setEditingRentedId(asset.id);
    setRentedError(null);
    setRentedForm({
      rentalStoreId: asset.rentalStoreId ?? "",
      rentalStoreItemId: asset.rentalStoreItemId ?? "",
      assetName: asset.assetName,
      storeNameSnapshot: asset.storeNameSnapshot,
      dailyRentalPrice: asset.dailyRentalPrice,
      quantity: asset.quantity,
      rentalStartDate: asset.rentalStartDate ?? today,
      rentalEndDate: asset.rentalEndDate ?? asset.rentalStartDate ?? today,
      rentalDays: Math.max(1, asset.rentalDays),
      rentalStatus: asset.rentalStatus,
      notes: asset.notes,
    });
    setRentedModalOpen(true);
  };

  const handleSelectRentalStore = (storeId: string) => {
    const chosenStore = stores.find((s) => s.id === storeId);
    setRentedError(null);
    // Reset selected item & price whenever store changes so mismatched store/item is impossible
    setRentedForm((prev) => ({
      ...prev,
      rentalStoreId: storeId,
      rentalStoreItemId: "",
      assetName: "",
      storeNameSnapshot: chosenStore?.storeName ?? "",
      dailyRentalPrice: 0,
    }));
  };

  const handleSelectRentalStoreItem = (itemId: string) => {
    const chosenItem = itemsForSelectedStore.find((item) => item.id === itemId);
    if (!chosenItem) return;
    setRentedError(null);
    setRentedForm((prev) => ({
      ...prev,
      rentalStoreItemId: chosenItem.id,
      assetName: chosenItem.itemName,
      dailyRentalPrice: chosenItem.dailyPrice,
      notes: prev.notes.trim() ? prev.notes : chosenItem.notes,
    }));
  };

  const handleRentalDateChange = (field: "rentalStartDate" | "rentalEndDate", value: string) => {
    setRentedForm((prev) => {
      const nextStart = field === "rentalStartDate" ? value : prev.rentalStartDate;
      const nextEnd = field === "rentalEndDate" ? value : prev.rentalEndDate;
      const validEnd = nextStart && nextEnd && nextEnd < nextStart ? nextStart : nextEnd;
      const days = calcInclusiveDays(nextStart, validEnd);
      return {
        ...prev,
        rentalStartDate: nextStart,
        rentalEndDate: validEnd,
        rentalDays: days,
      };
    });
  };

  const handleSaveRented = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rentedForm.rentalStoreId) {
      setRentedError("Pilih nama toko sewa terlebih dahulu.");
      return;
    }
    if (!rentedForm.assetName.trim()) {
      setRentedError("Pilih barang yang disewa dari toko tersebut.");
      return;
    }
    if (!rentedForm.rentalStartDate || !rentedForm.rentalEndDate) {
      setRentedError("Tanggal mulai dan tanggal kembali wajib diisi.");
      return;
    }
    if (rentedForm.rentalEndDate < rentedForm.rentalStartDate) {
      setRentedError("Tanggal selesai tidak boleh lebih awal dari tanggal mulai.");
      return;
    }

    setRentedError(null);
    setAssetSyncError(null);
    setSavingRented(true);

    const qty = Math.max(1, Math.round(rentedForm.quantity));
    const days = Math.max(1, Math.round(rentedForm.rentalDays));
    const daily = Math.max(0, Math.round(rentedForm.dailyRentalPrice));
    const storeName =
      stores.find((s) => s.id === rentedForm.rentalStoreId)?.storeName ??
      rentedForm.storeNameSnapshot;

    const payload: Omit<TenantAssetItem, "id" | "createdAt" | "updatedAt"> & { id?: string } = {
      id: editingRentedId ?? undefined,
      tenantSlug: tenant.slug,
      ownershipType: "rented",
      assetName: rentedForm.assetName.trim(),
      category: "Sewa Alat",
      quantity: qty,
      assetCondition: "Baik",
      rentalStoreId: rentedForm.rentalStoreId || null,
      rentalStoreItemId: rentedForm.rentalStoreItemId || null,
      storeNameSnapshot: storeName,
      dailyRentalPrice: daily,
      rentalStartDate: rentedForm.rentalStartDate,
      rentalEndDate: rentedForm.rentalEndDate,
      rentalDays: days,
      totalRentalCost: daily * days * qty,
      rentalStatus: rentedForm.rentalStatus,
      notes: rentedForm.notes.trim(),
    };

    try {
      const targetId = editingRentedId ?? `local-${Date.now()}`;
      const localItem: TenantAssetItem = { ...payload, id: targetId };

      if (editingRentedId) {
        updateAssets((prev) => prev.map((a) => (a.id === editingRentedId ? localItem : a)));
      } else {
        updateAssets((prev) => [localItem, ...prev]);
      }

      const saved = await upsertTenantAssetToSupabase(payload);
      if (saved) {
        updateAssets((prev) => prev.map((a) => (a.id === targetId ? saved : a)));
      } else {
        setAssetSyncError("Catatan sewa disimpan lokal, namun gagal sinkron ke database.");
      }
      setRentedModalOpen(false);
    } catch {
      setAssetSyncError("Terjadi kesalahan saat menyimpan catatan sewa.");
    } finally {
      setSavingRented(false);
    }
  };

  const handleToggleRentalStatus = async (asset: TenantAssetItem) => {
    setAssetSyncError(null);
    const nextStatus: TenantAssetItem["rentalStatus"] =
      asset.rentalStatus === "Sedang Disewa" ? "Sudah Dikembalikan" : "Sedang Disewa";
    const updated: TenantAssetItem = { ...asset, rentalStatus: nextStatus };

    updateAssets((prev) => prev.map((a) => (a.id === asset.id ? updated : a)));
    const saved = await upsertTenantAssetToSupabase(updated);
    if (saved) {
      updateAssets((prev) => prev.map((a) => (a.id === asset.id ? saved : a)));
    } else {
      setAssetSyncError("Status sewa diubah lokal, namun gagal sinkron ke database.");
    }
  };

  const handleDeleteAsset = async (id: string) => {
    setAssetSyncError(null);
    updateAssets((prev) => prev.filter((a) => a.id !== id));
    const ok = await deleteTenantAssetFromSupabase(tenant.slug, id);
    if (!ok) {
      setAssetSyncError("Data aset dihapus lokal. Penghapusan di database tidak terkonfirmasi.");
    }
  };

  // ---------- Handlers: Database Toko Sewa ----------

  const openCreateStore = () => {
    setEditingStoreId(null);
    setStoreError(null);
    setStoreForm({ storeName: "", phone: "", address: "", notes: "" });
    setStoreModalOpen(true);
  };

  const openEditStore = (store: RentalStoreItem) => {
    setEditingStoreId(store.id);
    setStoreError(null);
    setStoreForm({
      storeName: store.storeName,
      phone: store.phone,
      address: store.address,
      notes: store.notes,
    });
    setStoreModalOpen(true);
  };

  const handleSaveStore = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = storeForm.storeName.trim();
    if (!cleanName) {
      setStoreError("Nama toko sewa wajib diisi.");
      return;
    }

    const duplicate = stores.some(
      (s) =>
        s.id !== editingStoreId &&
        s.storeName.trim().toLowerCase() === cleanName.toLowerCase()
    );
    if (duplicate) {
      setStoreError("Nama toko tersebut sudah terdaftar.");
      return;
    }

    setStoreError(null);
    setStoreSyncError(null);
    setSavingStore(true);

    const payload: Omit<RentalStoreItem, "id" | "createdAt" | "updatedAt"> & { id?: string } = {
      id: editingStoreId ?? undefined,
      tenantSlug: tenant.slug,
      storeName: cleanName,
      phone: storeForm.phone.trim(),
      address: storeForm.address.trim(),
      notes: storeForm.notes.trim(),
    };

    try {
      const targetId = editingStoreId ?? `local-${Date.now()}`;
      const localItem: RentalStoreItem = { ...payload, id: targetId };

      if (editingStoreId) {
        updateStores((prev) => prev.map((s) => (s.id === editingStoreId ? localItem : s)));
      } else {
        updateStores((prev) => [...prev, localItem]);
      }

      const saved = await upsertRentalStoreToSupabase(payload);
      if (saved) {
        updateStores((prev) => prev.map((s) => (s.id === targetId ? saved : s)));
        if (selectedStoreFilter === targetId) {
          setSelectedStoreFilter(saved.id);
        }
      } else {
        setStoreSyncError("Toko disimpan lokal, namun gagal sinkron ke database.");
      }
      setStoreModalOpen(false);
    } catch {
      setStoreSyncError("Terjadi kesalahan saat menyimpan toko sewa.");
    } finally {
      setSavingStore(false);
    }
  };

  const handleDeleteStore = async (storeId: string) => {
    setStoreSyncError(null);
    updateStores((prev) => prev.filter((s) => s.id !== storeId));
    updateCatalogItems((prev) => prev.filter((item) => item.storeId !== storeId));
    if (selectedStoreFilter === storeId) {
      setSelectedStoreFilter("all");
    }
    const ok = await deleteRentalStoreFromSupabase(tenant.slug, storeId);
    if (!ok) {
      setStoreSyncError("Toko dihapus lokal. Penghapusan di database tidak terkonfirmasi.");
    }
  };

  // ---------- Handlers: Katalog Barang Toko Sewa ----------

  const openCreateCatalogItem = (presetStoreId?: string) => {
    const defaultStoreId = presetStoreId || stores[0]?.id || "";
    setEditingCatalogId(null);
    setCatalogError(null);
    setCatalogForm({
      storeId: defaultStoreId,
      itemName: "",
      dailyPrice: 0,
      notes: "",
    });
    setCatalogModalOpen(true);
  };

  const openEditCatalogItem = (item: RentalStoreCatalogItem) => {
    setEditingCatalogId(item.id);
    setCatalogError(null);
    setCatalogForm({
      storeId: item.storeId,
      itemName: item.itemName,
      dailyPrice: item.dailyPrice,
      notes: item.notes,
    });
    setCatalogModalOpen(true);
  };

  const handleSaveCatalogItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catalogForm.storeId) {
      setCatalogError("Pilih toko sewa terlebih dahulu.");
      return;
    }
    if (catalogForm.storeId.startsWith("local-")) {
      setCatalogError("Toko belum tersinkron ke database. Periksa koneksi database lalu coba lagi.");
      return;
    }
    const cleanName = catalogForm.itemName.trim();
    if (!cleanName) {
      setCatalogError("Nama barang wajib diisi.");
      return;
    }

    const duplicate = catalogItems.some(
      (i) =>
        i.id !== editingCatalogId &&
        i.storeId === catalogForm.storeId &&
        i.itemName.trim().toLowerCase() === cleanName.toLowerCase()
    );
    if (duplicate) {
      setCatalogError("Barang dengan nama tersebut sudah ada di toko ini.");
      return;
    }

    setCatalogError(null);
    setCatalogSyncError(null);
    setSavingCatalog(true);

    const payload: Omit<RentalStoreCatalogItem, "id" | "createdAt" | "updatedAt"> & {
      id?: string;
    } = {
      id: editingCatalogId ?? undefined,
      tenantSlug: tenant.slug,
      storeId: catalogForm.storeId,
      itemName: cleanName,
      dailyPrice: Math.max(0, Math.round(catalogForm.dailyPrice)),
      notes: catalogForm.notes.trim(),
    };

    try {
      const targetId = editingCatalogId ?? `local-${Date.now()}`;
      const localItem: RentalStoreCatalogItem = { ...payload, id: targetId };

      if (editingCatalogId) {
        updateCatalogItems((prev) =>
          prev.map((i) => (i.id === editingCatalogId ? localItem : i))
        );
      } else {
        updateCatalogItems((prev) => [...prev, localItem]);
      }

      const saved = await upsertRentalStoreItemToSupabase(payload);
      if (saved) {
        updateCatalogItems((prev) =>
          prev.map((i) => (i.id === targetId ? saved : i))
        );
      } else {
        setCatalogSyncError("Barang disimpan lokal, namun gagal sinkron ke database.");
      }
      setCatalogModalOpen(false);
    } catch {
      setCatalogSyncError("Terjadi kesalahan saat menyimpan barang katalog.");
    } finally {
      setSavingCatalog(false);
    }
  };

  const handleDeleteCatalogItem = async (id: string) => {
    setCatalogSyncError(null);
    updateCatalogItems((prev) => prev.filter((i) => i.id !== id));
    const ok = await deleteRentalStoreItemFromSupabase(tenant.slug, id);
    if (!ok) {
      setCatalogSyncError("Barang dihapus lokal. Penghapusan di database tidak terkonfirmasi.");
    }
  };

  const combinedSyncError = assetSyncError || storeSyncError || catalogSyncError;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Aset &amp; Sewa Alat
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Catat inventaris aset milik sendiri, barang yang sedang disewa, serta database katalog harga per toko sewa.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="gap-1.5">
            <Package className="h-3.5 w-3.5 text-primary" />
            {totalOwnedUnits} Unit Dimiliki
          </Badge>
          <Badge variant="outline" className="gap-1.5 border-red-200 text-red-700">
            <CalendarRange className="h-3.5 w-3.5" />
            {activeRentals.length} Sedang Disewa
          </Badge>
          <Badge variant="outline" className="gap-1.5">
            <Store className="h-3.5 w-3.5 text-primary" />
            {stores.length} Toko ({catalogItems.length} Barang)
          </Badge>
        </div>
      </div>

      {combinedSyncError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{combinedSyncError}</AlertDescription>
        </Alert>
      )}

      {/* KPI Ringkas */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">Total Aset Dimiliki</p>
            <p className="mt-1 text-2xl font-bold text-foreground">{totalOwnedUnits} Unit</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Dari {assets.filter((a) => a.ownershipType === "owned").length} jenis item terdaftar
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">Sewa Aktif Saat Ini</p>
            <p className="mt-1 text-2xl font-bold text-red-600">
              {activeRentals.length} Item
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Total biaya sewa aktif: {fmtIDR(activeRentalCostSum)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium text-muted-foreground">Database Toko Sewa</p>
            <p className="mt-1 text-2xl font-bold text-foreground">{stores.length} Toko</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {catalogItems.length} pilihan barang &amp; tarif harian siap pilih
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs Utama */}
      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as "owned" | "rented" | "stores")}
        className="space-y-4"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 md:w-fit">
            <TabsTrigger value="owned" className="gap-1.5">
              <Package className="h-4 w-4" />
              <span>Aset Dimiliki ({assets.filter((a) => a.ownershipType === "owned").length})</span>
            </TabsTrigger>
            <TabsTrigger value="rented" className="gap-1.5">
              <Boxes className="h-4 w-4" />
              <span>Sedang Disewa ({assets.filter((a) => a.ownershipType === "rented").length})</span>
            </TabsTrigger>
            <TabsTrigger value="stores" className="gap-1.5">
              <Store className="h-4 w-4" />
              <span>Database Toko Sewa ({stores.length})</span>
            </TabsTrigger>
          </TabsList>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Cari nama barang, toko, atau catatan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        {/* TAB 1: ASET DIMILIKI */}
        <TabsContent value="owned">
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-base">Daftar Aset Milik Sendiri</CardTitle>
                <CardDescription>
                  Catat peralatan dan perlengkapan yang dimiliki agar kesiapan alat sebelum liputan selalu terpantau.
                </CardDescription>
              </div>
              <Button onClick={openCreateOwned} className="w-full gap-2 sm:w-auto">
                <Plus className="h-4 w-4" />
                Tambah Aset Dimiliki
              </Button>
            </CardHeader>
            <CardContent>
              {ownedAssets.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
                  Belum ada catatan aset yang dimiliki. Klik <strong>Tambah Aset Dimiliki</strong> untuk mulai mencatat.
                </div>
              ) : (
                <>
                  {/* Mobile & Portrait iPad Card View */}
                  <div className="grid grid-cols-1 gap-3 md:hidden">
                    {ownedAssets.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-lg border border-border bg-card p-3.5 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-semibold text-foreground">{item.assetName}</p>
                            <p className="text-xs text-muted-foreground">
                              {item.category} · {item.quantity} Unit
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-foreground"
                              onClick={() => openEditOwned(item)}
                              aria-label={`Edit aset ${item.assetName}`}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-red-600"
                              onClick={() => void handleDeleteAsset(item.id)}
                              aria-label={`Hapus aset ${item.assetName}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 text-xs">
                          <Badge variant="outline" className={CONDITION_BADGE_CLASS[item.assetCondition]}>
                            {item.assetCondition}
                          </Badge>
                        </div>

                        {item.notes && (
                          <p className="border-t border-border pt-2 text-xs text-muted-foreground">
                            {item.notes}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Desktop Table View */}
                  <div className="hidden md:block">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nama Aset</TableHead>
                          <TableHead>Kategori</TableHead>
                          <TableHead className="text-center">Qty</TableHead>
                          <TableHead>Kondisi</TableHead>
                          <TableHead>Keterangan</TableHead>
                          <TableHead className="w-[84px] text-right">Aksi</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {ownedAssets.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell className="font-medium text-foreground">
                              {item.assetName}
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                              {item.category}
                            </TableCell>
                            <TableCell className="text-center font-medium">
                              {item.quantity}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant="outline"
                                className={CONDITION_BADGE_CLASS[item.assetCondition]}
                              >
                                {item.assetCondition}
                              </Badge>
                            </TableCell>
                            <TableCell className="max-w-[260px] truncate text-xs text-muted-foreground">
                              {item.notes || "-"}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="inline-flex items-center justify-end gap-1">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-muted-foreground hover:text-foreground"
                                  onClick={() => openEditOwned(item)}
                                  aria-label={`Edit aset ${item.assetName}`}
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-muted-foreground hover:text-red-600"
                                  onClick={() => void handleDeleteAsset(item.id)}
                                  aria-label={`Hapus aset ${item.assetName}`}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 2: SEDANG DISEWA */}
        <TabsContent value="rented">
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-base">Daftar Barang Sedang Disewa</CardTitle>
                <CardDescription>
                  Pilih toko sewa lalu pilih barang yang hanya tersedia di toko tersebut; harga per hari dan total sewa terhitung otomatis.
                </CardDescription>
              </div>
              <Button onClick={openCreateRented} className="w-full gap-2 sm:w-auto">
                <Plus className="h-4 w-4" />
                Catat Sewa Barang
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {stores.length === 0 && (
                <div className="flex flex-col gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 sm:flex-row sm:items-center sm:justify-between">
                  <span>
                    Database Toko Sewa masih kosong. Tambahkan minimal 1 toko dan daftar barangnya terlebih dahulu.
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setActiveTab("stores")}
                    className="w-full shrink-0 border-amber-300 bg-white text-amber-900 hover:bg-amber-100 sm:w-auto"
                  >
                    Buka Database Toko Sewa
                  </Button>
                </div>
              )}

              {rentedAssets.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
                  Belum ada catatan barang sewaan. Klik <strong>Catat Sewa Barang</strong> untuk memilih toko dan barang sewa.
                </div>
              ) : (
                <>
                  {/* Mobile & Portrait iPad Card View */}
                  <div className="grid grid-cols-1 gap-3 md:hidden">
                    {rentedAssets.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-lg border border-border bg-card p-3.5 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-semibold text-foreground">{item.assetName}</p>
                            <p className="text-xs text-muted-foreground">
                              {item.storeNameSnapshot || "Toko tidak tercatat"}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-foreground"
                              onClick={() => openEditRented(item)}
                              aria-label={`Edit sewa ${item.assetName}`}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-red-600"
                              onClick={() => void handleDeleteAsset(item.id)}
                              aria-label={`Hapus sewa ${item.assetName}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-muted-foreground">Periode</span>
                            <p className="font-medium text-foreground">
                              {formatDateShort(item.rentalStartDate)} –{" "}
                              {formatDateShort(item.rentalEndDate)}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              {item.rentalDays} Hari · {item.quantity} Unit
                            </p>
                          </div>
                          <div className="text-right">
                            <span className="text-muted-foreground">
                              {fmtIDR(item.dailyRentalPrice)}/hari
                            </span>
                            <p className="font-bold text-primary">
                              {fmtIDR(item.totalRentalCost)}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5">
                          <button
                            type="button"
                            onClick={() => void handleToggleRentalStatus(item)}
                            title="Klik untuk ubah status pengembalian"
                          >
                            <Badge variant="outline" className={RENTAL_STATUS_CLASS[item.rentalStatus]}>
                              {item.rentalStatus}
                            </Badge>
                          </button>
                          {item.notes && (
                            <span className="truncate text-xs text-muted-foreground max-w-full">
                              {item.notes}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Desktop Table View */}
                  <div className="hidden md:block">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Barang &amp; Toko Sewa</TableHead>
                          <TableHead>Periode &amp; Qty</TableHead>
                          <TableHead className="text-right">Harga / Hari</TableHead>
                          <TableHead className="text-right">Total Biaya</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Keterangan</TableHead>
                          <TableHead className="w-[84px] text-right">Aksi</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {rentedAssets.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell>
                              <div className="font-medium text-foreground">{item.assetName}</div>
                              <div className="text-xs text-muted-foreground">
                                {item.storeNameSnapshot || "-"}
                              </div>
                            </TableCell>
                            <TableCell className="text-xs">
                              <div>
                                {formatDateShort(item.rentalStartDate)} –{" "}
                                {formatDateShort(item.rentalEndDate)}
                              </div>
                              <div className="text-muted-foreground">
                                {item.rentalDays} Hari · {item.quantity} Unit
                              </div>
                            </TableCell>
                            <TableCell className="text-right text-xs font-medium">
                              {fmtIDR(item.dailyRentalPrice)}
                            </TableCell>
                            <TableCell className="text-right font-semibold text-primary">
                              {fmtIDR(item.totalRentalCost)}
                            </TableCell>
                            <TableCell>
                              <button
                                type="button"
                                onClick={() => void handleToggleRentalStatus(item)}
                                title="Klik untuk ganti status"
                              >
                                <Badge variant="outline" className={RENTAL_STATUS_CLASS[item.rentalStatus]}>
                                  {item.rentalStatus}
                                </Badge>
                              </button>
                            </TableCell>
                            <TableCell className="max-w-[200px] truncate text-xs text-muted-foreground">
                              {item.notes || "-"}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="inline-flex items-center justify-end gap-1">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-muted-foreground hover:text-foreground"
                                  onClick={() => openEditRented(item)}
                                  aria-label={`Edit sewa ${item.assetName}`}
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-muted-foreground hover:text-red-600"
                                  onClick={() => void handleDeleteAsset(item.id)}
                                  aria-label={`Hapus sewa ${item.assetName}`}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 3: DATABASE TOKO SEWA */}
        <TabsContent value="stores" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-base">Database Toko Sewa &amp; Katalog Harga</CardTitle>
                <CardDescription>
                  Simpan nama toko, daftar barang, harga sewa per hari, dan keterangan khusus untuk dipakai otomatis di tab Sedang Disewa.
                </CardDescription>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  type="button"
                  variant="outline"
                  onClick={openCreateStore}
                  className="w-full gap-2 sm:w-auto"
                >
                  <Store className="h-4 w-4" />
                  Tambah Toko Sewa
                </Button>
                <Button
                  type="button"
                  onClick={() => openCreateCatalogItem()}
                  disabled={stores.length === 0}
                  className="w-full gap-2 sm:w-auto"
                >
                  <Plus className="h-4 w-4" />
                  Tambah Barang Toko
                </Button>
              </div>
            </CardHeader>

            {stores.length > 0 && (
              <CardContent className="pt-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant={selectedStoreFilter === "all" ? "default" : "outline"}
                    onClick={() => setSelectedStoreFilter("all")}
                  >
                    Semua Toko ({stores.length})
                  </Button>
                  {stores.map((s) => (
                    <Button
                      key={s.id}
                      type="button"
                      size="sm"
                      variant={selectedStoreFilter === s.id ? "default" : "outline"}
                      onClick={() => setSelectedStoreFilter(s.id)}
                    >
                      {s.storeName}
                    </Button>
                  ))}
                </div>
              </CardContent>
            )}
          </Card>

          {visibleStores.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-12 text-center text-sm text-muted-foreground">
                {stores.length === 0
                  ? "Belum ada toko sewa terdaftar. Klik Tambah Toko Sewa untuk membuat katalog toko pertama Anda."
                  : "Tidak ada toko atau barang yang cocok dengan filter pencarian."}
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {visibleStores.map((store) => {
                const itemsInStore = catalogItems.filter((i) => i.storeId === store.id);
                return (
                  <Card key={store.id}>
                    <CardHeader className="flex flex-col gap-3 border-b border-border/60 pb-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <CardTitle className="flex items-center gap-2 text-base">
                            <Store className="h-4 w-4 shrink-0 text-primary" />
                            <span>{store.storeName}</span>
                          </CardTitle>
                          <Badge variant="secondary">{itemsInStore.length} Barang</Badge>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                          {store.phone && (
                            <span className="inline-flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              {store.phone}
                            </span>
                          )}
                          {store.address && <span>{store.address}</span>}
                          {store.notes && <span>Catatan: {store.notes}</span>}
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => openCreateCatalogItem(store.id)}
                          className="h-8 gap-1.5 text-xs"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Tambah Barang
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          onClick={() => openEditStore(store)}
                          aria-label={`Edit toko ${store.storeName}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-red-600"
                          onClick={() => void handleDeleteStore(store.id)}
                          aria-label={`Hapus toko ${store.storeName}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardHeader>

                    <CardContent className="pt-4">
                      {itemsInStore.length === 0 ? (
                        <div className="rounded-lg border border-dashed border-border py-6 text-center text-xs text-muted-foreground">
                          Belum ada daftar barang di toko ini. Klik <strong>+ Tambah Barang</strong> di atas.
                        </div>
                      ) : (
                        <>
                          {/* Mobile & Portrait iPad Card View */}
                          <div className="grid grid-cols-1 gap-2.5 md:hidden">
                            {itemsInStore.map((item) => (
                              <div
                                key={item.id}
                                className="flex items-start justify-between gap-3 rounded-lg border border-border bg-muted/20 p-3"
                              >
                                <div className="min-w-0 space-y-1">
                                  <p className="font-semibold text-sm text-foreground">
                                    {item.itemName}
                                  </p>
                                  <p className="text-xs font-bold text-primary">
                                    {fmtIDR(item.dailyPrice)} / hari
                                  </p>
                                  {item.notes && (
                                    <p className="text-xs text-muted-foreground">{item.notes}</p>
                                  )}
                                </div>
                                <div className="flex shrink-0 items-center gap-1">
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-muted-foreground hover:text-foreground"
                                    onClick={() => openEditCatalogItem(item)}
                                    aria-label={`Edit barang ${item.itemName}`}
                                  >
                                    <Pencil className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-muted-foreground hover:text-red-600"
                                    onClick={() => void handleDeleteCatalogItem(item.id)}
                                    aria-label={`Hapus barang ${item.itemName}`}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Desktop Table View */}
                          <div className="hidden md:block">
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Nama Barang</TableHead>
                                  <TableHead className="text-right">Harga Sewa / Hari</TableHead>
                                  <TableHead>Keterangan</TableHead>
                                  <TableHead className="w-[84px] text-right">Aksi</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {itemsInStore.map((item) => (
                                  <TableRow key={item.id}>
                                    <TableCell className="font-medium text-foreground">
                                      {item.itemName}
                                    </TableCell>
                                    <TableCell className="text-right font-semibold text-primary">
                                      {fmtIDR(item.dailyPrice)}
                                    </TableCell>
                                    <TableCell className="text-xs text-muted-foreground">
                                      {item.notes || "-"}
                                    </TableCell>
                                    <TableCell className="text-right">
                                      <div className="inline-flex items-center justify-end gap-1">
                                        <Button
                                          type="button"
                                          variant="ghost"
                                          size="icon"
                                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                                          onClick={() => openEditCatalogItem(item)}
                                          aria-label={`Edit barang ${item.itemName}`}
                                        >
                                          <Pencil className="h-4 w-4" />
                                        </Button>
                                        <Button
                                          type="button"
                                          variant="ghost"
                                          size="icon"
                                          className="h-8 w-8 text-muted-foreground hover:text-red-600"
                                          onClick={() => void handleDeleteCatalogItem(item.id)}
                                          aria-label={`Hapus barang ${item.itemName}`}
                                        >
                                          <Trash2 className="h-4 w-4" />
                                        </Button>
                                      </div>
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </div>
                        </>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* MODAL 1: TAMBAH / EDIT ASET DIMILIKI */}
      <ResponsiveModal
        open={ownedModalOpen}
        onClose={() => setOwnedModalOpen(false)}
        title={editingOwnedId ? "Edit Aset Dimiliki" : "Tambah Aset Dimiliki"}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSaveOwned} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="owned-name">Nama Aset / Peralatan *</Label>
            <Input
              id="owned-name"
              placeholder={placeholders?.assetOwnedName ?? "Contoh: Nama Aset / Peralatan"}
              value={ownedForm.assetName}
              onChange={(e) => {
                setOwnedForm((prev) => ({ ...prev, assetName: e.target.value }));
                if (ownedError) setOwnedError(null);
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Kategori</Label>
              <Select
                value={ownedForm.category}
                onValueChange={(value) =>
                  setOwnedForm((prev) => ({ ...prev, category: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {assetCategories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="owned-qty">Jumlah (Qty)</Label>
              <Input
                id="owned-qty"
                type="number"
                min={1}
                step={1}
                value={ownedForm.quantity}
                onChange={(e) => {
                  const val = Math.max(1, Math.round(Number(e.target.value) || 1));
                  setOwnedForm((prev) => ({ ...prev, quantity: val }));
                }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Kondisi Aset</Label>
            <Select
              value={ownedForm.assetCondition}
              onValueChange={(value) =>
                setOwnedForm((prev) => ({
                  ...prev,
                  assetCondition: value as TenantAssetItem["assetCondition"],
                }))
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ASSET_CONDITIONS.map((cond) => (
                  <SelectItem key={cond} value={cond}>
                    {cond}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="owned-notes">Keterangan</Label>
            <Input
              id="owned-notes"
              placeholder={
                placeholders?.assetNotes ??
                "Catatan kondisi, nomor seri, atau keterangan tambahan"
              }
              value={ownedForm.notes}
              onChange={(e) =>
                setOwnedForm((prev) => ({ ...prev, notes: e.target.value }))
              }
            />
          </div>

          {ownedError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{ownedError}</AlertDescription>
            </Alert>
          )}

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => setOwnedModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={savingOwned}>
              {savingOwned ? "Menyimpan..." : editingOwnedId ? "Simpan Perubahan" : "Simpan Aset"}
            </Button>
          </div>
        </form>
      </ResponsiveModal>

      {/* MODAL 2: CATAT / EDIT SEDANG DISEWA (CASCADING TOKO -> BARANG & HARGA) */}
      <ResponsiveModal
        open={rentedModalOpen}
        onClose={() => setRentedModalOpen(false)}
        title={editingRentedId ? "Edit Barang Sewaan" : "Catat Barang Sedang Disewa"}
        subtitle="Pilih nama toko untuk memunculkan barang dan tarif sewa harian milik toko tersebut."
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSaveRented} className="space-y-4">
          {/* 1. Pilih Toko Sewa */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label>Nama Toko Sewa *</Label>
              <button
                type="button"
                onClick={() => {
                  setRentedModalOpen(false);
                  setActiveTab("stores");
                }}
                className="text-xs font-medium text-primary hover:underline"
              >
                Kelola Database Toko
              </button>
            </div>
            <Select
              value={rentedForm.rentalStoreId || undefined}
              onValueChange={handleSelectRentalStore}
            >
              <SelectTrigger>
                <SelectValue
                  placeholder={
                    stores.length === 0
                      ? "Belum ada toko sewa terdaftar"
                      : "Pilih nama toko sewa..."
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {stores.map((store) => (
                  <SelectItem key={store.id} value={store.id}>
                    {store.storeName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 2. Pilih Barang (Tersaring otomatis berdasarkan Toko yang dipilih) */}
          <div className="space-y-1.5">
            <Label>Nama Barang dari Toko Terpilih *</Label>
            <Select
              value={rentedForm.rentalStoreItemId || undefined}
              onValueChange={handleSelectRentalStoreItem}
              disabled={!rentedForm.rentalStoreId || itemsForSelectedStore.length === 0}
            >
              <SelectTrigger>
                <SelectValue
                  placeholder={
                    !rentedForm.rentalStoreId
                      ? "Pilih toko sewa terlebih dahulu"
                      : itemsForSelectedStore.length === 0
                        ? "Belum ada barang terdaftar di toko ini"
                        : "Pilih barang & tarif..."
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {itemsForSelectedStore.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.itemName} — {fmtIDR(item.dailyPrice)}/hari
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {rentedForm.rentalStoreId && itemsForSelectedStore.length === 0 && (
              <p className="text-xs text-amber-700">
                Toko ini belum memiliki daftar barang. Tambahkan dulu di tab{" "}
                <button
                  type="button"
                  onClick={() => {
                    const targetStoreId = rentedForm.rentalStoreId;
                    setRentedModalOpen(false);
                    setActiveTab("stores");
                    openCreateCatalogItem(targetStoreId);
                  }}
                  className="font-semibold underline"
                >
                  Database Toko Sewa
                </button>
                .
              </p>
            )}
          </div>

          {/* Highlight Harga Otomatis dari Katalog Toko */}
          {rentedForm.assetName && (
            <div className="rounded-lg border border-primary/25 bg-primary/5 p-3 text-xs space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                  {rentedForm.assetName}
                </span>
                <span className="font-bold text-primary">
                  {fmtIDR(rentedForm.dailyRentalPrice)} / hari
                </span>
              </div>
              {selectedCatalogItem?.notes && (
                <p className="text-muted-foreground">
                  Info barang: {selectedCatalogItem.notes}
                </p>
              )}
            </div>
          )}

          {/* 3. Tanggal & Durasi + Qty */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="rent-start">Tanggal Mulai Sewa *</Label>
              <DatePicker
                id="rent-start"
                value={rentedForm.rentalStartDate}
                onChange={(nextDate) => handleRentalDateChange("rentalStartDate", nextDate)}
                placeholder="Pilih tanggal mulai..."
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rent-end">Tanggal Kembali *</Label>
              <DatePicker
                id="rent-end"
                min={rentedForm.rentalStartDate || undefined}
                value={rentedForm.rentalEndDate}
                onChange={(nextDate) => handleRentalDateChange("rentalEndDate", nextDate)}
                placeholder="Pilih tanggal kembali..."
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="rent-qty">Jumlah (Qty)</Label>
              <Input
                id="rent-qty"
                type="number"
                min={1}
                step={1}
                value={rentedForm.quantity}
                onChange={(e) => {
                  const val = Math.max(1, Math.round(Number(e.target.value) || 1));
                  setRentedForm((prev) => ({ ...prev, quantity: val }));
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rent-days">Durasi (Hari)</Label>
              <Input
                id="rent-days"
                type="number"
                min={1}
                step={1}
                value={rentedForm.rentalDays}
                onChange={(e) => {
                  const val = Math.max(1, Math.round(Number(e.target.value) || 1));
                  setRentedForm((prev) => ({ ...prev, rentalDays: val }));
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Status Sewa</Label>
              <Select
                value={rentedForm.rentalStatus}
                onValueChange={(value) =>
                  setRentedForm((prev) => ({
                    ...prev,
                    rentalStatus: value as TenantAssetItem["rentalStatus"],
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {RENTAL_STATUSES.map((st) => (
                    <SelectItem key={st} value={st}>
                      {st}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Ringkasan Kalkulasi Otomatis */}
          <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-3.5 py-2.5 text-sm">
            <div className="text-xs text-muted-foreground">
              Total ({fmtIDR(rentedForm.dailyRentalPrice)} × {rentedForm.rentalDays} hari ×{" "}
              {rentedForm.quantity} unit)
            </div>
            <div className="text-base font-bold text-primary">
              {fmtIDR(estimatedRentalTotal)}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="rent-notes">Keterangan Tambahan</Label>
            <Input
              id="rent-notes"
              placeholder={
                placeholders?.assetNotes ??
                "Catatan kondisi, nomor seri, atau keterangan tambahan"
              }
              value={rentedForm.notes}
              onChange={(e) =>
                setRentedForm((prev) => ({ ...prev, notes: e.target.value }))
              }
            />
          </div>

          {rentedError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{rentedError}</AlertDescription>
            </Alert>
          )}

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => setRentedModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={savingRented}>
              {savingRented
                ? "Menyimpan..."
                : editingRentedId
                  ? "Simpan Perubahan"
                  : "Simpan Catatan Sewa"}
            </Button>
          </div>
        </form>
      </ResponsiveModal>

      {/* MODAL 3: TAMBAH / EDIT TOKO SEWA */}
      <ResponsiveModal
        open={storeModalOpen}
        onClose={() => setStoreModalOpen(false)}
        title={editingStoreId ? "Edit Toko Sewa" : "Tambah Toko Sewa"}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSaveStore} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="store-name">Nama Toko *</Label>
            <Input
              id="store-name"
              placeholder={placeholders?.assetStoreName ?? "Contoh: Nama Toko Sewa"}
              value={storeForm.storeName}
              onChange={(e) => {
                setStoreForm((prev) => ({ ...prev, storeName: e.target.value }));
                if (storeError) setStoreError(null);
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="store-phone">Kontak / WhatsApp</Label>
              <Input
                id="store-phone"
                placeholder="08xxxxxxxxxx"
                value={storeForm.phone}
                onChange={(e) =>
                  setStoreForm((prev) => ({ ...prev, phone: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="store-address">Alamat / Area</Label>
              <Input
                id="store-address"
                placeholder="Lokasi toko"
                value={storeForm.address}
                onChange={(e) =>
                  setStoreForm((prev) => ({ ...prev, address: e.target.value }))
                }
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="store-notes">Keterangan Toko</Label>
            <Input
              id="store-notes"
              placeholder="Syarat jaminan, jam buka/ambil, dsb."
              value={storeForm.notes}
              onChange={(e) =>
                setStoreForm((prev) => ({ ...prev, notes: e.target.value }))
              }
            />
          </div>

          {storeError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{storeError}</AlertDescription>
            </Alert>
          )}

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => setStoreModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={savingStore}>
              {savingStore ? "Menyimpan..." : editingStoreId ? "Simpan Perubahan" : "Simpan Toko"}
            </Button>
          </div>
        </form>
      </ResponsiveModal>

      {/* MODAL 4: TAMBAH / EDIT BARANG DI TOKO SEWA */}
      <ResponsiveModal
        open={catalogModalOpen}
        onClose={() => setCatalogModalOpen(false)}
        title={editingCatalogId ? "Edit Barang Toko Sewa" : "Tambah Barang ke Toko Sewa"}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSaveCatalogItem} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Nama Toko *</Label>
            <Select
              value={catalogForm.storeId || undefined}
              onValueChange={(value) => {
                setCatalogForm((prev) => ({ ...prev, storeId: value }));
                if (catalogError) setCatalogError(null);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Pilih toko sewa..." />
              </SelectTrigger>
              <SelectContent>
                {stores.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.storeName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="cat-item-name">Nama Barang *</Label>
              <Input
                id="cat-item-name"
                placeholder={placeholders?.assetStoreItemName ?? "Contoh: Nama Barang Sewaan"}
                value={catalogForm.itemName}
                onChange={(e) => {
                  setCatalogForm((prev) => ({ ...prev, itemName: e.target.value }));
                  if (catalogError) setCatalogError(null);
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cat-item-price">Harga Sewa / Hari (Rp) *</Label>
              <Input
                id="cat-item-price"
                type="number"
                min={0}
                step={5000}
                value={catalogForm.dailyPrice}
                onChange={(e) => {
                  const val = Math.max(0, Math.round(Number(e.target.value) || 0));
                  setCatalogForm((prev) => ({ ...prev, dailyPrice: val }));
                }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cat-item-notes">Keterangan Barang</Label>
            <Input
              id="cat-item-notes"
              placeholder="Kelengkapan paket, baterai cadangan, syarat sewa, dsb."
              value={catalogForm.notes}
              onChange={(e) =>
                setCatalogForm((prev) => ({ ...prev, notes: e.target.value }))
              }
            />
          </div>

          {catalogError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{catalogError}</AlertDescription>
            </Alert>
          )}

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => setCatalogModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={savingCatalog}>
              {savingCatalog
                ? "Menyimpan..."
                : editingCatalogId
                  ? "Simpan Perubahan"
                  : "Simpan Barang"}
            </Button>
          </div>
        </form>
      </ResponsiveModal>
    </div>
  );
}
