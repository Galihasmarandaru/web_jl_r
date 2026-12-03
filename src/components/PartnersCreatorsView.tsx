import * as React from "react";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Handshake,
  Pencil,
  Phone,
  Plus,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  deleteB2BPartnerFromSupabase,
  deleteTalentCreatorFromSupabase,
  fetchB2BPartnersFromSupabase,
  fetchTalentCreatorsFromSupabase,
  upsertB2BPartnerToSupabase,
  upsertTalentCreatorToSupabase,
} from "@/lib/supabase";
import type {
  B2BPartnerItem,
  TalentCreatorItem,
  TenantOperationsConfig,
  TenantProfile,
} from "@/types/knowledge";

const PROPOSAL_STATUS_ORDER: B2BPartnerItem["proposalStatus"][] = [
  "Belum Dikirim",
  "Proposal Terkirim",
  "Follow Up",
  "Mitra Aktif",
];

const PROPOSAL_STATUS_CLASS: Record<B2BPartnerItem["proposalStatus"], string> = {
  "Belum Dikirim": "bg-slate-100 text-slate-700 border-slate-200",
  "Proposal Terkirim": "bg-blue-100 text-blue-700 border-blue-200",
  "Follow Up": "bg-amber-100 text-amber-800 border-amber-200",
  "Mitra Aktif": "bg-emerald-100 text-emerald-800 border-emerald-200",
};

const CREATOR_STATUS_OPTIONS: TalentCreatorItem["status"][] = [
  "Aktif",
  "Cadangan",
  "Onboarding",
];

const CREATOR_STATUS_CLASS: Record<TalentCreatorItem["status"], string> = {
  Aktif: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Cadangan: "bg-amber-100 text-amber-800 border-amber-200",
  Onboarding: "bg-slate-100 text-slate-700 border-slate-200",
};

interface PartnerFormState {
  partnerName: string;
  category: string;
  contactPerson: string;
  phone: string;
  proposalStatus: B2BPartnerItem["proposalStatus"];
  notes: string;
}

interface CreatorFormState {
  creatorName: string;
  role: string;
  phone: string;
  gearOwned: string;
  qualityStandardPassed: boolean;
  status: TalentCreatorItem["status"];
  notes: string;
}

export function PartnersCreatorsView({
  tenant,
  operationsConfig,
}: {
  tenant: TenantProfile;
  operationsConfig?: TenantOperationsConfig;
}) {
  const partnerCategories = operationsConfig?.partnerCategories ?? ["Partner Bisnis"];
  const creatorRoles = operationsConfig?.creatorRoles ?? ["Kreator Konten"];
  const placeholders = operationsConfig?.placeholders;

  const {
    items: partners,
    updateItems: updatePartners,
    syncError: partnerSyncError,
    setSyncError: setPartnerSyncError,
  } = useTenantCollection<B2BPartnerItem>(
    tenant.slug,
    "portal_b2b_partners",
    fetchB2BPartnersFromSupabase
  );

  const {
    items: creators,
    updateItems: updateCreators,
    syncError: creatorSyncError,
    setSyncError: setCreatorSyncError,
  } = useTenantCollection<TalentCreatorItem>(
    tenant.slug,
    "portal_talent_creators",
    fetchTalentCreatorsFromSupabase
  );

  // Modal Mitra B2B
  const [partnerModalOpen, setPartnerModalOpen] = React.useState(false);
  const [editingPartnerId, setEditingPartnerId] = React.useState<string | null>(null);
  const [partnerForm, setPartnerForm] = React.useState<PartnerFormState>({
    partnerName: "",
    category: partnerCategories[0] ?? "Partner Bisnis",
    contactPerson: "",
    phone: "",
    proposalStatus: "Proposal Terkirim",
    notes: "",
  });
  const [partnerError, setPartnerError] = React.useState<string | null>(null);
  const [savingPartner, setSavingPartner] = React.useState(false);

  // Modal Kreator
  const [creatorModalOpen, setCreatorModalOpen] = React.useState(false);
  const [editingCreatorId, setEditingCreatorId] = React.useState<string | null>(null);
  const [creatorForm, setCreatorForm] = React.useState<CreatorFormState>({
    creatorName: "",
    role: creatorRoles[0] ?? "Kreator Konten",
    phone: "",
    gearOwned: "",
    qualityStandardPassed: false,
    status: "Aktif",
    notes: "",
  });
  const [creatorError, setCreatorError] = React.useState<string | null>(null);
  const [savingCreator, setSavingCreator] = React.useState(false);

  React.useEffect(() => {
    setPartnerModalOpen(false);
    setCreatorModalOpen(false);
    setEditingPartnerId(null);
    setEditingCreatorId(null);
    setPartnerError(null);
    setCreatorError(null);
  }, [tenant.slug]);

  const activePartnersCount = React.useMemo(
    () => partners.filter((p) => p.proposalStatus === "Mitra Aktif").length,
    [partners]
  );

  const verifiedCreatorsCount = React.useMemo(
    () => creators.filter((c) => c.qualityStandardPassed).length,
    [creators]
  );

  const openCreatePartner = () => {
    setEditingPartnerId(null);
    setPartnerError(null);
    setPartnerForm({
      partnerName: "",
      category: partnerCategories[0] ?? "Partner Bisnis",
      contactPerson: "",
      phone: "",
      proposalStatus: "Proposal Terkirim",
      notes: "",
    });
    setPartnerModalOpen(true);
  };

  const openEditPartner = (partner: B2BPartnerItem) => {
    setEditingPartnerId(partner.id);
    setPartnerError(null);
    setPartnerForm({
      partnerName: partner.partnerName,
      category: partner.category,
      contactPerson: partner.contactPerson,
      phone: partner.phone,
      proposalStatus: partner.proposalStatus,
      notes: partner.notes,
    });
    setPartnerModalOpen(true);
  };

  const openCreateCreator = () => {
    setEditingCreatorId(null);
    setCreatorError(null);
    setCreatorForm({
      creatorName: "",
      role: creatorRoles[0] ?? "Kreator Konten",
      phone: "",
      gearOwned: "",
      qualityStandardPassed: false,
      status: "Aktif",
      notes: "",
    });
    setCreatorModalOpen(true);
  };

  const openEditCreator = (creator: TalentCreatorItem) => {
    setEditingCreatorId(creator.id);
    setCreatorError(null);
    setCreatorForm({
      creatorName: creator.creatorName,
      role: creator.role,
      phone: creator.phone,
      gearOwned: creator.gearOwned,
      qualityStandardPassed: creator.qualityStandardPassed,
      status: creator.status,
      notes: creator.notes,
    });
    setCreatorModalOpen(true);
  };

  const handleSavePartner = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = partnerForm.partnerName.trim();
    if (!cleanName) {
      setPartnerError("Nama mitra wajib diisi.");
      return;
    }

    setPartnerError(null);
    setPartnerSyncError(null);
    setSavingPartner(true);

    const payload: Omit<B2BPartnerItem, "id" | "createdAt" | "updatedAt"> & { id?: string } = {
      id: editingPartnerId ?? undefined,
      tenantSlug: tenant.slug,
      partnerName: cleanName,
      category: partnerForm.category,
      contactPerson: partnerForm.contactPerson.trim(),
      phone: partnerForm.phone.trim(),
      proposalStatus: partnerForm.proposalStatus,
      notes: partnerForm.notes.trim(),
    };

    try {
      const targetId = editingPartnerId ?? `local-${Date.now()}`;
      const localItem: B2BPartnerItem = { ...payload, id: targetId };

      if (editingPartnerId) {
        updatePartners((prev) => prev.map((p) => (p.id === editingPartnerId ? localItem : p)));
      } else {
        updatePartners((prev) => [localItem, ...prev]);
      }

      const saved = await upsertB2BPartnerToSupabase(payload);
      if (saved) {
        updatePartners((prev) => prev.map((p) => (p.id === targetId ? saved : p)));
      } else {
        setPartnerSyncError("Data mitra disimpan lokal, namun gagal sinkron ke database.");
      }

      setPartnerModalOpen(false);
    } catch {
      setPartnerSyncError("Terjadi kesalahan saat menyimpan mitra B2B.");
    } finally {
      setSavingPartner(false);
    }
  };

  const handleCycleProposalStatus = async (partner: B2BPartnerItem) => {
    setPartnerSyncError(null);
    const nextIdx =
      (PROPOSAL_STATUS_ORDER.indexOf(partner.proposalStatus) + 1) %
      PROPOSAL_STATUS_ORDER.length;
    const updated: B2BPartnerItem = {
      ...partner,
      proposalStatus: PROPOSAL_STATUS_ORDER[nextIdx],
    };

    updatePartners((prev) => prev.map((p) => (p.id === partner.id ? updated : p)));
    const saved = await upsertB2BPartnerToSupabase(updated);
    if (saved) {
      updatePartners((prev) => prev.map((p) => (p.id === partner.id ? saved : p)));
    } else {
      setPartnerSyncError("Status mitra diubah lokal, namun gagal sinkron ke database.");
    }
  };

  const handleDeletePartner = async (id: string) => {
    setPartnerSyncError(null);
    updatePartners((prev) => prev.filter((p) => p.id !== id));
    const ok = await deleteB2BPartnerFromSupabase(tenant.slug, id);
    if (!ok) {
      setPartnerSyncError("Mitra dihapus lokal. Penghapusan di database tidak terkonfirmasi.");
    }
  };

  const handleSaveCreator = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = creatorForm.creatorName.trim();
    if (!cleanName) {
      setCreatorError("Nama kreator wajib diisi.");
      return;
    }

    setCreatorError(null);
    setCreatorSyncError(null);
    setSavingCreator(true);

    const payload: Omit<TalentCreatorItem, "id" | "createdAt" | "updatedAt"> & { id?: string } = {
      id: editingCreatorId ?? undefined,
      tenantSlug: tenant.slug,
      creatorName: cleanName,
      role: creatorForm.role,
      phone: creatorForm.phone.trim(),
      gearOwned: creatorForm.gearOwned.trim(),
      qualityStandardPassed: creatorForm.qualityStandardPassed,
      status: creatorForm.status,
      notes: creatorForm.notes.trim(),
    };

    try {
      const targetId = editingCreatorId ?? `local-${Date.now()}`;
      const localItem: TalentCreatorItem = { ...payload, id: targetId };

      if (editingCreatorId) {
        updateCreators((prev) => prev.map((c) => (c.id === editingCreatorId ? localItem : c)));
      } else {
        updateCreators((prev) => [localItem, ...prev]);
      }

      const saved = await upsertTalentCreatorToSupabase(payload);
      if (saved) {
        updateCreators((prev) => prev.map((c) => (c.id === targetId ? saved : c)));
      } else {
        setCreatorSyncError("Data kreator disimpan lokal, namun gagal sinkron ke database.");
      }

      setCreatorModalOpen(false);
    } catch {
      setCreatorSyncError("Terjadi kesalahan saat menyimpan data kreator.");
    } finally {
      setSavingCreator(false);
    }
  };

  const handleToggleQualityStandard = async (creator: TalentCreatorItem) => {
    setCreatorSyncError(null);
    const updated: TalentCreatorItem = {
      ...creator,
      qualityStandardPassed: !creator.qualityStandardPassed,
    };

    updateCreators((prev) => prev.map((c) => (c.id === creator.id ? updated : c)));
    const saved = await upsertTalentCreatorToSupabase(updated);
    if (saved) {
      updateCreators((prev) => prev.map((c) => (c.id === creator.id ? saved : c)));
    } else {
      setCreatorSyncError("Status kurasi diubah lokal, namun gagal sinkron ke database.");
    }
  };

  const handleDeleteCreator = async (id: string) => {
    setCreatorSyncError(null);
    updateCreators((prev) => prev.filter((c) => c.id !== id));
    const ok = await deleteTalentCreatorFromSupabase(tenant.slug, id);
    if (!ok) {
      setCreatorSyncError("Kreator dihapus lokal. Penghapusan di database tidak terkonfirmasi.");
    }
  };

  const syncError = partnerSyncError || creatorSyncError;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Mitra B2B & Talent Pool Kreator
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Kelola kerja sama mitra B2B, status pengiriman proposal, serta tim kreator eksekusi yang lolos standar kualitas.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="gap-1.5">
            <Handshake className="h-3.5 w-3.5 text-primary" />
            {activePartnersCount} Mitra Aktif
          </Badge>
          <Badge variant="outline" className="gap-1.5">
            <Users className="h-3.5 w-3.5 text-primary" />
            {verifiedCreatorsCount} Kreator Lolos Kurasi
          </Badge>
        </div>
      </div>

      {syncError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{syncError}</AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="partners" className="space-y-4">
        <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 sm:w-fit">
          <TabsTrigger value="partners" className="gap-2">
            <Building2 className="h-4 w-4" />
            <span>Mitra B2B ({partners.length})</span>
          </TabsTrigger>
          <TabsTrigger value="creators" className="gap-2">
            <Users className="h-4 w-4" />
            <span>Talent Pool Kreator ({creators.length})</span>
          </TabsTrigger>
        </TabsList>

        {/* Tab Mitra B2B */}
        <TabsContent value="partners">
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-base">Direktori Mitra B2B & Status Proposal</CardTitle>
                <CardDescription>
                  Klik badge status pada baris mitra untuk memajukan progres follow-up dengan cepat.
                </CardDescription>
              </div>
              <Button onClick={openCreatePartner} className="w-full gap-2 sm:w-auto">
                <Plus className="h-4 w-4" />
                Tambah Mitra B2B
              </Button>
            </CardHeader>
            <CardContent>
              {partners.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
                  Belum ada daftar mitra B2B. Klik <strong>Tambah Mitra B2B</strong> untuk mencatat prospek kolaborasi pertama.
                </div>
              ) : (
                <>
                  {/* Mobile Card View */}
                  <div className="grid grid-cols-1 gap-3 md:hidden">
                    {partners.map((p) => (
                      <div
                        key={p.id}
                        className="rounded-lg border border-border bg-card p-3.5 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-semibold text-foreground">{p.partnerName}</p>
                            <p className="text-xs text-muted-foreground">{p.category}</p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-foreground"
                              onClick={() => openEditPartner(p)}
                              aria-label={`Edit mitra ${p.partnerName}`}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-red-600"
                              onClick={() => void handleDeletePartner(p.id)}
                              aria-label={`Hapus mitra ${p.partnerName}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="space-y-0.5">
                            <p className="font-medium text-foreground">
                              {p.contactPerson || "PIC belum dicatat"}
                            </p>
                            {p.phone && (
                              <p className="inline-flex items-center gap-1 text-muted-foreground">
                                <Phone className="h-3 w-3" />
                                {p.phone}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleCycleProposalStatus(p)}
                            title="Klik untuk ubah status proposal"
                          >
                            <Badge variant="outline" className={PROPOSAL_STATUS_CLASS[p.proposalStatus]}>
                              {p.proposalStatus}
                            </Badge>
                          </button>
                        </div>

                        {p.notes && (
                          <p className="border-t border-border pt-2 text-xs text-muted-foreground">
                            {p.notes}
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
                          <TableHead>Nama Mitra</TableHead>
                          <TableHead>Kategori</TableHead>
                          <TableHead>PIC & Kontak</TableHead>
                          <TableHead>Status Proposal</TableHead>
                          <TableHead>Catatan</TableHead>
                          <TableHead className="w-[84px] text-right">Aksi</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {partners.map((p) => (
                          <TableRow key={p.id}>
                            <TableCell className="font-medium text-foreground">{p.partnerName}</TableCell>
                            <TableCell className="text-xs text-muted-foreground">{p.category}</TableCell>
                            <TableCell className="text-xs">
                              <div className="font-medium">{p.contactPerson || "-"}</div>
                              {p.phone && (
                                <div className="flex items-center gap-1 text-muted-foreground">
                                  <Phone className="h-3 w-3" />
                                  {p.phone}
                                </div>
                              )}
                            </TableCell>
                            <TableCell>
                              <button
                                type="button"
                                onClick={() => void handleCycleProposalStatus(p)}
                                title="Klik untuk ganti status"
                              >
                                <Badge variant="outline" className={PROPOSAL_STATUS_CLASS[p.proposalStatus]}>
                                  {p.proposalStatus}
                                </Badge>
                              </button>
                            </TableCell>
                            <TableCell className="max-w-[220px] truncate text-xs text-muted-foreground">
                              {p.notes || "-"}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="inline-flex items-center justify-end gap-1">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-muted-foreground hover:text-foreground"
                                  onClick={() => openEditPartner(p)}
                                  aria-label={`Edit mitra ${p.partnerName}`}
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-muted-foreground hover:text-red-600"
                                  onClick={() => void handleDeletePartner(p.id)}
                                  aria-label={`Hapus mitra ${p.partnerName}`}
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

        {/* Tab Talent Pool Kreator */}
        <TabsContent value="creators">
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-base">Database Kreator Cadangan & Tim Lapangan</CardTitle>
                <CardDescription>
                  Catat spesifikasi perangkat, peran, serta status kelolosan standar kualitas agar tim siap didelegasikan.
                </CardDescription>
              </div>
              <Button onClick={openCreateCreator} className="w-full gap-2 sm:w-auto">
                <UserPlus className="h-4 w-4" />
                Tambah Kreator
              </Button>
            </CardHeader>
            <CardContent>
              {creators.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
                  Belum ada data talent kreator. Klik <strong>Tambah Kreator</strong> untuk membangun tim pelaksana & cadangan.
                </div>
              ) : (
                <>
                  {/* Mobile Card View */}
                  <div className="grid grid-cols-1 gap-3 md:hidden">
                    {creators.map((c) => (
                      <div
                        key={c.id}
                        className="rounded-lg border border-border bg-card p-3.5 space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-semibold text-foreground">{c.creatorName}</p>
                            <p className="text-xs text-muted-foreground">
                              {c.role} {c.phone ? `· ${c.phone}` : ""}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-foreground"
                              onClick={() => openEditCreator(c)}
                              aria-label={`Edit kreator ${c.creatorName}`}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-red-600"
                              onClick={() => void handleDeleteCreator(c.id)}
                              aria-label={`Hapus kreator ${c.creatorName}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        {c.gearOwned && (
                          <p className="text-xs text-muted-foreground">
                            <strong className="text-foreground">Gear:</strong> {c.gearOwned}
                          </p>
                        )}
                        {c.notes && (
                          <p className="text-xs text-muted-foreground">{c.notes}</p>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5">
                          <Badge variant="outline" className={CREATOR_STATUS_CLASS[c.status]}>
                            {c.status}
                          </Badge>
                          <button
                            type="button"
                            onClick={() => void handleToggleQualityStandard(c)}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
                              c.qualityStandardPassed
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                : "border-amber-200 bg-amber-50 text-amber-800"
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {c.qualityStandardPassed ? "Lolos Standar" : "Perlu Uji"}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Desktop Table View */}
                  <div className="hidden md:block">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nama Kreator</TableHead>
                          <TableHead>Peran</TableHead>
                          <TableHead>Perangkat (Gear)</TableHead>
                          <TableHead>Standar Kualitas</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="w-[84px] text-right">Aksi</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {creators.map((c) => (
                          <TableRow key={c.id}>
                            <TableCell>
                              <div className="font-medium text-foreground">{c.creatorName}</div>
                              {c.phone && <div className="text-xs text-muted-foreground">{c.phone}</div>}
                            </TableCell>
                            <TableCell className="text-xs">{c.role}</TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                              <div>{c.gearOwned || "-"}</div>
                              {c.notes && <div className="mt-0.5 truncate max-w-[200px]">{c.notes}</div>}
                            </TableCell>
                            <TableCell>
                              <button
                                type="button"
                                onClick={() => void handleToggleQualityStandard(c)}
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                                  c.qualityStandardPassed
                                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                    : "border-amber-200 bg-amber-50 text-amber-800"
                                }`}
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                {c.qualityStandardPassed ? "Lolos Standar" : "Perlu Uji"}
                              </button>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className={CREATOR_STATUS_CLASS[c.status]}>
                                {c.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="inline-flex items-center justify-end gap-1">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-muted-foreground hover:text-foreground"
                                  onClick={() => openEditCreator(c)}
                                  aria-label={`Edit kreator ${c.creatorName}`}
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-muted-foreground hover:text-red-600"
                                  onClick={() => void handleDeleteCreator(c.id)}
                                  aria-label={`Hapus kreator ${c.creatorName}`}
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
      </Tabs>

      {/* Modal Tambah / Edit Mitra B2B */}
      <ResponsiveModal
        open={partnerModalOpen}
        onClose={() => setPartnerModalOpen(false)}
        title={editingPartnerId ? "Edit Mitra B2B" : "Tambah Mitra B2B"}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSavePartner} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="partner-name">Nama Mitra / Perusahaan *</Label>
            <Input
              id="partner-name"
              placeholder={placeholders?.partnerName ?? "Contoh: Nama Mitra / Instansi"}
              value={partnerForm.partnerName}
              onChange={(e) => {
                setPartnerForm((prev) => ({ ...prev, partnerName: e.target.value }));
                if (partnerError) setPartnerError(null);
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Kategori Mitra</Label>
              <Select
                value={partnerForm.category}
                onValueChange={(value) =>
                  setPartnerForm((prev) => ({ ...prev, category: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {partnerCategories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Status Proposal</Label>
              <Select
                value={partnerForm.proposalStatus}
                onValueChange={(value) =>
                  setPartnerForm((prev) => ({
                    ...prev,
                    proposalStatus: value as B2BPartnerItem["proposalStatus"],
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PROPOSAL_STATUS_ORDER.map((statusOption) => (
                    <SelectItem key={statusOption} value={statusOption}>
                      {statusOption}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="partner-pic">Nama PIC</Label>
              <Input
                id="partner-pic"
                placeholder="Nama kontak"
                value={partnerForm.contactPerson}
                onChange={(e) =>
                  setPartnerForm((prev) => ({ ...prev, contactPerson: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="partner-phone">Nomor WhatsApp / Telepon</Label>
              <Input
                id="partner-phone"
                placeholder="08xxxxxxxxxx"
                value={partnerForm.phone}
                onChange={(e) =>
                  setPartnerForm((prev) => ({ ...prev, phone: e.target.value }))
                }
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="partner-notes">Catatan Skema Kerja Sama / Follow-Up</Label>
            <Input
              id="partner-notes"
              placeholder={placeholders?.partnerNotes ?? "Catatan skema referral atau follow-up"}
              value={partnerForm.notes}
              onChange={(e) =>
                setPartnerForm((prev) => ({ ...prev, notes: e.target.value }))
              }
            />
          </div>

          {partnerError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{partnerError}</AlertDescription>
            </Alert>
          )}

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => setPartnerModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={savingPartner}>
              {savingPartner ? "Menyimpan..." : editingPartnerId ? "Simpan Perubahan" : "Simpan Mitra"}
            </Button>
          </div>
        </form>
      </ResponsiveModal>

      {/* Modal Tambah / Edit Kreator */}
      <ResponsiveModal
        open={creatorModalOpen}
        onClose={() => setCreatorModalOpen(false)}
        title={editingCreatorId ? "Edit Talent Kreator" : "Tambah Talent Kreator"}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSaveCreator} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="creator-name">Nama Kreator *</Label>
              <Input
                id="creator-name"
                placeholder={placeholders?.creatorName ?? "Contoh: Nama Lengkap"}
                value={creatorForm.creatorName}
                onChange={(e) => {
                  setCreatorForm((prev) => ({ ...prev, creatorName: e.target.value }));
                  if (creatorError) setCreatorError(null);
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Peran Utama</Label>
              <Select
                value={creatorForm.role}
                onValueChange={(value) =>
                  setCreatorForm((prev) => ({ ...prev, role: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {creatorRoles.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="creator-phone">Nomor WhatsApp</Label>
              <Input
                id="creator-phone"
                placeholder="08xxxxxxxxxx"
                value={creatorForm.phone}
                onChange={(e) =>
                  setCreatorForm((prev) => ({ ...prev, phone: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>Status Ketersediaan</Label>
              <Select
                value={creatorForm.status}
                onValueChange={(value) =>
                  setCreatorForm((prev) => ({
                    ...prev,
                    status: value as TalentCreatorItem["status"],
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CREATOR_STATUS_OPTIONS.map((statusOption) => (
                    <SelectItem key={statusOption} value={statusOption}>
                      {statusOption}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="creator-gear">Perangkat yang Dimiliki (Gear)</Label>
            <Input
              id="creator-gear"
              placeholder={placeholders?.creatorGear ?? "Daftar perangkat kamera/penunjang"}
              value={creatorForm.gearOwned}
              onChange={(e) =>
                setCreatorForm((prev) => ({ ...prev, gearOwned: e.target.value }))
              }
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="creator-notes">Catatan Keahlian / Portofolio</Label>
            <Input
              id="creator-notes"
              placeholder={placeholders?.creatorNotes ?? "Catatan spesialisasi atau pengalaman"}
              value={creatorForm.notes}
              onChange={(e) =>
                setCreatorForm((prev) => ({ ...prev, notes: e.target.value }))
              }
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border bg-muted/20 p-3 text-sm">
            <input
              type="checkbox"
              checked={creatorForm.qualityStandardPassed}
              onChange={(e) =>
                setCreatorForm((prev) => ({
                  ...prev,
                  qualityStandardPassed: e.target.checked,
                }))
              }
              className="h-4 w-4 accent-primary"
            />
            <span>Sudah lolos uji standar kualitas & siap terjun mandiri</span>
          </label>

          {creatorError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{creatorError}</AlertDescription>
            </Alert>
          )}

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => setCreatorModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={savingCreator}>
              {savingCreator ? "Menyimpan..." : editingCreatorId ? "Simpan Perubahan" : "Simpan Kreator"}
            </Button>
          </div>
        </form>
      </ResponsiveModal>
    </div>
  );
}
