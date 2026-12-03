import * as React from "react";
import {
  AlertCircle,
  CheckCircle2,
  CheckSquare,
  ClipboardList,
  ExternalLink,
  MapPin,
  Music,
  Pencil,
  Plus,
  RotateCcw,
  Send,
  Square,
  Trash2,
  Users,
  Video,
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
import { useTenantCollection } from "@/hooks/useTenantCollection";
import {
  deleteClientBriefFromSupabase,
  fetchClientBriefsFromSupabase,
  upsertClientBriefToSupabase,
} from "@/lib/supabase";
import { cn } from "@/lib/utils";
import type {
  ClientBriefItem,
  MomentChecklistItem,
  TenantOperationsConfig,
  TenantProfile,
} from "@/types/knowledge";

function buildChecklistFromTradition(
  traditionType: string,
  config?: TenantOperationsConfig
): MomentChecklistItem[] {
  const templates = config?.traditionChecklists ?? {};
  const labels = templates[traditionType] ?? templates["Umum"] ?? [];
  return labels.map((label, idx) => ({
    id: `chk-${idx}-${Date.now()}`,
    label,
    checked: false,
  }));
}

export function ClientBriefView({
  tenant,
  operationsConfig,
}: {
  tenant: TenantProfile;
  operationsConfig?: TenantOperationsConfig;
}) {
  const serviceOptions = operationsConfig?.serviceCategories ?? ["Layanan Konten"];
  const traditionOptions = operationsConfig?.traditionTypes ?? ["Umum"];
  const transferOptions = operationsConfig?.transferMethods ?? ["Google Drive"];
  const maxRevisionsDefault = operationsConfig?.pricingDefaults.maxRevisions ?? 2;
  const placeholders = operationsConfig?.placeholders;

  const {
    items: briefs,
    updateItems: syncBriefs,
    syncError,
    setSyncError,
  } = useTenantCollection<ClientBriefItem>(
    tenant.slug,
    "portal_client_briefs",
    fetchClientBriefsFromSupabase
  );

  const [filterService, setFilterService] = React.useState<string>("ALL");
  const [modalBrief, setModalBrief] = React.useState<
    (Omit<ClientBriefItem, "id"> & { id?: string }) | null
  >(null);
  const [customChecklistInput, setCustomChecklistInput] = React.useState("");
  const [formError, setFormError] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);

  // Reset local filter & modal when switching tenant
  React.useEffect(() => {
    setFilterService("ALL");
    setModalBrief(null);
    setFormError(null);
    setCustomChecklistInput("");
  }, [tenant.slug]);

  const openNewModal = () => {
    const defaultTradition = traditionOptions[0] ?? "Umum";
    setFormError(null);
    setCustomChecklistInput("");
    setModalBrief({
      tenantSlug: tenant.slug,
      clientName: "",
      serviceType: serviceOptions[0] ?? "Layanan Konten",
      eventDate: new Date().toISOString().slice(0, 10),
      location: "",
      rundownUrl: "",
      rundownNotes: "",
      songReference: "",
      videoReference: "",
      vipList: "",
      traditionType: defaultTradition,
      momentChecklist: buildChecklistFromTradition(defaultTradition, operationsConfig),
      fastTransferMethod: transferOptions[0] ?? "Google Drive",
      fastTransferStatus: "Belum",
      revisionCount: 0,
      maxRevisions: maxRevisionsDefault,
      status: "Briefing",
    });
  };

  const openEditModal = (item: ClientBriefItem) => {
    setFormError(null);
    setCustomChecklistInput("");
    setModalBrief({ ...item });
  };

  const persistBriefUpdate = async (updated: ClientBriefItem) => {
    setSyncError(null);
    const prevId = updated.id;
    syncBriefs((prev) => prev.map((b) => (b.id === prevId ? updated : b)));

    const saved = await upsertClientBriefToSupabase(updated);
    if (saved) {
      syncBriefs((prev) =>
        prev.map((b) => (b.id === prevId || b.id === saved.id ? saved : b))
      );
    } else {
      setSyncError("Perubahan disimpan lokal, gagal sinkron ke server.");
    }
  };

  const handleSaveBrief = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalBrief || !modalBrief.clientName.trim()) {
      setFormError("Nama klien / acara wajib diisi.");
      return;
    }

    setIsSaving(true);
    setSyncError(null);
    try {
      const tempId = modalBrief.id ?? `local-${Date.now()}`;
      const optimistic: ClientBriefItem = {
        ...modalBrief,
        id: tempId,
        clientName: modalBrief.clientName.trim(),
        updatedAt: new Date().toISOString(),
      };

      syncBriefs((prev) => {
        const exists = prev.some((b) => b.id === tempId);
        if (exists) return prev.map((b) => (b.id === tempId ? optimistic : b));
        return [optimistic, ...prev];
      });
      setModalBrief(null);

      const saved = await upsertClientBriefToSupabase(modalBrief);
      if (saved) {
        syncBriefs((prev) =>
          prev.map((b) => (b.id === tempId || b.id === saved.id ? saved : b))
        );
      } else {
        setSyncError("Brief disimpan lokal, gagal sinkron ke server.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleChecklist = async (brief: ClientBriefItem, checkId: string) => {
    const updatedChecklist = brief.momentChecklist.map((c) =>
      c.id === checkId ? { ...c, checked: !c.checked } : c
    );
    await persistBriefUpdate({ ...brief, momentChecklist: updatedChecklist });
  };

  const handleIncrementRevision = async (brief: ClientBriefItem, delta: number) => {
    const nextCount = Math.max(0, Math.min(brief.maxRevisions, brief.revisionCount + delta));
    await persistBriefUpdate({ ...brief, revisionCount: nextCount });
  };

  const handleCycleTransferStatus = async (brief: ClientBriefItem) => {
    const order: ClientBriefItem["fastTransferStatus"][] = ["Belum", "Proses", "Terkirim"];
    const nextIdx = (order.indexOf(brief.fastTransferStatus) + 1) % order.length;
    await persistBriefUpdate({ ...brief, fastTransferStatus: order[nextIdx] });
  };

  const handleDeleteBrief = async (id: string) => {
    setSyncError(null);
    syncBriefs((prev) => prev.filter((b) => b.id !== id));
    const ok = await deleteClientBriefFromSupabase(tenant.slug, id);
    if (!ok) {
      setSyncError("Gagal menghapus brief dari server.");
    }
  };

  const handleAddChecklistItemToModal = () => {
    const label = customChecklistInput.trim();
    if (!label || !modalBrief) return;
    setModalBrief((prev) =>
      prev
        ? {
            ...prev,
            momentChecklist: [
              ...prev.momentChecklist,
              { id: `chk-${Date.now()}`, label, checked: false },
            ],
          }
        : null
    );
    setCustomChecklistInput("");
  };

  const handleRemoveChecklistItemFromModal = (id: string) => {
    setModalBrief((prev) =>
      prev
        ? {
            ...prev,
            momentChecklist: prev.momentChecklist.filter((c) => c.id !== id),
          }
        : null
    );
  };

  const visibleBriefs = React.useMemo(() => {
    if (filterService === "ALL") return briefs;
    return briefs.filter((b) => b.serviceType === filterService);
  }, [briefs, filterService]);

  const transferDoneCount = briefs.filter((b) => b.fastTransferStatus === "Terkirim").length;

  return (
    <div className="space-y-4 sm:space-y-6 pt-2 pb-12">
      {syncError && (
        <Alert variant="destructive" className="py-2.5 px-3">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <AlertDescription className="text-xs font-medium ml-1">
            {syncError}
          </AlertDescription>
        </Alert>
      )}

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-card border border-border p-4 sm:p-5 rounded-2xl shadow-xs">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="brand" className="gap-1 font-bold">
              <ClipboardList className="h-3 w-3" /> Brief Klien &amp; Checklist Momen
            </Badge>
            <span className="text-xs text-muted-foreground">
              Pra-Produksi, Pengiriman Cepat &amp; Batas Revisi Maks {maxRevisionsDefault}x
            </span>
          </div>
          <h2 className="text-lg sm:text-2xl font-extrabold tracking-tight mt-1 text-foreground">
            Manajemen Brief Klien &amp; Eksekusi Momen
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Catat rundown, referensi lagu/video, daftar VIP, checklist momen penting, status pengiriman file, dan kuota revisi klien.
          </p>
        </div>

        <Button
          size="sm"
          onClick={openNewModal}
          className="h-9 px-3.5 text-xs gap-1.5 font-bold cursor-pointer shrink-0 w-full sm:w-auto"
        >
          <Plus className="h-4 w-4" /> Tambah Brief Klien
        </Button>
      </div>

      {/* FILTER & SUMMARY */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-muted/30 border border-border/80 px-3 sm:px-4 py-3 rounded-xl">
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            size="sm"
            variant={filterService === "ALL" ? "default" : "outline"}
            onClick={() => setFilterService("ALL")}
            className="h-8 text-xs cursor-pointer"
          >
            Semua ({briefs.length})
          </Button>
          {serviceOptions.map((svc) => (
            <Button
              key={svc}
              size="sm"
              variant={filterService === svc ? "default" : "outline"}
              onClick={() => setFilterService(svc)}
              className="h-8 text-xs cursor-pointer"
            >
              {svc}
            </Button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold shrink-0">
          <Badge variant="success" className="gap-1">
            <Send className="h-3 w-3" /> File Terkirim: {transferDoneCount}/{briefs.length}
          </Badge>
        </div>
      </div>

      {/* BRIEF LIST */}
      {visibleBriefs.length === 0 ? (
        <Card className="p-8 sm:p-12 text-center space-y-3 border-dashed">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <ClipboardList className="h-6 w-6" />
          </div>
          <CardTitle className="text-lg font-extrabold">
            Belum Ada Brief Klien
          </CardTitle>
          <CardDescription className="text-xs sm:text-sm max-w-md mx-auto">
            Tambahkan brief klien baru untuk mencatat rundown acara, referensi lagu, daftar VIP, dan checklist momen penting.
          </CardDescription>
          <div className="pt-1">
            <Button size="sm" onClick={openNewModal} className="cursor-pointer gap-1.5">
              <Plus className="h-4 w-4" /> Buat Brief Pertama
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {visibleBriefs.map((brief) => {
            const doneChecks = brief.momentChecklist.filter((c) => c.checked).length;
            const totalChecks = brief.momentChecklist.length;
            return (
              <Card key={brief.id} className="border-border flex flex-col justify-between">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="brand" className="text-[10px]">
                          {brief.serviceType}
                        </Badge>
                        <Badge variant="outline" className="text-[10px]">
                          {brief.traditionType}
                        </Badge>
                        <Badge
                          variant={brief.status === "Selesai" ? "success" : "secondary"}
                          className="text-[10px]"
                        >
                          {brief.status}
                        </Badge>
                      </div>
                      <CardTitle className="text-base sm:text-lg font-extrabold truncate">
                        {brief.clientName}
                      </CardTitle>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        <span className="font-semibold text-foreground">{brief.eventDate}</span>
                        {brief.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3 shrink-0" /> {brief.location}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEditModal(brief)}
                        className="h-8 w-8 cursor-pointer"
                        title="Edit Brief"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteBrief(brief.id)}
                        className="h-8 w-8 text-muted-foreground hover:text-red-600 cursor-pointer"
                        title="Hapus Brief"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3 text-xs">
                  {/* METADATA BRIEF */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-muted/30 p-3 rounded-xl border border-border">
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-[10px] font-bold uppercase text-muted-foreground flex items-center gap-1">
                        <Music className="h-3 w-3 shrink-0" /> Referensi Lagu
                      </div>
                      <div className="font-medium text-foreground break-words">
                        {brief.songReference || "Belum diisi"}
                      </div>
                    </div>
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-[10px] font-bold uppercase text-muted-foreground flex items-center gap-1">
                        <Video className="h-3 w-3 shrink-0" /> Referensi Video
                      </div>
                      <div className="font-medium text-foreground break-words">
                        {brief.videoReference || "Belum diisi"}
                      </div>
                    </div>
                    {brief.vipList && (
                      <div className="sm:col-span-2 space-y-0.5 pt-1 border-t border-border/60">
                        <div className="text-[10px] font-bold uppercase text-muted-foreground flex items-center gap-1">
                          <Users className="h-3 w-3 shrink-0" /> Keluarga / VIP Wajib Direkam
                        </div>
                        <div className="font-medium text-foreground">{brief.vipList}</div>
                      </div>
                    )}
                    {(brief.rundownUrl || brief.rundownNotes) && (
                      <div className="sm:col-span-2 space-y-1 pt-1 border-t border-border/60">
                        <div className="text-[10px] font-bold uppercase text-muted-foreground">
                          Rundown Acara
                        </div>
                        {brief.rundownUrl && (
                          <a
                            href={brief.rundownUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-primary font-semibold hover:underline break-all"
                          >
                            <span>Buka Tautan Rundown</span>
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        )}
                        {brief.rundownNotes && (
                          <div className="text-muted-foreground whitespace-pre-line">
                            {brief.rundownNotes}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* CHECKLIST MOMEN */}
                  {totalChecks > 0 && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-bold">
                        <span>Checklist Momen Penting</span>
                        <span className="text-primary">
                          {doneChecks}/{totalChecks} Selesai
                        </span>
                      </div>
                      <div className="space-y-1 max-h-44 overflow-y-auto pr-1">
                        {brief.momentChecklist.map((chk) => (
                          <button
                            key={chk.id}
                            type="button"
                            onClick={() => handleToggleChecklist(brief, chk.id)}
                            className={cn(
                              "w-full flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors cursor-pointer",
                              chk.checked
                                ? "bg-emerald-50/60 border-emerald-200 text-emerald-950 line-through opacity-80"
                                : "bg-card border-border hover:bg-muted/50 text-foreground"
                            )}
                          >
                            {chk.checked ? (
                              <CheckSquare className="h-4 w-4 text-emerald-600 shrink-0" />
                            ) : (
                              <Square className="h-4 w-4 text-muted-foreground shrink-0" />
                            )}
                            <span>{chk.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* FAST TRANSFER & REVISION COUNTER */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                    <button
                      type="button"
                      onClick={() => handleCycleTransferStatus(brief)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/40 hover:bg-muted px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer"
                      title="Klik untuk ubah status pengiriman file"
                    >
                      <Send className="h-3 w-3 text-primary" />
                      <span>{brief.fastTransferMethod}:</span>
                      <Badge
                        variant={
                          brief.fastTransferStatus === "Terkirim"
                            ? "success"
                            : brief.fastTransferStatus === "Proses"
                              ? "warning"
                              : "secondary"
                        }
                        className="text-[10px] px-1.5 py-0"
                      >
                        {brief.fastTransferStatus}
                      </Badge>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-muted-foreground font-semibold">
                        Revisi:
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleIncrementRevision(brief, -1)}
                        disabled={brief.revisionCount <= 0}
                        className="h-8 w-8 p-0 text-xs cursor-pointer"
                      >
                        -
                      </Button>
                      <Badge
                        variant={
                          brief.revisionCount >= brief.maxRevisions ? "danger" : "outline"
                        }
                        className="text-[11px] font-bold tabular-nums px-2 py-1"
                      >
                        {brief.revisionCount} / {brief.maxRevisions}
                      </Badge>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleIncrementRevision(brief, 1)}
                        disabled={brief.revisionCount >= brief.maxRevisions}
                        className="h-8 w-8 p-0 text-xs cursor-pointer"
                      >
                        +
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* MODAL ADD / EDIT BRIEF */}
      <ResponsiveModal
        open={Boolean(modalBrief)}
        onClose={() => setModalBrief(null)}
        title={modalBrief?.id ? "Edit Brief Klien" : "Tambah Brief Klien Baru"}
        subtitle="Lengkapi rundown, referensi, tata cara/adat, dan metode pengiriman"
        maxWidthClass="max-w-2xl"
      >
        {modalBrief && (
          <form onSubmit={handleSaveBrief} className="space-y-4 text-xs">
            {formError && (
              <Alert variant="destructive" className="py-2 px-3">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <AlertDescription className="text-xs font-medium ml-1">
                  {formError}
                </AlertDescription>
              </Alert>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Nama Klien / Acara</Label>
                <Input
                  required
                  placeholder={placeholders?.briefClientName ?? "Masukkan nama klien / acara"}
                  value={modalBrief.clientName}
                  onChange={(e) => {
                    setFormError(null);
                    setModalBrief((p) => (p ? { ...p, clientName: e.target.value } : null));
                  }}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Kategori Layanan</Label>
                <Select
                  value={modalBrief.serviceType}
                  onValueChange={(val) =>
                    setModalBrief((p) => (p ? { ...p, serviceType: val } : null))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {serviceOptions.map((opt) => (
                      <SelectItem key={opt} value={opt}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Tanggal Acara</Label>
                <DatePicker
                  value={modalBrief.eventDate}
                  onChange={(nextDate) =>
                    setModalBrief((p) => (p ? { ...p, eventDate: nextDate } : null))
                  }
                  placeholder="Pilih tanggal acara..."
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Lokasi / Venue</Label>
                <Input
                  placeholder={placeholders?.briefLocation ?? "Masukkan lokasi acara"}
                  value={modalBrief.location}
                  onChange={(e) =>
                    setModalBrief((p) => (p ? { ...p, location: e.target.value } : null))
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Tata Cara / Adat</Label>
                <div className="flex gap-1.5">
                  <Select
                    value={modalBrief.traditionType}
                    onValueChange={(val) =>
                      setModalBrief((p) => {
                        if (!p) return null;
                        // Preserve existing checked progress when editing; only auto-load template if empty or untouched
                        const hasChecked = p.momentChecklist.some((c) => c.checked);
                        const shouldAutoReplace = !p.id || (!hasChecked && p.momentChecklist.length === 0);
                        return {
                          ...p,
                          traditionType: val,
                          momentChecklist: shouldAutoReplace
                            ? buildChecklistFromTradition(val, operationsConfig)
                            : p.momentChecklist,
                        };
                      })
                    }
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {traditionOptions.map((opt) => (
                        <SelectItem key={opt} value={opt}>
                          {opt}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setModalBrief((p) =>
                        p
                          ? {
                              ...p,
                              momentChecklist: buildChecklistFromTradition(
                                p.traditionType,
                                operationsConfig
                              ),
                            }
                          : null
                      )
                    }
                    title="Muat ulang checklist sesuai template tata cara"
                    className="shrink-0 h-9 px-2.5 text-[11px] gap-1 cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span className="hidden sm:inline">Template</span>
                  </Button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Metode Pengiriman File</Label>
                <Select
                  value={modalBrief.fastTransferMethod}
                  onValueChange={(val) =>
                    setModalBrief((p) => (p ? { ...p, fastTransferMethod: val } : null))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {transferOptions.map((opt) => (
                      <SelectItem key={opt} value={opt}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Referensi Lagu</Label>
                <Input
                  placeholder="Judul lagu / link audio"
                  value={modalBrief.songReference}
                  onChange={(e) =>
                    setModalBrief((p) => (p ? { ...p, songReference: e.target.value } : null))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Referensi Gaya Video</Label>
                <Input
                  placeholder="Link referensi video dari klien"
                  value={modalBrief.videoReference}
                  onChange={(e) =>
                    setModalBrief((p) => (p ? { ...p, videoReference: e.target.value } : null))
                  }
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <Label className="text-xs font-bold">
                  Daftar Keluarga / Orang Penting (VIP)
                </Label>
                <Input
                  placeholder={placeholders?.briefVipList ?? "Daftar orang penting acara"}
                  value={modalBrief.vipList}
                  onChange={(e) =>
                    setModalBrief((p) => (p ? { ...p, vipList: e.target.value } : null))
                  }
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <Label className="text-xs font-bold">Tautan Rundown (Opsional)</Label>
                <Input
                  type="url"
                  placeholder={placeholders?.briefRundownUrl ?? "https://..."}
                  value={modalBrief.rundownUrl}
                  onChange={(e) =>
                    setModalBrief((p) => (p ? { ...p, rundownUrl: e.target.value } : null))
                  }
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <Label className="text-xs font-bold">Catatan Rundown Acara</Label>
                <textarea
                  rows={3}
                  placeholder={placeholders?.briefRundownNotes ?? "Catatan urutan acara..."}
                  value={modalBrief.rundownNotes}
                  onChange={(e) =>
                    setModalBrief((p) => (p ? { ...p, rundownNotes: e.target.value } : null))
                  }
                  className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>

              {/* CUSTOM CHECKLIST ITEMS EDITOR */}
              <div className="sm:col-span-2 space-y-2 rounded-xl border border-border bg-muted/20 p-3">
                <Label className="text-xs font-bold">
                  Item Checklist Momen ({modalBrief.momentChecklist.length})
                </Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Tambah item checklist khusus..."
                    value={customChecklistInput}
                    onChange={(e) => setCustomChecklistInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddChecklistItemToModal();
                      }
                    }}
                    className="h-8 text-xs bg-card"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleAddChecklistItemToModal}
                    className="h-8 text-xs shrink-0 cursor-pointer"
                  >
                    + Tambah
                  </Button>
                </div>
                {modalBrief.momentChecklist.length > 0 && (
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {modalBrief.momentChecklist.map((chk) => (
                      <div
                        key={chk.id}
                        className="flex items-center justify-between gap-2 bg-card rounded-md border border-border px-2.5 py-1 text-xs"
                      >
                        <span className="truncate">{chk.label}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveChecklistItemFromModal(chk.id)}
                          className="text-muted-foreground hover:text-red-600 cursor-pointer shrink-0 p-0.5"
                          title="Hapus item checklist"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Status Pengerjaan</Label>
                <Select
                  value={modalBrief.status}
                  onValueChange={(val) =>
                    setModalBrief((p) =>
                      p ? { ...p, status: val as ClientBriefItem["status"] } : null
                    )
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Briefing">Briefing</SelectItem>
                    <SelectItem value="Siap Eksekusi">Siap Eksekusi</SelectItem>
                    <SelectItem value="Proses Edit">Proses Edit</SelectItem>
                    <SelectItem value="Selesai">Selesai</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Status Pengiriman File</Label>
                <Select
                  value={modalBrief.fastTransferStatus}
                  onValueChange={(val) =>
                    setModalBrief((p) =>
                      p
                        ? {
                            ...p,
                            fastTransferStatus: val as ClientBriefItem["fastTransferStatus"],
                          }
                        : null
                    )
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Belum">Belum</SelectItem>
                    <SelectItem value="Proses">Proses</SelectItem>
                    <SelectItem value="Terkirim">Terkirim</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border">
              <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                Batas revisi otomatis dikunci maks {modalBrief.maxRevisions}x
              </span>
              <div className="flex items-center gap-2 ml-auto">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setModalBrief(null)}
                  className="cursor-pointer"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={isSaving}
                  className="font-bold cursor-pointer"
                >
                  {isSaving ? "Menyimpan..." : "Simpan Brief"}
                </Button>
              </div>
            </div>
          </form>
        )}
      </ResponsiveModal>
    </div>
  );
}
