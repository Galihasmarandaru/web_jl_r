import * as React from "react";
import { AlertCircle, Calculator, Info, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { useTenantCollection } from "@/hooks/useTenantCollection";
import {
  deletePricingPackageFromSupabase,
  fetchPricingPackagesFromSupabase,
  upsertPricingPackageToSupabase,
} from "@/lib/supabase";
import type {
  PricingDefaultsConfig,
  PricingPackageItem,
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

interface PricingFormState {
  packageName: string;
  serviceType: string;
  durationHours: number;
  crewCount: number;
  deviceRentCost: number;
  transportCost: number;
  crewFeeTotal: number;
  editingCost: number;
  giftCost: number;
  marginPct: number;
  notes: string;
}

const FALLBACK_DEFAULTS: PricingDefaultsConfig = {
  defaultDurationHours: 6,
  defaultCrewCount: 1,
  defaultDeviceRent: 0,
  defaultTransportCost: 0,
  defaultCrewFeePerPerson: 0,
  defaultEditingCost: 0,
  defaultGiftCost: 0,
  defaultMarginPct: 30,
  maxRevisions: 2,
  deviceRentHint: "Isi 0 jika menggunakan perangkat pribadi",
};

function buildInitialForm(
  defaults: PricingDefaultsConfig,
  serviceCategories: string[]
): PricingFormState {
  return {
    packageName: "",
    serviceType: serviceCategories[0] ?? "Layanan Umum",
    durationHours: Math.max(0.5, defaults.defaultDurationHours),
    crewCount: Math.max(1, defaults.defaultCrewCount),
    deviceRentCost: Math.max(0, defaults.defaultDeviceRent),
    transportCost: Math.max(0, defaults.defaultTransportCost),
    crewFeeTotal: Math.max(0, defaults.defaultCrewFeePerPerson * Math.max(1, defaults.defaultCrewCount)),
    editingCost: Math.max(0, defaults.defaultEditingCost),
    giftCost: Math.max(0, defaults.defaultGiftCost),
    marginPct: Math.min(300, Math.max(0, defaults.defaultMarginPct)),
    notes: "",
  };
}

function parseNonNegativeNumber(raw: string): number {
  const num = Number(raw);
  if (!Number.isFinite(num) || num < 0) return 0;
  return num;
}

export function PricingCalculatorView({
  tenant,
  operationsConfig,
}: {
  tenant: TenantProfile;
  operationsConfig?: TenantOperationsConfig;
}) {
  const defaults = operationsConfig?.pricingDefaults ?? FALLBACK_DEFAULTS;
  const serviceCategories = operationsConfig?.serviceCategories ?? ["Layanan Umum"];
  const placeholders = operationsConfig?.placeholders;

  const {
    items: packages,
    updateItems: updatePackages,
    syncError,
    setSyncError,
  } = useTenantCollection<PricingPackageItem>(
    tenant.slug,
    "portal_pricing_packages",
    fetchPricingPackagesFromSupabase
  );

  const [form, setForm] = React.useState<PricingFormState>(() =>
    buildInitialForm(defaults, serviceCategories)
  );
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    setForm(buildInitialForm(defaults, serviceCategories));
    setEditingId(null);
    setFormError(null);
    // Reset only when switching tenant
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenant.slug]);

  const floorPrice = React.useMemo(
    () =>
      form.deviceRentCost +
      form.transportCost +
      form.crewFeeTotal +
      form.editingCost +
      form.giftCost,
    [
      form.deviceRentCost,
      form.transportCost,
      form.crewFeeTotal,
      form.editingCost,
      form.giftCost,
    ]
  );

  const recommendedPrice = React.useMemo(() => {
    const raw = floorPrice * (1 + form.marginPct / 100);
    return Math.ceil(raw / 10000) * 10000;
  }, [floorPrice, form.marginPct]);

  const estimatedProfit = React.useMemo(
    () => Math.max(0, recommendedPrice - floorPrice),
    [recommendedPrice, floorPrice]
  );

  const updateNumberField = (field: keyof PricingFormState, raw: string, max?: number) => {
    const val = parseNonNegativeNumber(raw);
    const bounded = max !== undefined ? Math.min(max, val) : val;
    setForm((prev) => ({ ...prev, [field]: bounded }));
  };

  const resetForm = () => {
    setForm(buildInitialForm(defaults, serviceCategories));
    setEditingId(null);
    setFormError(null);
  };

  const startEditPackage = (pkg: PricingPackageItem) => {
    setEditingId(pkg.id);
    setFormError(null);
    setForm({
      packageName: pkg.packageName,
      serviceType: pkg.serviceType,
      durationHours: Math.max(0.5, pkg.durationHours),
      crewCount: Math.max(1, pkg.crewCount),
      deviceRentCost: Math.max(0, pkg.deviceRentCost),
      transportCost: Math.max(0, pkg.transportCost),
      crewFeeTotal: Math.max(0, pkg.crewFeeTotal),
      editingCost: Math.max(0, pkg.editingCost),
      giftCost: Math.max(0, pkg.giftCost),
      marginPct: Math.min(300, Math.max(0, pkg.marginPct)),
      notes: pkg.notes,
    });
  };

  const handleSavePackage = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = form.packageName.trim();
    if (!cleanName) {
      setFormError("Nama paket wajib diisi sebelum disimpan.");
      return;
    }

    setFormError(null);
    setSyncError(null);
    setSaving(true);

    const normalizedDuration = Math.max(0.5, form.durationHours);
    const normalizedCrew = Math.max(1, Math.round(form.crewCount));
    const normalizedMargin = Math.min(300, Math.max(0, form.marginPct));
    const payload: Omit<PricingPackageItem, "id" | "createdAt" | "updatedAt"> & { id?: string } = {
      id: editingId ?? undefined,
      tenantSlug: tenant.slug,
      packageName: cleanName,
      serviceType: form.serviceType,
      durationHours: normalizedDuration,
      crewCount: normalizedCrew,
      deviceRentCost: form.deviceRentCost,
      transportCost: form.transportCost,
      crewFeeTotal: form.crewFeeTotal,
      editingCost: form.editingCost,
      giftCost: form.giftCost,
      marginPct: normalizedMargin,
      floorPrice,
      recommendedPrice,
      notes: form.notes.trim(),
    };

    try {
      const targetId = editingId ?? `local-${Date.now()}`;
      const localItem: PricingPackageItem = {
        ...payload,
        id: targetId,
      };

      if (editingId) {
        updatePackages((prev) => prev.map((item) => (item.id === editingId ? localItem : item)));
      } else {
        updatePackages((prev) => [localItem, ...prev]);
      }

      const saved = await upsertPricingPackageToSupabase(payload);
      if (saved) {
        updatePackages((prev) =>
          prev.map((item) => (item.id === targetId ? saved : item))
        );
      } else {
        setSyncError("Perubahan disimpan lokal, namun gagal sinkron ke database.");
      }

      resetForm();
    } catch {
      setSyncError("Terjadi kesalahan saat menyimpan paket ke database.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setSyncError(null);
    updatePackages((prev) => prev.filter((item) => item.id !== id));
    if (editingId === id) {
      resetForm();
    }
    const deleted = await deletePricingPackageFromSupabase(tenant.slug, id);
    if (!deleted) {
      setSyncError("Paket dihapus lokal. Penghapusan di database tidak terkonfirmasi.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Kalkulator HPP & Harga Paket
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Hitung batas modal minimum (Floor Price) per proyek agar penetapan harga tetap sehat dan terukur.
          </p>
        </div>
        <Badge variant="outline" className="w-fit gap-1.5 border-primary/30 text-primary">
          <Calculator className="h-3.5 w-3.5" />
          Batas Revisi Default: {defaults.maxRevisions}x
        </Badge>
      </div>

      {syncError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{syncError}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Form Kalkulator */}
        <Card className="xl:col-span-5">
          <CardHeader className="pb-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <CardTitle className="text-base">
                  {editingId ? "Edit Paket Tersimpan" : "Simulasi Komponen Biaya"}
                </CardTitle>
                <CardDescription>
                  {defaults.deviceRentHint}
                </CardDescription>
              </div>
              {editingId && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={resetForm}
                  className="h-8 gap-1 text-xs text-muted-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                  Batal Edit
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSavePackage} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="pkg-name">Nama Paket *</Label>
                <Input
                  id="pkg-name"
                  placeholder={placeholders?.pricingPackageName ?? "Contoh: Nama Paket Layanan"}
                  value={form.packageName}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, packageName: e.target.value }));
                    if (formError) setFormError(null);
                  }}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Jenis Layanan</Label>
                  <Select
                    value={form.serviceType}
                    onValueChange={(value) =>
                      setForm((prev) => ({ ...prev, serviceType: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {serviceCategories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="pkg-duration">Durasi (Jam)</Label>
                    <Input
                      id="pkg-duration"
                      type="number"
                      min={0.5}
                      step={0.5}
                      value={form.durationHours}
                      onChange={(e) => updateNumberField("durationHours", e.target.value)}
                      onBlur={() =>
                        setForm((prev) => ({
                          ...prev,
                          durationHours: Math.max(0.5, prev.durationHours),
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="pkg-crew">Kru</Label>
                    <Input
                      id="pkg-crew"
                      type="number"
                      min={1}
                      step={1}
                      value={form.crewCount}
                      onChange={(e) => {
                        const count = Math.max(1, Math.round(parseNonNegativeNumber(e.target.value) || 1));
                        setForm((prev) => ({
                          ...prev,
                          crewCount: count,
                          crewFeeTotal:
                            editingId || defaults.defaultCrewFeePerPerson === 0
                              ? prev.crewFeeTotal
                              : count * defaults.defaultCrewFeePerPerson,
                        }));
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="cost-device">Sewa Alat (Rp)</Label>
                  <Input
                    id="cost-device"
                    type="number"
                    min={0}
                    step={25000}
                    value={form.deviceRentCost}
                    onChange={(e) => updateNumberField("deviceRentCost", e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cost-transport">Transportasi & Akomodasi</Label>
                  <Input
                    id="cost-transport"
                    type="number"
                    min={0}
                    step={10000}
                    value={form.transportCost}
                    onChange={(e) => updateNumberField("transportCost", e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cost-crew">Total Fee Tim</Label>
                  <Input
                    id="cost-crew"
                    type="number"
                    min={0}
                    step={25000}
                    value={form.crewFeeTotal}
                    onChange={(e) => updateNumberField("crewFeeTotal", e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cost-editing">Biaya Editing / Revisi</Label>
                  <Input
                    id="cost-editing"
                    type="number"
                    min={0}
                    step={25000}
                    value={form.editingCost}
                    onChange={(e) => updateNumberField("editingCost", e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cost-gift">Bingkisan / Properti Tambahan</Label>
                  <Input
                    id="cost-gift"
                    type="number"
                    min={0}
                    step={10000}
                    value={form.giftCost}
                    onChange={(e) => updateNumberField("giftCost", e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cost-margin">Target Margin (%)</Label>
                  <Input
                    id="cost-margin"
                    type="number"
                    min={0}
                    max={300}
                    step={5}
                    value={form.marginPct}
                    onChange={(e) => updateNumberField("marginPct", e.target.value, 300)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="pkg-notes">Catatan Cakupan Paket</Label>
                <Input
                  id="pkg-notes"
                  placeholder={placeholders?.pricingPackageNotes ?? "Catatan cakupan layanan, revisi, & ketentuan..."}
                  value={form.notes}
                  onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
                />
              </div>

              {/* Ringkasan Hitungan */}
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-muted/30 p-3.5 sm:grid-cols-2">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Floor Price (Batas Bawah)
                  </p>
                  <p className="mt-1 text-lg font-bold text-foreground">{fmtIDR(floorPrice)}</p>
                  <p className="text-[11px] text-muted-foreground">Jangan jual di bawah angka ini</p>
                </div>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-primary">
                    Rekomendasi Harga Jual
                  </p>
                  <p className="mt-1 text-lg font-bold text-primary">{fmtIDR(recommendedPrice)}</p>
                  <p className="text-[11px] text-muted-foreground">
                    Estimasi laba bersih: {fmtIDR(estimatedProfit)}
                  </p>
                </div>
              </div>

              {formError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{formError}</AlertDescription>
                </Alert>
              )}

              <Button type="submit" disabled={saving} className="w-full gap-2">
                {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                {saving
                  ? "Menyimpan..."
                  : editingId
                    ? "Simpan Perubahan Paket"
                    : "Simpan Paket ke Daftar Harga"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Daftar Paket Tersimpan */}
        <Card className="xl:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-base">
              <span>Daftar Harga Paket Tersimpan</span>
              <Badge variant="secondary">{packages.length} Paket</Badge>
            </CardTitle>
            <CardDescription>
              Referensi cepat Floor Price saat negosiasi penawaran B2B maupun klien langsung.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-lg border border-border bg-muted/30 p-3 text-xs text-muted-foreground">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>
                Selisih antara <strong>Harga Jual</strong> dan <strong>Floor Price</strong> menjaga
                biaya operasional serta honor tim tetap sehat walaupun klien meminta penyesuaian ringan.
              </span>
            </div>

            {packages.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
                Belum ada paket tersimpan. Gunakan kalkulator untuk menyusun paket harga pertama Anda.
              </div>
            ) : (
              <>
                {/* Mobile & iPad Portrait Card View */}
                <div className="grid grid-cols-1 gap-3 md:hidden">
                  {packages.map((pkg) => (
                    <div
                      key={pkg.id}
                      className="rounded-lg border border-border bg-card p-3.5 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold text-foreground">{pkg.packageName}</p>
                          <p className="text-xs text-muted-foreground">
                            {pkg.serviceType} · {pkg.durationHours} Jam · {pkg.crewCount} Kru
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-foreground"
                            onClick={() => startEditPackage(pkg)}
                            aria-label={`Edit paket ${pkg.packageName}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-red-600"
                            onClick={() => void handleDelete(pkg.id)}
                            aria-label={`Hapus paket ${pkg.packageName}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      {pkg.notes && (
                        <p className="text-xs text-muted-foreground">{pkg.notes}</p>
                      )}
                      <div className="grid grid-cols-2 gap-2 border-t border-border pt-2.5 text-xs">
                        <div>
                          <span className="text-muted-foreground">Floor Price</span>
                          <p className="font-medium text-foreground">{fmtIDR(pkg.floorPrice)}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-muted-foreground">Jual (+{pkg.marginPct}%)</span>
                          <p className="font-bold text-primary">{fmtIDR(pkg.recommendedPrice)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop & iPad Landscape Table View */}
                <div className="hidden md:block">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Paket & Cakupan</TableHead>
                        <TableHead>Durasi / Kru</TableHead>
                        <TableHead className="text-right">Floor Price</TableHead>
                        <TableHead className="text-right">Harga Jual</TableHead>
                        <TableHead className="w-[84px] text-right">Aksi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {packages.map((pkg) => (
                        <TableRow key={pkg.id}>
                          <TableCell>
                            <div className="font-medium text-foreground">{pkg.packageName}</div>
                            <div className="text-xs text-muted-foreground">{pkg.serviceType}</div>
                            {pkg.notes && (
                              <div className="mt-0.5 text-xs text-muted-foreground">{pkg.notes}</div>
                            )}
                          </TableCell>
                          <TableCell className="text-xs">
                            <div>{pkg.durationHours} Jam</div>
                            <div className="text-muted-foreground">{pkg.crewCount} Kru</div>
                          </TableCell>
                          <TableCell className="text-right text-xs font-medium">
                            {fmtIDR(pkg.floorPrice)}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="font-semibold text-primary">
                              {fmtIDR(pkg.recommendedPrice)}
                            </div>
                            <div className="text-[11px] text-muted-foreground">
                              Margin {pkg.marginPct}%
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="inline-flex items-center justify-end gap-1">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-muted-foreground hover:text-foreground"
                                onClick={() => startEditPackage(pkg)}
                                aria-label={`Edit paket ${pkg.packageName}`}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-muted-foreground hover:text-red-600"
                                onClick={() => void handleDelete(pkg.id)}
                                aria-label={`Hapus paket ${pkg.packageName}`}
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
      </div>
    </div>
  );
}
