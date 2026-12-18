import * as React from "react";
import {
  AlertCircle,
  Calendar as CalendarIcon,
  Check,
  Clock,
  Copy,
  Eye,
  Lightbulb,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { SiInstagram, SiTiktok } from "react-icons/si";
import {
  ContentIdeaFormModal,
  type ContentIdeaFormState,
  createInitialIdeaFormState,
} from "@/components/ContentIdeaFormModal";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ResponsiveModal } from "@/components/ui/ResponsiveModal";
import { useTenantCollection } from "@/hooks/useTenantCollection";
import {
  formatMonthKey,
  formatMonthLabel,
  mergeTenantContentIdeas,
  resolveIdeaTargetMonth,
} from "@/lib/contentIdeasMerge";
import { loadTenantSchedule, saveTenantSchedule } from "@/lib/knowledgeLoader";
import {
  clearIdeaFromContentSchedulesInSupabase,
  deleteManualContentIdeaFromSupabase,
  fetchManualContentIdeasFromSupabase,
  upsertContentScheduleToSupabase,
  upsertManualContentIdeaToSupabase,
} from "@/lib/supabase";
import type {
  ContentIdea,
  ManualContentIdeaItem,
  TenantProfile,
} from "@/types/knowledge";

export function ContentIdeasManagerView({
  tenant,
  contentIdeas,
  defaultScheduleMap,
}: {
  tenant: TenantProfile;
  contentIdeas: ContentIdea[];
  defaultScheduleMap: Record<string, number>;
}) {
  const defaultMonthKey = formatMonthKey(
    tenant.scheduleDefaultYear,
    tenant.scheduleDefaultMonth
  );

  const {
    items: storedRecords,
    updateItems: updateStoredRecords,
    syncError,
    setSyncError,
  } = useTenantCollection<ManualContentIdeaItem>(
    tenant.slug,
    "portal_content_ideas",
    fetchManualContentIdeasFromSupabase
  );

  const allIdeas = React.useMemo(
    () => mergeTenantContentIdeas(contentIdeas, storedRecords, defaultMonthKey),
    [contentIdeas, storedRecords, defaultMonthKey]
  );

  const [selectedMonth, setSelectedMonth] = React.useState<string>("all");
  const [selectedPlatform, setSelectedPlatform] = React.useState<
    "all" | "instagram" | "tiktok"
  >("all");
  const [search, setSearch] = React.useState("");
  const [detailIdea, setDetailIdea] = React.useState<ContentIdea | null>(null);
  const [copiedCaptionId, setCopiedCaptionId] = React.useState<number | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = React.useState<number | null>(null);

  const handleCopyCaption = React.useCallback((ideaId: number, text: string) => {
    if (!text.trim()) return;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedCaptionId(ideaId);
    window.setTimeout(() => {
      setCopiedCaptionId((prev) => (prev === ideaId ? null : prev));
    }, 2000);
  }, []);

  const [ideaFormModal, setIdeaFormModal] = React.useState<ContentIdeaFormState | null>(
    null
  );
  const [editingSourceIdea, setEditingSourceIdea] = React.useState<ContentIdea | null>(
    null
  );
  const [ideaFormError, setIdeaFormError] = React.useState<string | null>(null);
  const [isSavingIdea, setIsSavingIdea] = React.useState(false);

  React.useEffect(() => {
    setSelectedMonth("all");
    setSelectedPlatform("all");
    setSearch("");
    setDetailIdea(null);
    setDeleteConfirmId(null);
    setIdeaFormModal(null);
    setEditingSourceIdea(null);
    setIdeaFormError(null);
  }, [tenant.slug]);

  // Daftar bulan unik (terbaru di depan)
  const availableMonths = React.useMemo(() => {
    const set = new Set<string>();
    if (defaultMonthKey) set.add(defaultMonthKey);
    for (const idea of allIdeas) {
      const m = resolveIdeaTargetMonth(idea);
      if (m) set.add(m);
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [allIdeas, defaultMonthKey]);

  const monthCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    for (const idea of allIdeas) {
      const m = resolveIdeaTargetMonth(idea);
      if (m) counts[m] = (counts[m] ?? 0) + 1;
    }
    return counts;
  }, [allIdeas]);

  const filteredIdeas = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return allIdeas.filter((idea) => {
      if (selectedMonth !== "all") {
        if (resolveIdeaTargetMonth(idea) !== selectedMonth) return false;
      }
      if (selectedPlatform !== "all" && idea.platform !== selectedPlatform) {
        return false;
      }
      if (!q) return true;
      return (
        idea.title.toLowerCase().includes(q) ||
        idea.hook.toLowerCase().includes(q) ||
        idea.alur.toLowerCase().includes(q) ||
        idea.cta.toLowerCase().includes(q) ||
        (idea.caption ?? "").toLowerCase().includes(q) ||
        idea.pilar.toLowerCase().includes(q) ||
        String(idea.id).includes(q)
      );
    });
  }, [allIdeas, selectedMonth, selectedPlatform, search]);

  const handleOpenAdd = () => {
    setIdeaFormError(null);
    setEditingSourceIdea(null);
    const initialMonth = selectedMonth !== "all" ? selectedMonth : defaultMonthKey;
    setIdeaFormModal(createInitialIdeaFormState("", initialMonth));
  };

  const handleOpenEdit = (idea: ContentIdea) => {
    setIdeaFormError(null);
    setEditingSourceIdea(idea);
    setIdeaFormModal({
      mode: "edit",
      remoteId: idea.remoteId,
      ideaNumber: idea.id,
      baseIdeaId: idea.isManual ? null : idea.id,
      targetMonth: resolveIdeaTargetMonth(idea) || defaultMonthKey,
      title: idea.title,
      platform: idea.platform,
      format: idea.format,
      pilar: idea.pilar,
      time: idea.time,
      hook: idea.hook,
      alur: idea.alur,
      cta: idea.cta,
      caption: idea.caption ?? "",
      dasarReport: idea.dasarReport,
      catatan: idea.catatan ?? "",
      scheduleDate: "",
    });
  };

  const handleSaveIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ideaFormModal) return;

    const title = ideaFormModal.title.trim();
    const hook = ideaFormModal.hook.trim();
    const alur = ideaFormModal.alur.trim();
    const cta = ideaFormModal.cta.trim();
    const targetMonth = ideaFormModal.targetMonth.trim() || defaultMonthKey;

    if (!title || !hook || !alur || !cta) {
      setIdeaFormError("Judul, Hook, Alur Adegan, dan Call to Action wajib diisi.");
      return;
    }

    const format =
      ideaFormModal.format.trim() ||
      (ideaFormModal.platform === "instagram"
        ? "IG Reels · Video 20 dtk"
        : "TikTok · Video 30 dtk");
    const pilar = ideaFormModal.pilar.trim() || "Umum";
    const time =
      ideaFormModal.time.trim() ||
      (ideaFormModal.platform === "instagram" ? "19:00 WIB" : "18:00 WIB");
    const dasarReport = ideaFormModal.dasarReport.trim();
    const caption = ideaFormModal.caption.trim();
    const catatan = ideaFormModal.catatan.trim();
    const scheduleDate = ideaFormModal.scheduleDate.trim();

    setIdeaFormError(null);
    setSyncError(null);
    setIsSavingIdea(true);

    try {
      if (ideaFormModal.mode === "add") {
        const nextIdeaNumber =
          Math.max(1000, ...allIdeas.map((item) => item.id)) + 1;
        const localId = `local-idea-${Date.now()}`;
        const localRecord: ManualContentIdeaItem = {
          id: localId,
          tenantSlug: tenant.slug,
          ideaNumber: nextIdeaNumber,
          baseIdeaId: null,
          targetMonth,
          isDeleted: false,
          title,
          platform: ideaFormModal.platform,
          format,
          pilar,
          time,
          weekGroup: `${formatMonthLabel(targetMonth, true)} · Ide Manual`,
          hook,
          alur,
          cta,
          caption,
          dasarReport,
          catatan,
        };

        updateStoredRecords((prev) => [...prev, localRecord]);

        const saved = await upsertManualContentIdeaToSupabase({
          tenantSlug: tenant.slug,
          baseIdeaId: null,
          targetMonth,
          isDeleted: false,
          title,
          platform: ideaFormModal.platform,
          format,
          pilar,
          time,
          weekGroup: localRecord.weekGroup,
          hook,
          alur,
          cta,
          caption,
          dasarReport,
          catatan,
        });

        const finalIdeaNumber = saved ? saved.ideaNumber : nextIdeaNumber;
        if (saved) {
          updateStoredRecords((prev) =>
            prev.map((item) => (item.id === localId ? saved : item))
          );
        } else {
          setSyncError("Ide disimpan lokal, namun gagal sinkron ke database.");
        }

        if (scheduleDate) {
          const currentSchedule = loadTenantSchedule(tenant.slug, defaultScheduleMap);
          const nextSchedule = { ...currentSchedule, [scheduleDate]: finalIdeaNumber };
          saveTenantSchedule(tenant.slug, nextSchedule);
          upsertContentScheduleToSupabase(tenant.slug, scheduleDate, finalIdeaNumber).catch(
            () => {}
          );
        }

        setIdeaFormModal(null);
        return;
      }

      // MODE EDIT (berlaku untuk ide bawaan laporan maupun ide manual)
      const isBaseOverride =
        ideaFormModal.baseIdeaId !== null && ideaFormModal.baseIdeaId !== undefined;
      const targetId =
        ideaFormModal.remoteId ?? `local-edit-${ideaFormModal.ideaNumber ?? Date.now()}`;
      const existingWeekGroup = editingSourceIdea?.weekGroup || "Ide Manual";
      const ideaNumber = ideaFormModal.ideaNumber ?? editingSourceIdea?.id ?? 1001;

      const updatedRecord: ManualContentIdeaItem = {
        id: targetId,
        tenantSlug: tenant.slug,
        ideaNumber,
        baseIdeaId: isBaseOverride ? ideaFormModal.baseIdeaId ?? null : null,
        targetMonth,
        isDeleted: false,
        title,
        platform: ideaFormModal.platform,
        format,
        pilar,
        time,
        weekGroup: existingWeekGroup,
        hook,
        alur,
        cta,
        caption,
        dasarReport,
        catatan,
      };

      updateStoredRecords((prev) => {
        if (isBaseOverride) {
          const exists = prev.some((r) => r.baseIdeaId === updatedRecord.baseIdeaId);
          return exists
            ? prev.map((r) =>
                r.baseIdeaId === updatedRecord.baseIdeaId ? updatedRecord : r
              )
            : [...prev, updatedRecord];
        }
        return prev.map((r) => (r.id === targetId ? updatedRecord : r));
      });

      const saved = await upsertManualContentIdeaToSupabase({
        id: ideaFormModal.remoteId,
        ideaNumber,
        tenantSlug: tenant.slug,
        baseIdeaId: updatedRecord.baseIdeaId,
        targetMonth,
        isDeleted: false,
        title,
        platform: ideaFormModal.platform,
        format,
        pilar,
        time,
        weekGroup: existingWeekGroup,
        hook,
        alur,
        cta,
        caption,
        dasarReport,
        catatan,
      });

      if (saved) {
        updateStoredRecords((prev) =>
          prev.map((r) => {
            if (isBaseOverride && r.baseIdeaId === saved.baseIdeaId) return saved;
            return r.id === targetId ? saved : r;
          })
        );
      } else {
        setSyncError("Perubahan disimpan lokal, namun gagal sinkron ke database.");
      }

      if (detailIdea && detailIdea.id === ideaNumber) {
        setDetailIdea({
          ...detailIdea,
          title,
          platform: ideaFormModal.platform,
          format,
          pilar,
          time,
          hook,
          alur,
          cta,
          caption: caption || undefined,
          dasarReport,
          catatan: catatan || undefined,
          targetMonth,
          isEditedDefault: isBaseOverride,
          remoteId: saved?.id ?? targetId,
        });
      }

      setIdeaFormModal(null);
      setEditingSourceIdea(null);
    } catch {
      setSyncError("Terjadi kesalahan saat menyimpan ide ke database.");
    } finally {
      setIsSavingIdea(false);
    }
  };

  const handleDeleteIdea = async (idea: ContentIdea) => {
    setDeleteConfirmId(null);
    setSyncError(null);
    setIsSavingIdea(true);

    try {
      // Bersihkan jadwal tanggal yang menggunakan ide ini di localStorage & Supabase
      const currentSchedule = loadTenantSchedule(tenant.slug, defaultScheduleMap);
      let changed = false;
      const nextSchedule: Record<string, number | null> = { ...currentSchedule };
      for (const [dateStr, assignedId] of Object.entries(nextSchedule)) {
        if (assignedId === idea.id) {
          nextSchedule[dateStr] = null;
          changed = true;
        }
      }
      if (changed) {
        saveTenantSchedule(tenant.slug, nextSchedule);
      }
      await clearIdeaFromContentSchedulesInSupabase(tenant.slug, idea.id);

      if (!idea.isManual) {
        // Ide bawaan: simpan soft-delete tombstone
        const existingOverride = storedRecords.find((r) => r.baseIdeaId === idea.id);
        const localId = existingOverride?.id ?? `local-del-${idea.id}-${Date.now()}`;
        const tombstone: ManualContentIdeaItem = {
          id: localId,
          tenantSlug: tenant.slug,
          ideaNumber: idea.id,
          baseIdeaId: idea.id,
          targetMonth: resolveIdeaTargetMonth(idea) || defaultMonthKey,
          isDeleted: true,
          title: idea.title,
          platform: idea.platform,
          format: idea.format,
          pilar: idea.pilar,
          time: idea.time,
          weekGroup: idea.weekGroup,
          hook: idea.hook,
          alur: idea.alur,
          cta: idea.cta,
          dasarReport: idea.dasarReport,
          catatan: idea.catatan ?? "",
        };

        updateStoredRecords((prev) => {
          const exists = prev.some((r) => r.baseIdeaId === idea.id);
          return exists
            ? prev.map((r) => (r.baseIdeaId === idea.id ? tombstone : r))
            : [...prev, tombstone];
        });

        const saved = await upsertManualContentIdeaToSupabase({
          id:
            existingOverride && !existingOverride.id.startsWith("local-")
              ? existingOverride.id
              : undefined,
          ideaNumber: idea.id,
          tenantSlug: tenant.slug,
          baseIdeaId: idea.id,
          targetMonth: tombstone.targetMonth,
          isDeleted: true,
          title: idea.title,
          platform: idea.platform,
          format: idea.format,
          pilar: idea.pilar,
          time: idea.time,
          weekGroup: idea.weekGroup,
          hook: idea.hook,
          alur: idea.alur,
          cta: idea.cta,
          dasarReport: idea.dasarReport,
          catatan: idea.catatan ?? "",
        });

        if (saved) {
          updateStoredRecords((prev) =>
            prev.map((r) => (r.baseIdeaId === saved.baseIdeaId ? saved : r))
          );
        } else {
          setSyncError(
            "Ide dihapus lokal, namun penghapusan di database belum terkonfirmasi."
          );
        }
      } else {
        // Ide manual: hard delete
        updateStoredRecords((prev) => prev.filter((r) => r.id !== idea.remoteId));
        if (idea.remoteId && !idea.remoteId.startsWith("local-")) {
          const ok = await deleteManualContentIdeaFromSupabase(
            tenant.slug,
            idea.remoteId
          );
          if (!ok) {
            setSyncError(
              "Ide dihapus lokal, namun penghapusan di database belum terkonfirmasi."
            );
          }
        }
      }

      if (detailIdea?.id === idea.id) setDetailIdea(null);
      if (ideaFormModal?.ideaNumber === idea.id) setIdeaFormModal(null);
    } finally {
      setIsSavingIdea(false);
    }
  };

  const handleRestoreDefault = async () => {
    if (!editingSourceIdea || editingSourceIdea.isManual) return;
    const baseId = editingSourceIdea.id;
    const existingOverride = storedRecords.find((r) => r.baseIdeaId === baseId);

    setSyncError(null);
    setIsSavingIdea(true);
    try {
      updateStoredRecords((prev) => prev.filter((r) => r.baseIdeaId !== baseId));
      if (existingOverride && !existingOverride.id.startsWith("local-")) {
        const ok = await deleteManualContentIdeaFromSupabase(
          tenant.slug,
          existingOverride.id
        );
        if (!ok) {
          setSyncError(
            "Ide dipulihkan lokal, namun sinkronisasi ke database belum terkonfirmasi."
          );
        }
      }
      setIdeaFormModal(null);
      setEditingSourceIdea(null);
      setDetailIdea(null);
    } finally {
      setIsSavingIdea(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-card border border-border p-4 sm:p-5 rounded-2xl shadow-xs">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="brand" className="gap-1 font-bold">
              <Lightbulb className="h-3 w-3" /> Konten Social Media
            </Badge>
            <span className="text-xs text-muted-foreground">
              Total {allIdeas.length} ide tersimpan
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-1 text-foreground">
            Kelola Ide Konten
          </h2>
        </div>

        <Button
          type="button"
          onClick={handleOpenAdd}
          className="w-full md:w-auto gap-1.5 font-bold cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Tambah Ide
        </Button>
      </div>

      {syncError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{syncError}</AlertDescription>
        </Alert>
      )}

      {/* FILTER BAR: SEARCH, BULAN, PLATFORM */}
      <div className="space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Cari judul, hook, pilar, atau nomor ide..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-card"
            />
          </div>

          {/* FILTER PLATFORM */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <Button
              type="button"
              size="sm"
              variant={selectedPlatform === "all" ? "default" : "outline"}
              onClick={() => setSelectedPlatform("all")}
              className="text-xs cursor-pointer"
            >
              Semua Platform
            </Button>
            <Button
              type="button"
              size="sm"
              variant={selectedPlatform === "instagram" ? "default" : "outline"}
              onClick={() => setSelectedPlatform("instagram")}
              className="text-xs gap-1.5 cursor-pointer"
            >
              <SiInstagram className="h-3.5 w-3.5" /> Instagram
            </Button>
            <Button
              type="button"
              size="sm"
              variant={selectedPlatform === "tiktok" ? "default" : "outline"}
              onClick={() => setSelectedPlatform("tiktok")}
              className="text-xs gap-1.5 cursor-pointer"
            >
              <SiTiktok className="h-3.5 w-3.5" /> TikTok
            </Button>
          </div>
        </div>

        {/* FILTER BULAN */}
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant={selectedMonth === "all" ? "default" : "outline"}
            onClick={() => setSelectedMonth("all")}
            className="text-xs cursor-pointer"
          >
            Semua Bulan ({allIdeas.length})
          </Button>
          {availableMonths.map((monthKey) => (
            <Button
              key={monthKey}
              type="button"
              size="sm"
              variant={selectedMonth === monthKey ? "default" : "outline"}
              onClick={() => setSelectedMonth(monthKey)}
              className="text-xs gap-1.5 cursor-pointer"
            >
              <CalendarIcon className="h-3 w-3" />
              {formatMonthLabel(monthKey)} ({monthCounts[monthKey] ?? 0})
            </Button>
          ))}
        </div>
      </div>

      {/* LIST CARDS */}
      {filteredIdeas.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center space-y-3">
            <div className="text-sm text-muted-foreground">
              Belum ada ide konten yang cocok dengan filter saat ini.
            </div>
            <Button
              type="button"
              size="sm"
              onClick={handleOpenAdd}
              className="gap-1.5 font-bold cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Tambah Ide Baru
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredIdeas.map((idea) => {
            const monthKey = resolveIdeaTargetMonth(idea);
            const isDeleteOpen = deleteConfirmId === idea.id;

            return (
              <Card
                key={idea.id}
                className="flex flex-col justify-between border-border/80 hover:border-primary/40 transition-colors"
              >
                <CardHeader className="pb-2.5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="outline" className="text-[11px] font-bold gap-1">
                        {idea.platform === "instagram" ? (
                          <SiInstagram className="h-3 w-3 text-[#E4405F]" />
                        ) : (
                          <SiTiktok className="h-3 w-3 text-zinc-900" />
                        )}
                        #{idea.id}
                      </Badge>
                      {monthKey && (
                        <Badge variant="secondary" className="text-[10px] font-semibold">
                          {formatMonthLabel(monthKey, true)}
                        </Badge>
                      )}
                      <Badge variant="brand" className="text-[10px]">
                        {idea.pilar}
                      </Badge>
                      {idea.isManual ? (
                        <Badge variant="outline" className="text-[10px]">
                          Manual
                        </Badge>
                      ) : idea.isEditedDefault ? (
                        <Badge variant="outline" className="text-[10px]">
                          Diedit
                        </Badge>
                      ) : null}
                    </div>

                    <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground shrink-0">
                      <Clock className="h-3 w-3" /> {idea.time}
                    </span>
                  </div>

                  <CardTitle
                    onClick={() => setDetailIdea(idea)}
                    className="text-base font-bold leading-snug text-foreground cursor-pointer hover:text-primary transition-colors"
                  >
                    {idea.title}
                  </CardTitle>
                </CardHeader>

                <CardContent className="pt-0 pb-3 space-y-2 flex-1">
                  <div className="text-[11px] font-medium text-muted-foreground">
                    {idea.format}
                  </div>
                  <div className="rounded-lg border border-border/70 bg-muted/35 p-3 text-xs leading-relaxed text-foreground/90 line-clamp-3">
                    <span className="font-bold text-primary">Hook: </span>
                    {idea.hook}
                  </div>
                </CardContent>

                <CardFooter className="pt-2.5 pb-3.5 border-t border-border/60 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => setDetailIdea(idea)}
                      className="h-8 text-xs gap-1.5 font-semibold cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" /> Lihat Detail
                    </Button>
                    {idea.caption?.trim() && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => handleCopyCaption(idea.id, idea.caption!)}
                        className="h-8 text-xs gap-1.5 cursor-pointer"
                        title="Salin caption beserta semboyan & hashtag"
                      >
                        {copiedCaptionId === idea.id ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" /> Tersalin
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" /> Caption
                          </>
                        )}
                      </Button>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => handleOpenEdit(idea)}
                      className="h-8 text-xs gap-1.5 cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </Button>

                    <Popover
                      open={isDeleteOpen}
                      onOpenChange={(open) => setDeleteConfirmId(open ? idea.id : null)}
                    >
                      <PopoverTrigger asChild>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-muted-foreground hover:text-red-600 cursor-pointer"
                          aria-label={`Hapus ide ${idea.title}`}
                          title="Hapus ide"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent align="end" className="w-64 p-3">
                        <div className="text-xs font-bold text-foreground mb-1">
                          Hapus ide konten ini?
                        </div>
                        <p className="text-[11px] text-muted-foreground mb-3 leading-relaxed">
                          Ide <span className="font-semibold text-foreground">#{idea.id} {idea.title}</span> akan dihapus dari daftar ide dan jadwal kalender terkait.
                        </p>
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs cursor-pointer"
                            onClick={() => setDeleteConfirmId(null)}
                          >
                            Batal
                          </Button>
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            className="h-7 text-xs font-bold cursor-pointer"
                            onClick={() => void handleDeleteIdea(idea)}
                          >
                            Hapus
                          </Button>
                        </div>
                      </PopoverContent>
                    </Popover>
                  </div>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      {/* DETAIL MODAL */}
      <ResponsiveModal
        open={Boolean(detailIdea)}
        onClose={() => setDetailIdea(null)}
        maxWidthClass="max-w-2xl"
        title={detailIdea ? `#${detailIdea.id} · ${detailIdea.title}` : ""}
        subtitle={detailIdea ? `${detailIdea.format} · ${detailIdea.time}` : undefined}
      >
        {detailIdea && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="outline" className="gap-1 font-semibold text-xs">
                {detailIdea.platform === "instagram" ? (
                  <SiInstagram className="h-3 w-3 text-[#E4405F]" />
                ) : (
                  <SiTiktok className="h-3 w-3 text-zinc-900" />
                )}
                {detailIdea.platform === "instagram" ? "Instagram" : "TikTok"}
              </Badge>
              {resolveIdeaTargetMonth(detailIdea) && (
                <Badge variant="secondary" className="text-xs font-semibold">
                  {formatMonthLabel(resolveIdeaTargetMonth(detailIdea))}
                </Badge>
              )}
              <Badge variant="brand" className="text-xs">
                {detailIdea.pilar}
              </Badge>
            </div>

            <div className="space-y-3 text-sm">
              <div className="rounded-xl border border-border bg-muted/30 p-3.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-primary mb-1">
                  Hook (3 Detik Pertama)
                </div>
                <p className="text-foreground leading-relaxed whitespace-pre-line">
                  {detailIdea.hook}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-card p-3.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Alur Adegan / Visual
                </div>
                <p className="text-foreground leading-relaxed whitespace-pre-line">
                  {detailIdea.alur}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-card p-3.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Call to Action (CTA)
                </div>
                <p className="text-foreground leading-relaxed whitespace-pre-line">
                  {detailIdea.cta}
                </p>
              </div>

              {detailIdea.caption?.trim() && (
                <div className="rounded-xl border border-primary/25 bg-primary/[0.03] p-3.5">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-primary">
                      Caption Siap Post
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        handleCopyCaption(detailIdea.id, detailIdea.caption!)
                      }
                      className="h-7 px-2.5 text-[11px] font-bold gap-1.5 cursor-pointer"
                    >
                      {copiedCaptionId === detailIdea.id ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-600" /> Tersalin!
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" /> Salin Caption
                        </>
                      )}
                    </Button>
                  </div>
                  <p className="text-foreground leading-relaxed whitespace-pre-line text-xs sm:text-sm">
                    {detailIdea.caption}
                  </p>
                </div>
              )}

              {detailIdea.dasarReport && (
                <div className="rounded-xl border border-border/70 bg-muted/20 p-3.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Alasan Data dari Laporan
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-line">
                    {detailIdea.dasarReport}
                  </p>
                </div>
              )}

              {detailIdea.catatan && (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-700 mb-0.5">
                    Catatan Khusus
                  </div>
                  <p className="text-xs text-foreground/90 leading-relaxed whitespace-pre-line">
                    {detailIdea.catatan}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border">
              <Button
                type="button"
                variant="destructive"
                size="sm"
                className="text-xs gap-1.5 cursor-pointer"
                onClick={() => void handleDeleteIdea(detailIdea)}
              >
                <Trash2 className="h-3.5 w-3.5" /> Hapus Ide
              </Button>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="text-xs cursor-pointer"
                  onClick={() => setDetailIdea(null)}
                >
                  Tutup
                </Button>
                <Button
                  type="button"
                  size="sm"
                  className="text-xs gap-1.5 font-bold cursor-pointer"
                  onClick={() => {
                    const target = detailIdea;
                    setDetailIdea(null);
                    handleOpenEdit(target);
                  }}
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit Ide
                </Button>
              </div>
            </div>
          </div>
        )}
      </ResponsiveModal>

      {/* FORM MODAL TAMBAH / EDIT */}
      <ContentIdeaFormModal
        formState={ideaFormModal}
        onChange={setIdeaFormModal}
        onClose={() => {
          setIdeaFormModal(null);
          setEditingSourceIdea(null);
        }}
        onSubmit={handleSaveIdea}
        onDelete={
          editingSourceIdea
            ? () => void handleDeleteIdea(editingSourceIdea)
            : undefined
        }
        onRestoreDefault={
          editingSourceIdea?.isEditedDefault
            ? () => void handleRestoreDefault()
            : undefined
        }
        canRestoreDefault={Boolean(editingSourceIdea?.isEditedDefault)}
        formError={ideaFormError}
        isSaving={isSavingIdea}
      />
    </div>
  );
}
