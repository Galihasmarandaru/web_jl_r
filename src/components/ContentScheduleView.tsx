import * as React from "react";
import {
  AlertCircle,
  ArrowLeftRight,
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Clock,
  Eye,
  GripVertical,
  Layers,
  List,
  Pencil,
  Plus,
  Trash2,
  Undo2,
  X,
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
import { Card, CardContent } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTenantCollection } from "@/hooks/useTenantCollection";
import { loadTenantSchedule, saveTenantSchedule } from "@/lib/knowledgeLoader";
import {
  clearIdeaFromContentSchedulesInSupabase,
  deleteManualContentIdeaFromSupabase,
  fetchContentSchedulesFromSupabase,
  fetchManualContentIdeasFromSupabase,
  isSupabaseConfigured,
  swapContentSchedulesInSupabase,
  upsertContentScheduleToSupabase,
  upsertManualContentIdeaToSupabase,
} from "@/lib/supabase";
import { cn } from "@/lib/utils";
import type {
  ContentIdea,
  ManualContentIdeaItem,
  TenantProfile,
} from "@/types/knowledge";

const MONTH_NAMES_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const DAY_NAMES_SHORT = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const DAY_NAMES_FULL = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

export function ContentScheduleView({
  tenant,
  contentIdeas,
  defaultScheduleMap,
}: {
  tenant: TenantProfile;
  contentIdeas: ContentIdea[];
  defaultScheduleMap: Record<string, number>;
  onBackToReport?: () => void;
}) {
  const [currentYear, setCurrentYear] = React.useState(tenant.scheduleDefaultYear);
  const [currentMonth, setCurrentMonth] = React.useState(tenant.scheduleDefaultMonth);
  const [viewMode, setViewMode] = React.useState<"calendar" | "table">("calendar");

  const [schedule, setSchedule] = React.useState<Record<string, number | null>>(() =>
    loadTenantSchedule(tenant.slug, defaultScheduleMap)
  );
  const {
    items: manualIdeas,
    updateItems: updateManualIdeas,
    syncError: ideasSyncError,
    setSyncError: setIdeasSyncError,
  } = useTenantCollection<ManualContentIdeaItem>(
    tenant.slug,
    "portal_content_ideas",
    fetchManualContentIdeasFromSupabase
  );

  const allContentIdeas = React.useMemo<ContentIdea[]>(() => {
    const convertedManual: ContentIdea[] = manualIdeas.map((m) => ({
      id: m.ideaNumber,
      title: m.title,
      defaultDate: "",
      defaultDayName: "",
      time: m.time || "19:00 WIB",
      platform: m.platform,
      format:
        m.format ||
        (m.platform === "instagram" ? "IG Reels · Video 20 dtk" : "TikTok · Video 30 dtk"),
      pilar: m.pilar || "Umum",
      weekGroup: m.weekGroup || "Ide Manual",
      hook: m.hook,
      alur: m.alur,
      cta: m.cta,
      dasarReport: m.dasarReport,
      catatan: m.catatan || undefined,
      isManual: true,
      remoteId: m.id,
    }));
    return [...contentIdeas, ...convertedManual];
  }, [contentIdeas, manualIdeas]);

  const [selectedIdeaDetail, setSelectedIdeaDetail] = React.useState<{
    idea: ContentIdea;
    dateStr: string;
  } | null>(null);
  const [ideaFormModal, setIdeaFormModal] = React.useState<ContentIdeaFormState | null>(
    null
  );
  const [ideaFormError, setIdeaFormError] = React.useState<string | null>(null);
  const [isSavingIdea, setIsSavingIdea] = React.useState(false);

  // Drag and Drop state
  const [draggedDate, setDraggedDate] = React.useState<string | null>(null);
  const [dragOverDate, setDragOverDate] = React.useState<string | null>(null);

  // Reload schedule when tenant changes & sync from Supabase if applicable
  React.useEffect(() => {
    setSchedule(loadTenantSchedule(tenant.slug, defaultScheduleMap));
    setSelectedIdeaDetail(null);
    setIdeaFormModal(null);
    setIdeaFormError(null);
    let mounted = true;
    fetchContentSchedulesFromSupabase(tenant.slug).then((remoteData) => {
      if (mounted && remoteData && Object.keys(remoteData).length > 0) {
        setSchedule((prev) => {
          const merged = { ...prev, ...remoteData };
          saveTenantSchedule(tenant.slug, merged);
          return merged;
        });
      }
    });
    return () => {
      mounted = false;
    };
  }, [tenant.slug, defaultScheduleMap]);

  // Global drag cleanup listener to guarantee reset when dropped outside or cancelled with Escape
  React.useEffect(() => {
    const handleGlobalDragEnd = () => {
      setDraggedDate(null);
      setDragOverDate(null);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDraggedDate(null);
        setDragOverDate(null);
      }
    };

    window.addEventListener("dragend", handleGlobalDragEnd);
    window.addEventListener("drop", handleGlobalDragEnd);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("dragend", handleGlobalDragEnd);
      window.removeEventListener("drop", handleGlobalDragEnd);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Floating Toast / Undo state
  const [lastAction, setLastAction] = React.useState<{
    message: string;
    previousSchedule: Record<string, number | null>;
  } | null>(null);

  // Auto-dismiss undo toast after 6 seconds
  React.useEffect(() => {
    if (!lastAction) return;
    const timer = setTimeout(() => {
      setLastAction(null);
    }, 6000);
    return () => clearTimeout(timer);
  }, [lastAction]);

  // Handle Drag & Drop Swap / Move
  const handleSwapOrMove = (sourceDateStr: string, targetDateStr: string) => {
    if (!sourceDateStr || !targetDateStr || sourceDateStr === targetDateStr) return;

    const sourceIdeaId = schedule[sourceDateStr];
    if (!sourceIdeaId) return;

    const targetIdeaId = schedule[targetDateStr] ?? null;
    const previousSchedule = { ...schedule };

    updateSchedule((prev) => {
      const next = { ...prev };
      next[targetDateStr] = sourceIdeaId;
      next[sourceDateStr] = targetIdeaId; // Swap: target receives source, source receives target (or null)
      return next;
    });

    // Sinkronisasi perpindahan / pertukaran ke database Supabase
    swapContentSchedulesInSupabase(
      tenant.slug,
      sourceDateStr,
      targetIdeaId,
      targetDateStr,
      sourceIdeaId
    ).catch(() => {
      /* abaikan error jika offline atau tabel belum dibuat */
    });

    const sourceIdea = allContentIdeas.find((i) => i.id === sourceIdeaId);
    const targetIdea = targetIdeaId
      ? allContentIdeas.find((i) => i.id === targetIdeaId)
      : null;

    const sourceDay = parseInt(sourceDateStr.split("-")[2], 10);
    const targetDay = parseInt(targetDateStr.split("-")[2], 10);
    const monthShort = MONTH_NAMES_ID[currentMonth].slice(0, 3);

    let message = "";
    if (targetIdea) {
      message = `Berhasil menukar: #${sourceIdea?.id} (${sourceDay} ${monthShort}) ⇄ #${targetIdea.id} (${targetDay} ${monthShort})`;
    } else {
      message = `Berhasil memindahkan #${sourceIdea?.id} ke tanggal ${targetDay} ${monthShort}`;
    }

    setLastAction({
      message,
      previousSchedule,
    });
  };

  const handleUndo = () => {
    if (!lastAction) return;
    const prev = lastAction.previousSchedule;
    updateSchedule(() => prev);
    // Sinkronkan kembali perubahan undo ke Supabase
    for (const [d, id] of Object.entries(prev)) {
      upsertContentScheduleToSupabase(tenant.slug, d, id).catch(() => {});
    }
    setLastAction(null);
  };

  // Sync to localStorage
  const updateSchedule = React.useCallback(
    (updater: (prev: Record<string, number | null>) => Record<string, number | null>) => {
      setSchedule((prev) => {
        const next = updater(prev);
        saveTenantSchedule(tenant.slug, next);
        return next;
      });
    },
    [tenant.slug]
  );

  const handleSetContent = (dateStr: string, ideaIdStr: string) => {
    const ideaId = ideaIdStr === "none" ? null : parseInt(ideaIdStr, 10);
    updateSchedule((prev) => ({
      ...prev,
      [dateStr]: ideaId,
    }));
    // Sinkronisasi single date update ke Supabase
    upsertContentScheduleToSupabase(tenant.slug, dateStr, ideaId).catch(() => {});
  };

  const handleOpenAddIdea = React.useCallback((dateStr = "") => {
    setIdeaFormError(null);
    setIdeaFormModal(createInitialIdeaFormState(dateStr));
  }, []);

  const handleOpenEditIdea = React.useCallback((idea: ContentIdea) => {
    if (!idea.isManual || !idea.remoteId) return;
    setIdeaFormError(null);
    setIdeaFormModal({
      mode: "edit",
      remoteId: idea.remoteId,
      ideaNumber: idea.id,
      title: idea.title,
      platform: idea.platform,
      format: idea.format,
      pilar: idea.pilar,
      time: idea.time,
      hook: idea.hook,
      alur: idea.alur,
      cta: idea.cta,
      dasarReport: idea.dasarReport,
      catatan: idea.catatan ?? "",
      scheduleDate: "",
    });
  }, []);

  const handleSaveIdeaForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ideaFormModal) return;

    const title = ideaFormModal.title.trim();
    const hook = ideaFormModal.hook.trim();
    const alur = ideaFormModal.alur.trim();
    const cta = ideaFormModal.cta.trim();
    const dasarReport = ideaFormModal.dasarReport.trim();
    const format = ideaFormModal.format.trim();
    const pilar = ideaFormModal.pilar.trim() || "Umum";
    const time = ideaFormModal.time.trim() || "19:00 WIB";
    const catatan = ideaFormModal.catatan.trim();

    if (!title || !hook || !alur || !cta) {
      setIdeaFormError(
        "Judul Ide, Hook 3 Detik Pertama, Alur Adegan / Visual, dan CTA wajib diisi."
      );
      return;
    }

    setIsSavingIdea(true);
    setIdeaFormError(null);
    setIdeasSyncError(null);

    try {
      if (ideaFormModal.mode === "add") {
        const nextLocalNumber =
          Math.max(1000, ...allContentIdeas.map((item) => item.id)) + 1;

        let createdItem: ManualContentIdeaItem | null = null;
        if (isSupabaseConfigured()) {
          createdItem = await upsertManualContentIdeaToSupabase({
            tenantSlug: tenant.slug,
            title,
            platform: ideaFormModal.platform,
            format,
            pilar,
            time,
            weekGroup: "Ide Manual",
            hook,
            alur,
            cta,
            dasarReport,
            catatan,
          });
        }

        const resolvedItem: ManualContentIdeaItem = createdItem ?? {
          id: `local-idea-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          tenantSlug: tenant.slug,
          ideaNumber: nextLocalNumber,
          title,
          platform: ideaFormModal.platform,
          format,
          pilar,
          time,
          weekGroup: "Ide Manual",
          hook,
          alur,
          cta,
          dasarReport,
          catatan,
          createdAt: new Date().toISOString(),
        };

        if (isSupabaseConfigured() && !createdItem) {
          setIdeasSyncError(
            "Ide disimpan di perangkat, gagal sinkron ke server Supabase."
          );
        }

        updateManualIdeas((prev) => [...prev, resolvedItem]);

        if (ideaFormModal.scheduleDate) {
          handleSetContent(
            ideaFormModal.scheduleDate,
            String(resolvedItem.ideaNumber)
          );
        }
        setIdeaFormModal(null);
      } else if (ideaFormModal.mode === "edit" && ideaFormModal.remoteId) {
        const targetRemoteId = ideaFormModal.remoteId;
        const targetIdeaNumber = ideaFormModal.ideaNumber ?? 1001;

        let updatedRemote: ManualContentIdeaItem | null = null;
        if (isSupabaseConfigured()) {
          updatedRemote = await upsertManualContentIdeaToSupabase({
            id: targetRemoteId.startsWith("local-") ? undefined : targetRemoteId,
            tenantSlug: tenant.slug,
            ideaNumber: targetIdeaNumber,
            title,
            platform: ideaFormModal.platform,
            format,
            pilar,
            time,
            weekGroup: "Ide Manual",
            hook,
            alur,
            cta,
            dasarReport,
            catatan,
          });
        }

        const nextRemoteId = updatedRemote?.id ?? targetRemoteId;
        const nextIdeaNumber = updatedRemote?.ideaNumber ?? targetIdeaNumber;

        if (isSupabaseConfigured() && !updatedRemote) {
          setIdeasSyncError(
            "Perubahan ide disimpan di perangkat, gagal memperbarui server."
          );
        }

        updateManualIdeas((prev) =>
          prev.map((m) =>
            m.id === targetRemoteId
              ? {
                  ...m,
                  id: nextRemoteId,
                  ideaNumber: nextIdeaNumber,
                  title,
                  platform: ideaFormModal.platform,
                  format,
                  pilar,
                  time,
                  hook,
                  alur,
                  cta,
                  dasarReport,
                  catatan,
                  updatedAt: new Date().toISOString(),
                }
              : m
          )
        );

        setSelectedIdeaDetail((prev) => {
          if (!prev || prev.idea.id !== targetIdeaNumber) return prev;
          return {
            ...prev,
            idea: {
              ...prev.idea,
              id: nextIdeaNumber,
              remoteId: nextRemoteId,
              title,
              platform: ideaFormModal.platform,
              format:
                format ||
                (ideaFormModal.platform === "instagram"
                  ? "IG Reels · Video 20 dtk"
                  : "TikTok · Video 30 dtk"),
              pilar,
              time,
              hook,
              alur,
              cta,
              dasarReport,
              catatan: catatan || undefined,
            },
          };
        });

        setIdeaFormModal(null);
      }
    } finally {
      setIsSavingIdea(false);
    }
  };

  const handleDeleteManualIdea = async () => {
    if (!ideaFormModal?.remoteId) return;
    const targetRemoteId = ideaFormModal.remoteId;
    const targetIdeaNumber = ideaFormModal.ideaNumber;

    setIsSavingIdea(true);
    setIdeasSyncError(null);
    try {
      updateManualIdeas((prev) => prev.filter((m) => m.id !== targetRemoteId));

      if (targetIdeaNumber !== undefined) {
        updateSchedule((prev) => {
          const next = { ...prev };
          for (const [d, assignedId] of Object.entries(next)) {
            if (assignedId === targetIdeaNumber) {
              next[d] = null;
            }
          }
          return next;
        });

        setSelectedIdeaDetail((prev) =>
          prev?.idea.id === targetIdeaNumber ? null : prev
        );

        await clearIdeaFromContentSchedulesInSupabase(tenant.slug, targetIdeaNumber);
      }

      const ok = await deleteManualContentIdeaFromSupabase(
        tenant.slug,
        targetRemoteId
      );
      if (!ok) {
        setIdeasSyncError("Gagal menghapus ide dari server.");
      }
      setIdeaFormModal(null);
    } finally {
      setIsSavingIdea(false);
    }
  };

  const handlePrevMonth = () => {
    setCurrentMonth((prev) => {
      if (prev === 0) {
        setCurrentYear((y) => y - 1);
        return 11;
      }
      return prev - 1;
    });
  };

  const handleNextMonth = () => {
    setCurrentMonth((prev) => {
      if (prev === 11) {
        setCurrentYear((y) => y + 1);
        return 0;
      }
      return prev + 1;
    });
  };

  // Calendar math
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay(); // 0 is Sunday
  // Convert to Monday=0, Sunday=6
  const startOffset = (firstDayOfWeek + 6) % 7;

  const prevMonthDays = new Date(currentYear, currentMonth, 0).getDate();

  // Statistics for the currently selected month
  const monthPrefix = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}`;
  const scheduledInThisMonth = Object.entries(schedule).filter(
    ([d, id]) => d.startsWith(monthPrefix) && id !== null
  );

  const igCount = scheduledInThisMonth.filter(([_, id]) => {
    const idea = allContentIdeas.find((i) => i.id === id);
    return idea?.platform === "instagram";
  }).length;

  const ttCount = scheduledInThisMonth.filter(([_, id]) => {
    const idea = allContentIdeas.find((i) => i.id === id);
    return idea?.platform === "tiktok";
  }).length;

  const isDefaultNovember = currentYear === 2026 && currentMonth === 10;

  return (
    <div className="space-y-6 pt-2 pb-12">
      {ideasSyncError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{ideasSyncError}</AlertDescription>
        </Alert>
      )}

      {/* TOP HEADER CONTROLS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-card border border-border p-4 sm:p-5 rounded-2xl shadow-xs">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="brand" className="gap-1 font-bold">
              <CalendarIcon className="h-3 w-3" /> Jadwal Konten Social Media
            </Badge>
            <span className="text-xs text-muted-foreground">
              Berdasarkan Rencana 30 Hari
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-1 text-foreground">
            Kalender Publikasi Media Sosial
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Tarik &amp; lepas (drag and drop) kartu untuk menukar jadwal antar-tanggal seketika, tambah ide baru secara manual, atau klik tombol ganti untuk memilih ide lain. Perubahan tersimpan otomatis.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* ADD IDEA BUTTON */}
          <Button
            size="sm"
            onClick={() => handleOpenAddIdea("")}
            className="h-8 px-3 text-xs gap-1.5 font-bold cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Tambah Ide
          </Button>

          {/* VIEW MODE TOGGLE (SHADCN TABS) */}
          <Tabs
            value={viewMode}
            onValueChange={(val) => setViewMode(val as "calendar" | "table")}
          >
            <TabsList className="h-8 p-0.5 bg-muted/60">
              <TabsTrigger
                value="calendar"
                className="h-7 px-3 text-xs gap-1.5 font-bold cursor-pointer"
              >
                <CalendarIcon className="h-3.5 w-3.5" /> Kalender
              </TabsTrigger>
              <TabsTrigger
                value="table"
                className="h-7 px-3 text-xs gap-1.5 font-bold cursor-pointer"
              >
                <List className="h-3.5 w-3.5" /> Tabel Daftar
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* MONTH NAVIGATOR & STATS BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-muted/30 border border-border/80 px-4 py-3 rounded-xl">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={handlePrevMonth}
            className="h-8 w-8 rounded-lg cursor-pointer"
            title="Bulan Sebelumnya"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <div className="min-w-44 text-center">
            <span className="text-base font-extrabold text-foreground">
              {MONTH_NAMES_ID[currentMonth]} {currentYear}
            </span>
            {isDefaultNovember && (
              <Badge variant="brand" className="ml-2 text-[10px] px-1.5 py-0 font-bold">
                Jadwal Aktif
              </Badge>
            )}
          </div>

          <Button
            variant="outline"
            size="icon"
            onClick={handleNextMonth}
            className="h-8 w-8 rounded-lg cursor-pointer"
            title="Bulan Berikutnya"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>

          {!isDefaultNovember && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setCurrentYear(2026);
                setCurrentMonth(10);
              }}
              className="text-xs h-7 text-primary font-bold hover:underline cursor-pointer"
            >
              Ke Nov 2026
            </Button>
          )}
        </div>

        {/* STATS CHIPS */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-semibold flex items-center gap-1.5 shadow-2xs">
            <Layers className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-muted-foreground">Total Jadwal:</span>
            <span className="font-bold text-foreground">
              {scheduledInThisMonth.length} Konten
            </span>
          </div>

          <div className="rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-semibold flex items-center gap-1.5 shadow-2xs">
            <SiInstagram className="h-3.5 w-3.5 text-red-600" />
            <span className="text-muted-foreground">Instagram:</span>
            <span className="font-bold text-foreground">{igCount}</span>
          </div>

          <div className="rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-semibold flex items-center gap-1.5 shadow-2xs">
            <SiTiktok className="h-3.5 w-3.5 text-zinc-900" />
            <span className="text-muted-foreground">TikTok:</span>
            <span className="font-bold text-foreground">{ttCount}</span>
          </div>
        </div>
      </div>

      {/* VIEW: CALENDAR GRID */}
      {viewMode === "calendar" ? (
        <Card className="overflow-hidden border border-border">
          {/* MOBILE SWIPE AFFORDANCE HINT */}
          <div className="md:hidden flex items-center justify-between text-[11px] text-muted-foreground bg-muted/40 px-3 py-2 border-b border-border">
            <span className="flex items-center gap-1.5 font-medium">
              ↔ <span>Geser kalender ke samping</span>
            </span>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className="text-primary font-bold hover:underline cursor-pointer"
            >
              Lihat Mode Tabel →
            </button>
          </div>

          <CardContent className="p-0 overflow-x-auto">
            <div className="min-w-[720px] lg:min-w-0">
              {/* DAY HEADERS */}
              <div className="grid grid-cols-7 border-b border-border bg-muted/60 text-center text-xs font-bold uppercase tracking-wider text-muted-foreground py-2.5">
              {DAY_NAMES_SHORT.map((day, idx) => (
                <div key={day} className={cn(idx >= 5 && "text-red-600")}>
                  {day}
                </div>
              ))}
            </div>

            {/* CALENDAR CELLS */}
            <div className="grid grid-cols-7 auto-rows-fr divide-x divide-y divide-border bg-border/40">
              {/* PADDING PREVIOUS MONTH */}
              {Array.from({ length: startOffset }).map((_, i) => {
                const dayNum = prevMonthDays - startOffset + i + 1;
                return (
                  <div
                    key={`prev-${i}`}
                    className="min-h-36 bg-muted/20 p-2 text-muted-foreground/40 select-none"
                  >
                    <span className="text-xs font-medium">{dayNum}</span>
                  </div>
                );
              })}

              {/* CURRENT MONTH DAYS */}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const dayNum = i + 1;
                const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(
                  2,
                  "0"
                )}-${String(dayNum).padStart(2, "0")}`;
                const ideaId = schedule[dateStr];
                const idea = ideaId
                  ? allContentIdeas.find((item) => item.id === ideaId)
                  : null;
                const dayOfWeek = (startOffset + i) % 7;
                const isWeekend = dayOfWeek >= 5;

                const isDraggingCurrent = draggedDate === dateStr;
                const isDragTarget =
                  dragOverDate === dateStr && draggedDate !== null && draggedDate !== dateStr;
                const draggedIdea = draggedDate
                  ? allContentIdeas.find((item) => item.id === schedule[draggedDate])
                  : null;

                return (
                  <div
                    key={dateStr}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.dataTransfer.dropEffect = "move";
                      if (draggedDate && draggedDate !== dateStr && dragOverDate !== dateStr) {
                        setDragOverDate(dateStr);
                      }
                    }}
                    onDragLeave={(e) => {
                      if (e.currentTarget.contains(e.relatedTarget as Node)) return;
                      if (dragOverDate === dateStr) {
                        setDragOverDate(null);
                      }
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      const sourceDate = e.dataTransfer.getData("text/plain") || draggedDate;
                      if (sourceDate && sourceDate !== dateStr) {
                        handleSwapOrMove(sourceDate, dateStr);
                      }
                      setDraggedDate(null);
                      setDragOverDate(null);
                    }}
                    className={cn(
                      "min-h-40 bg-card p-2 flex flex-col justify-between transition-all duration-150 relative group",
                      idea && "bg-muted/5",
                      isDragTarget && (
                        idea
                          ? "ring-2 ring-amber-500/90 ring-inset bg-amber-500/10 shadow-lg z-20"
                          : "ring-2 ring-primary/90 ring-inset bg-primary/10 shadow-lg z-20"
                      ),
                      isDraggingCurrent && "bg-muted/30 opacity-60"
                    )}
                  >
                    {/* DATE HEADER + DAY LABEL */}
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={cn(
                            "inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold",
                            idea
                              ? "bg-red-600 text-white"
                              : isWeekend
                                ? "text-red-600"
                                : "text-foreground"
                          )}
                        >
                          {dayNum}
                        </span>
                        <span className="text-[10px] text-muted-foreground font-medium hidden sm:inline">
                          {DAY_NAMES_SHORT[dayOfWeek]}
                        </span>
                      </div>

                      {/* QUICK HEADER ACTIONS */}
                      {idea ? (
                        <div className="flex items-center gap-0.5">
                          {/* QUICK CHANGE BUTTON WITH POPOVER */}
                          <IdeaSelector
                            contentIdeas={allContentIdeas}
                            currentIdeaId={idea.id}
                            onSelectIdea={(id) => handleSetContent(dateStr, id)}
                            onAddNewIdea={() => handleOpenAddIdea(dateStr)}
                            onEditIdea={handleOpenEditIdea}
                            scheduleMap={schedule}
                            currentYear={currentYear}
                            currentMonth={currentMonth}
                            trigger={
                              <button
                                type="button"
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border border-border/80 bg-card text-[10px] font-bold text-foreground hover:bg-muted hover:border-foreground/30 transition-colors cursor-pointer shadow-2xs"
                                title="Ganti ide konten ini langsung lewat popover"
                              >
                                <ArrowLeftRight className="h-2.5 w-2.5 text-primary" />
                                <span>Ganti</span>
                              </button>
                            }
                          />

                          {/* QUICK DELETE BUTTON */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSetContent(dateStr, "none");
                            }}
                            className="p-1 rounded-md text-muted-foreground/60 hover:text-red-600 hover:bg-red-500/10 transition-colors cursor-pointer"
                            title="Hapus / kosongkan jadwal pada tanggal ini"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <IdeaSelector
                          contentIdeas={allContentIdeas}
                          currentIdeaId={null}
                          onSelectIdea={(id) => handleSetContent(dateStr, id)}
                          onAddNewIdea={() => handleOpenAddIdea(dateStr)}
                          onEditIdea={handleOpenEditIdea}
                          scheduleMap={schedule}
                          currentYear={currentYear}
                          currentMonth={currentMonth}
                          trigger={
                            <button
                              type="button"
                              className="text-[10px] font-semibold text-muted-foreground/60 hover:text-foreground transition-colors cursor-pointer px-1 py-0.5"
                              title="Pilih konten untuk tanggal ini"
                            >
                              + Jadwal
                            </button>
                          }
                        />
                      )}
                    </div>

                    {/* CONTENT BODY IF ASSIGNED */}
                    {idea ? (
                      <div
                        draggable={true}
                        onDragStart={(e) => {
                          setDraggedDate(dateStr);
                          e.dataTransfer.setData("text/plain", dateStr);
                          e.dataTransfer.effectAllowed = "move";
                        }}
                        onDragEnd={() => {
                          setDraggedDate(null);
                          setDragOverDate(null);
                        }}
                        className={cn(
                          "rounded-xl border p-2 text-left transition-all duration-200 flex-1 flex flex-col justify-between gap-1.5 select-none",
                          isDraggingCurrent ? (
                            "border-2 border-dashed border-primary/50 bg-primary/5 opacity-60 shadow-none"
                          ) : (
                            cn(
                              "cursor-grab active:cursor-grabbing hover:shadow-md hover:-translate-y-0.5",
                              idea.platform === "instagram"
                                ? "bg-card border-red-600/40 hover:border-red-600"
                                : "bg-muted/40 border-border hover:border-foreground/40"
                            )
                          )
                        )}
                        title="Tarik kartu ini untuk menukar tanggal atau memindahkan jadwal"
                      >
                        {isDraggingCurrent ? (
                          <div className="h-full min-h-24 flex flex-col items-center justify-center text-center gap-1.5 py-3 pointer-events-none">
                            <ArrowLeftRight className="h-4 w-4 text-primary opacity-70 animate-bounce" />
                            <span className="text-[11px] font-bold text-primary">Sedang Diangkat...</span>
                            <span className="text-[9px] text-muted-foreground">Lepas di luar untuk membatalkan</span>
                          </div>
                        ) : (
                          <>
                            <div className="space-y-1">
                              {/* PLATFORM & PILAR + GRIP INDICATOR */}
                              <div className="flex items-center justify-between gap-1">
                                <span className="flex items-center gap-1 text-[11px] font-bold">
                                  <GripVertical className="h-3 w-3 text-muted-foreground/60 shrink-0 opacity-40 group-hover:opacity-100 transition-opacity cursor-grab" />
                                  {idea.platform === "instagram" ? (
                                    <SiInstagram className="h-3.5 w-3.5 text-red-600 shrink-0" />
                                  ) : (
                                    <SiTiktok className="h-3.5 w-3.5 text-zinc-900 shrink-0" />
                                  )}
                                  <span className="text-muted-foreground">#{idea.id}</span>
                                </span>
                                <Badge
                                  variant="outline"
                                  className="text-[9px] px-1.5 py-0 font-medium bg-card/90 shrink-0"
                                >
                                  {idea.pilar}
                                </Badge>
                              </div>

                              {/* TITLE - CLICKABLE TO VIEW DETAIL */}
                              <div
                                onClick={() => setSelectedIdeaDetail({ idea, dateStr })}
                                className="text-xs font-bold text-foreground line-clamp-2 leading-snug cursor-pointer hover:text-primary transition-colors"
                                title="Klik untuk membaca naskah & hook lengkap"
                              >
                                {idea.title}
                              </div>
                            </div>

                            {/* CARD FOOTER: TIME & DETAIL LINK */}
                            <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-1.5 border-t border-border/50">
                              <span className="flex items-center gap-1">
                                <Clock className="h-2.5 w-2.5" /> {idea.time}
                              </span>
                              <button
                                type="button"
                                onClick={() => setSelectedIdeaDetail({ idea, dateStr })}
                                className="text-primary font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
                              >
                                <Eye className="h-2.5 w-2.5" /> Detail
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    ) : (
                      /* EMPTY CELL STATE */
                      <div
                        className={cn(
                          "flex-1 flex items-center justify-center border border-dashed border-border/60 rounded-xl p-2 text-center group-hover:border-border transition-colors",
                          isDragTarget && "border-primary bg-primary/10 border-solid"
                        )}
                      >
                        {isDragTarget ? (
                          <div className="text-[11px] font-bold text-primary flex items-center gap-1 animate-pulse">
                            <ArrowLeftRight className="h-3 w-3" />
                            <span>Lepas di Tanggal {dayNum}</span>
                          </div>
                        ) : (
                          <IdeaSelector
                            contentIdeas={allContentIdeas}
                            currentIdeaId={null}
                            onSelectIdea={(id) => handleSetContent(dateStr, id)}
                            onAddNewIdea={() => handleOpenAddIdea(dateStr)}
                            onEditIdea={handleOpenEditIdea}
                            scheduleMap={schedule}
                            currentYear={currentYear}
                            currentMonth={currentMonth}
                            trigger={
                              <button
                                type="button"
                                className="text-[11px] text-muted-foreground/70 hover:text-foreground hover:font-bold transition-colors cursor-pointer py-2 w-full"
                              >
                                + Jadwalkan Konten
                              </button>
                            }
                          />
                        )}
                      </div>
                    )}

                    {/* TARGET HOVER OVERLAY BADGE */}
                    {isDragTarget && idea && (
                      <div className="absolute inset-x-1.5 bottom-2.5 z-30 pointer-events-none flex items-center justify-center animate-in zoom-in-95 duration-150">
                        <span className="px-2 py-0.5 rounded-full bg-amber-600 text-white text-[10px] font-extrabold shadow-md flex items-center gap-1 border border-white/20">
                          <ArrowLeftRight className="h-2.5 w-2.5" />
                          Tukar ({draggedIdea ? `#${draggedIdea.id}` : "Ide"} ⇄ #{idea.id})
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* PADDING NEXT MONTH */}
              {Array.from({
                length: (7 - ((startOffset + daysInMonth) % 7)) % 7,
              }).map((_, i) => (
                <div
                  key={`next-${i}`}
                  className="min-h-36 bg-muted/20 p-2 text-muted-foreground/40 select-none"
                >
                  <span className="text-xs font-medium">{i + 1}</span>
                </div>
              ))}
            </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        /* VIEW: TABLE LIST */
        <Card className="border border-border">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-44 font-bold">Tanggal &amp; Urutan</TableHead>
                  <TableHead className="w-32 font-bold">Platform</TableHead>
                  <TableHead className="w-64 font-bold">Konten (Select Popover)</TableHead>
                  <TableHead className="font-bold">Hook &amp; Alur Ringkas</TableHead>
                  <TableHead className="w-36 text-right font-bold">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const dayNum = i + 1;
                  const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(
                    2,
                    "0"
                  )}-${String(dayNum).padStart(2, "0")}`;
                  const ideaId = schedule[dateStr];
                  const idea = ideaId
                    ? allContentIdeas.find((item) => item.id === ideaId)
                    : null;
                  const dayOfWeek = (startOffset + i) % 7;
                  const dayName = DAY_NAMES_FULL[new Date(currentYear, currentMonth, dayNum).getDay()];

                  return (
                    <TableRow
                      key={dateStr}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = "move";
                        if (draggedDate && draggedDate !== dateStr && dragOverDate !== dateStr) {
                          setDragOverDate(dateStr);
                        }
                      }}
                      onDragLeave={(e) => {
                        if (e.currentTarget.contains(e.relatedTarget as Node)) return;
                        if (dragOverDate === dateStr) {
                          setDragOverDate(null);
                        }
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        const sourceDate = e.dataTransfer.getData("text/plain") || draggedDate;
                        if (sourceDate && sourceDate !== dateStr) {
                          handleSwapOrMove(sourceDate, dateStr);
                        }
                        setDraggedDate(null);
                        setDragOverDate(null);
                      }}
                      className={cn(
                        "transition-colors duration-150",
                        idea ? "bg-muted/10" : "hover:bg-muted/20",
                        dayOfWeek >= 5 && "border-l-2 border-l-red-600",
                        dragOverDate === dateStr && draggedDate !== dateStr && (
                          idea
                            ? "bg-amber-500/20 ring-2 ring-amber-500 ring-inset"
                            : "bg-primary/15 ring-2 ring-primary ring-inset"
                        ),
                        draggedDate === dateStr && "opacity-40 bg-muted/40"
                      )}
                    >
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {idea ? (
                            <div
                              draggable={true}
                              onDragStart={(e) => {
                                setDraggedDate(dateStr);
                                e.dataTransfer.setData("text/plain", dateStr);
                                e.dataTransfer.effectAllowed = "move";
                              }}
                              onDragEnd={() => {
                                setDraggedDate(null);
                                setDragOverDate(null);
                              }}
                              className="cursor-grab active:cursor-grabbing p-1 text-muted-foreground/60 hover:text-foreground hover:bg-muted rounded transition-colors"
                              title="Tarik untuk menukar jadwal tanggal ini dengan tanggal lain"
                            >
                              <GripVertical className="h-4 w-4" />
                            </div>
                          ) : (
                            <div className="w-6" />
                          )}
                          <div>
                            <div className="font-bold text-foreground">
                              {dayName}, {dayNum} {MONTH_NAMES_ID[currentMonth]}
                            </div>
                            <div className="text-[11px] text-muted-foreground">{dateStr}</div>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        {idea ? (
                          <div className="flex items-center gap-1.5">
                            {idea.platform === "instagram" ? (
                              <SiInstagram className="h-4 w-4 text-red-600" />
                            ) : (
                              <SiTiktok className="h-4 w-4 text-zinc-900" />
                            )}
                            <span className="text-xs font-semibold">
                              {idea.platform === "instagram" ? "Instagram" : "TikTok"}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground/60 italic">
                            Kosong
                          </span>
                        )}
                      </TableCell>

                      <TableCell>
                        <div className="w-72">
                          <IdeaSelector
                            contentIdeas={allContentIdeas}
                            currentIdeaId={ideaId ?? null}
                            onSelectIdea={(id) => handleSetContent(dateStr, id)}
                            onAddNewIdea={() => handleOpenAddIdea(dateStr)}
                            onEditIdea={handleOpenEditIdea}
                            scheduleMap={schedule}
                            currentYear={currentYear}
                            currentMonth={currentMonth}
                            trigger={
                              <button
                                type="button"
                                className="flex h-8 w-full items-center justify-between gap-2 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium shadow-2xs hover:bg-muted/70 hover:border-foreground/30 transition-colors cursor-pointer text-left"
                              >
                                {idea ? (
                                  <span className="flex items-center gap-1.5 truncate min-w-0">
                                    {idea.platform === "instagram" ? (
                                      <SiInstagram className="h-3.5 w-3.5 text-red-600 shrink-0" />
                                    ) : (
                                      <SiTiktok className="h-3.5 w-3.5 text-zinc-900 shrink-0" />
                                    )}
                                    <span className="font-bold shrink-0">#{idea.id}</span>
                                    <span className="truncate">{idea.title}</span>
                                  </span>
                                ) : (
                                  <span className="text-muted-foreground/60 italic">
                                    + Pilih ide konten...
                                  </span>
                                )}
                                <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground shrink-0 opacity-70 ml-auto" />
                              </button>
                            }
                          />
                        </div>
                      </TableCell>

                      <TableCell>
                        {idea ? (
                          <div className="space-y-0.5 text-xs max-w-lg">
                            <div className="font-semibold text-foreground">
                              {idea.hook}
                            </div>
                            <div className="text-muted-foreground text-[11px] line-clamp-1">
                              {idea.alur}
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground/60">
                            Belum ada materi tayang.
                          </span>
                        )}
                      </TableCell>

                      <TableCell className="text-right">
                        {idea && (
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedIdeaDetail({ idea, dateStr })}
                              className="h-7 px-2 text-xs text-primary font-bold cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5" /> Detail
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleSetContent(dateStr, "none")}
                              className="h-7 w-7 text-muted-foreground hover:text-red-600 hover:bg-red-500/10 cursor-pointer"
                              title="Hapus jadwal"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* DETAIL MODAL / DRAWER */}
      {selectedIdeaDetail && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className="bg-card border border-border rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-5 sm:p-6 space-y-4 animate-in fade-in-0 zoom-in-95"
            role="dialog"
            aria-modal="true"
          >
            {/* MODAL HEADER */}
            <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant="outline"
                    className="gap-1.5 font-bold uppercase text-[10px]"
                  >
                    {selectedIdeaDetail.idea.platform === "instagram" ? (
                      <SiInstagram className="h-3 w-3 text-red-600" />
                    ) : (
                      <SiTiktok className="h-3 w-3 text-zinc-900" />
                    )}
                    {selectedIdeaDetail.idea.platform === "instagram"
                      ? "Instagram"
                      : "TikTok"}
                  </Badge>

                  <Badge variant="brand">{selectedIdeaDetail.idea.pilar}</Badge>

                  {selectedIdeaDetail.idea.isManual && (
                    <Badge variant="secondary" className="text-[10px] font-bold">
                      Ide Manual
                    </Badge>
                  )}

                  <span className="text-xs text-muted-foreground">
                    #{selectedIdeaDetail.idea.id} · {selectedIdeaDetail.idea.format}
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-extrabold text-foreground">
                  {selectedIdeaDetail.idea.title}
                </h3>
              </div>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedIdeaDetail(null)}
                className="h-8 w-8 rounded-full cursor-pointer"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* DETAIL ITEMS */}
            <div className="space-y-3.5 text-xs sm:text-sm">
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs bg-muted/40 p-2.5 rounded-lg border border-border">
                <div>
                  <span className="text-muted-foreground">Terjadwal Pada:</span>{" "}
                  <strong className="text-foreground">
                    {selectedIdeaDetail.dateStr}
                  </strong>
                </div>
                <div>
                  <span className="text-muted-foreground">Jam Tayang:</span>{" "}
                  <strong className="text-foreground">
                    {selectedIdeaDetail.idea.time}
                  </strong>
                </div>
                <div>
                  <span className="text-muted-foreground">Grup:</span>{" "}
                  <strong className="text-foreground">
                    {selectedIdeaDetail.idea.weekGroup}
                  </strong>
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-primary mb-1">
                  1. Hook 3 Detik Pertama
                </div>
                <div className="rounded-lg bg-primary/5 border border-primary/20 p-3 font-semibold text-foreground italic">
                  {selectedIdeaDetail.idea.hook}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  2. Alur Adegan / Visual
                </div>
                <div className="rounded-lg bg-card border border-border p-3 leading-relaxed text-foreground">
                  {selectedIdeaDetail.idea.alur}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 mb-1">
                  3. Call to Action (CTA)
                </div>
                <div className="rounded-lg bg-emerald-50/70 border border-emerald-200/80 p-3 font-semibold text-emerald-950">
                  {selectedIdeaDetail.idea.cta}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  4. Alasan Data dari Laporan
                </div>
                <div className="rounded-lg bg-muted/30 border border-border p-3 text-muted-foreground text-xs leading-relaxed">
                  {selectedIdeaDetail.idea.dasarReport.trim() || "-"}
                </div>
              </div>

              {selectedIdeaDetail.idea.catatan && (
                <div className="rounded-lg bg-amber-50 border border-amber-200 p-2.5 text-xs text-amber-900">
                  <strong>Catatan Khusus:</strong> {selectedIdeaDetail.idea.catatan}
                </div>
              )}
            </div>

            {/* MODAL FOOTER WITH EDIT, GANTI & HAPUS */}
            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between pt-3 border-t border-border gap-2.5">
              <Button
                variant="destructive"
                size="sm"
                className="w-full sm:w-auto text-xs gap-1.5 cursor-pointer justify-center"
                onClick={() => {
                  handleSetContent(selectedIdeaDetail.dateStr, "none");
                  setSelectedIdeaDetail(null);
                }}
              >
                <Trash2 className="h-3.5 w-3.5" /> Kosongkan Tanggal Ini
              </Button>

              <div className="flex flex-wrap items-center justify-end gap-2 w-full sm:w-auto">
                {selectedIdeaDetail.idea.isManual && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenEditIdea(selectedIdeaDetail.idea)}
                    className="text-xs gap-1.5 cursor-pointer font-bold flex-1 sm:flex-none justify-center"
                  >
                    <Pencil className="h-3.5 w-3.5 text-primary" /> Edit Ide
                  </Button>
                )}

                {/* GANTI BUTTON INSIDE MODAL */}
                <IdeaSelector
                  contentIdeas={allContentIdeas}
                  currentIdeaId={selectedIdeaDetail.idea.id}
                  onSelectIdea={(newIdStr) => {
                    handleSetContent(selectedIdeaDetail.dateStr, newIdStr);
                    if (newIdStr === "none") {
                      setSelectedIdeaDetail(null);
                    } else {
                      const newIdea = allContentIdeas.find(
                        (i) => i.id === parseInt(newIdStr, 10)
                      );
                      if (newIdea) {
                        setSelectedIdeaDetail({
                          idea: newIdea,
                          dateStr: selectedIdeaDetail.dateStr,
                        });
                      }
                    }
                  }}
                  onAddNewIdea={() => handleOpenAddIdea(selectedIdeaDetail.dateStr)}
                  onEditIdea={handleOpenEditIdea}
                  scheduleMap={schedule}
                  currentYear={currentYear}
                  currentMonth={currentMonth}
                  trigger={
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs gap-1.5 cursor-pointer font-bold flex-1 sm:flex-none justify-center"
                    >
                      <ArrowLeftRight className="h-3.5 w-3.5 text-primary" /> Ganti Ide
                    </Button>
                  }
                />

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setSelectedIdeaDetail(null)}
                  className="cursor-pointer flex-1 sm:flex-none justify-center"
                >
                  Tutup
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT MANUAL IDEA MODAL */}
      <ContentIdeaFormModal
        formState={ideaFormModal}
        onChange={setIdeaFormModal}
        onClose={() => setIdeaFormModal(null)}
        onSubmit={handleSaveIdeaForm}
        onDelete={handleDeleteManualIdea}
        formError={ideaFormError}
        isSaving={isSavingIdea}
      />

      {/* FLOATING TOAST / UNDO NOTIFICATION BAR */}
      {lastAction && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-foreground text-background px-4 py-3 rounded-2xl shadow-2xl border border-border animate-in slide-in-from-bottom-5 duration-200 max-w-md">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <ArrowLeftRight className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>{lastAction.message}</span>
          </div>
          <div className="flex items-center gap-1.5 ml-auto shrink-0">
            <Button
              size="sm"
              variant="outline"
              onClick={handleUndo}
              className="h-7 px-2.5 text-xs font-bold bg-background text-foreground hover:bg-muted cursor-pointer gap-1"
            >
              <Undo2 className="h-3 w-3" /> Batalkan
            </Button>
            <button
              type="button"
              onClick={() => setLastAction(null)}
              className="p-1 text-background/60 hover:text-background transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Reusable Shadcn Popover/Selector for changing content on a date
 */
function IdeaSelector({
  contentIdeas,
  currentIdeaId,
  onSelectIdea,
  onAddNewIdea,
  onEditIdea,
  trigger,
  scheduleMap,
  currentYear,
  currentMonth,
}: {
  contentIdeas: ContentIdea[];
  currentIdeaId: number | null;
  onSelectIdea: (ideaIdStr: string) => void;
  onAddNewIdea?: () => void;
  onEditIdea?: (idea: ContentIdea) => void;
  trigger?: React.ReactNode;
  scheduleMap?: Record<string, number | null>;
  currentYear?: number;
  currentMonth?: number;
}) {
  const [open, setOpen] = React.useState(false);
  const [filterMode, setFilterMode] = React.useState<"all" | "unscheduled" | "scheduled">("all");

  // Calculate schedule dates in current month for each idea
  const currentMonthStr =
    currentYear !== undefined && currentMonth !== undefined
      ? `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}`
      : null;

  const monthShort =
    currentMonth !== undefined ? MONTH_NAMES_ID[currentMonth].slice(0, 3) : "";

  // Map idea.id -> array of day numbers, e.g. [2, 9]
  const scheduledDaysMap = React.useMemo(() => {
    const map: Record<number, number[]> = {};
    if (!scheduleMap || !currentMonthStr) return map;

    Object.entries(scheduleMap).forEach(([dateStr, ideaId]) => {
      if (ideaId && dateStr.startsWith(currentMonthStr)) {
        const day = parseInt(dateStr.split("-")[2], 10);
        if (!map[ideaId]) map[ideaId] = [];
        map[ideaId].push(day);
      }
    });

    Object.keys(map).forEach((idStr) => {
      map[Number(idStr)].sort((a, b) => a - b);
    });

    return map;
  }, [scheduleMap, currentMonthStr]);

  const scheduledCount = React.useMemo(() => {
    return contentIdeas.filter((i) => (scheduledDaysMap[i.id]?.length ?? 0) > 0).length;
  }, [contentIdeas, scheduledDaysMap]);

  const unscheduledCount = contentIdeas.length - scheduledCount;

  const filteredIdeas = React.useMemo(() => {
    if (filterMode === "unscheduled") {
      return contentIdeas.filter((i) => (scheduledDaysMap[i.id]?.length ?? 0) === 0);
    }
    if (filterMode === "scheduled") {
      return contentIdeas.filter((i) => (scheduledDaysMap[i.id]?.length ?? 0) > 0);
    }
    return contentIdeas;
  }, [contentIdeas, filterMode, scheduledDaysMap]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent align="end" className="w-88 sm:w-96 p-2 max-h-96 overflow-y-auto">
        <div className="px-2 py-1.5 border-b border-border mb-2 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-foreground">
                Pilih Ide untuk Tanggal Ini
              </div>
              <div className="text-[11px] text-muted-foreground">
                Pilihan ide konten &amp; ide manual
              </div>
            </div>
            {onAddNewIdea && (
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setOpen(false);
                  onAddNewIdea();
                }}
                className="h-7 px-2 text-[11px] font-bold gap-1 shrink-0 cursor-pointer"
              >
                <Plus className="h-3 w-3" /> Ide Baru
              </Button>
            )}
          </div>

          {/* FILTER CHIPS */}
          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-muted/60 text-[11px]">
            <button
              type="button"
              onClick={() => setFilterMode("all")}
              className={cn(
                "flex-1 px-1.5 py-1 rounded-md text-center transition-colors cursor-pointer font-medium",
                filterMode === "all"
                  ? "bg-card text-foreground shadow-2xs font-bold"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Semua ({contentIdeas.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode("unscheduled")}
              className={cn(
                "flex-1 px-1.5 py-1 rounded-md text-center transition-colors cursor-pointer font-medium",
                filterMode === "unscheduled"
                  ? "bg-card text-foreground shadow-2xs font-bold"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Belum ({unscheduledCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode("scheduled")}
              className={cn(
                "flex-1 px-1.5 py-1 rounded-md text-center transition-colors cursor-pointer font-medium",
                filterMode === "scheduled"
                  ? "bg-card text-foreground shadow-2xs font-bold"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Terjadwal ({scheduledCount})
            </button>
          </div>
        </div>

        <div className="space-y-0.5">
          {filterMode === "all" && (
            <>
              <button
                type="button"
                onClick={() => {
                  onSelectIdea("none");
                  setOpen(false);
                }}
                className={cn(
                  "w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer text-left",
                  currentIdeaId === null
                    ? "bg-red-500/10 text-red-700 font-bold"
                    : "text-muted-foreground hover:bg-muted/60"
                )}
              >
                <span>(Kosongkan / Tidak Ada Konten)</span>
                {currentIdeaId === null && <Check className="h-3.5 w-3.5" />}
              </button>
              <div className="my-1 border-t border-border" />
            </>
          )}

          {filteredIdeas.length === 0 ? (
            <div className="text-center py-5 px-3 space-y-2">
              <div className="text-xs text-muted-foreground italic">
                {contentIdeas.length === 0
                  ? "Belum ada ide konten. Buat ide manual pertama Anda."
                  : "Tidak ada konten pada kategori filter ini."}
              </div>
              {onAddNewIdea && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setOpen(false);
                    onAddNewIdea();
                  }}
                  className="h-7 px-2.5 text-xs font-bold gap-1 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Tambah Ide Baru
                </Button>
              )}
            </div>
          ) : (
            filteredIdeas.map((idea) => {
              const isSelected = currentIdeaId === idea.id;
              const days = scheduledDaysMap[idea.id] || [];
              const isScheduled = days.length > 0;

              return (
                <div
                  key={idea.id}
                  className={cn(
                    "w-full flex items-start gap-1 rounded-md transition-colors",
                    isSelected
                      ? "bg-accent text-accent-foreground font-bold"
                      : "hover:bg-muted/60 text-foreground"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectIdea(String(idea.id));
                      setOpen(false);
                    }}
                    className="flex-1 min-w-0 flex items-start justify-between gap-2 px-2.5 py-2 text-xs cursor-pointer text-left"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {idea.platform === "instagram" ? (
                          <SiInstagram className="h-3 w-3 text-red-600 shrink-0" />
                        ) : (
                          <SiTiktok className="h-3 w-3 text-zinc-900 shrink-0" />
                        )}
                        <span className="font-bold text-[11px] shrink-0">#{idea.id}</span>
                        <span className="truncate font-semibold">{idea.title}</span>
                        {idea.isManual && (
                          <Badge
                            variant="secondary"
                            className="text-[9px] px-1 py-0 font-semibold shrink-0"
                          >
                            Manual
                          </Badge>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-1.5 pt-0.5">
                        <span className="text-[10px] text-muted-foreground truncate">
                          {idea.format} · {idea.time}
                        </span>

                        {/* BADGE PENANDA TERJADWAL ATAU BELUM */}
                        {isScheduled ? (
                          <Badge
                            variant="success"
                            className="text-[9px] px-1.5 py-0 font-bold shrink-0 bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300"
                          >
                            ✓ {days.length > 1 ? `${days.length}x: ` : ""}Tgl {days.join(", ")} {monthShort}
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="text-[9px] px-1.5 py-0 text-muted-foreground/80 font-medium shrink-0 border-border/80"
                          >
                            Belum Terjadwal
                          </Badge>
                        )}
                      </div>
                    </div>

                    {isSelected && (
                      <Check className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5 ml-1" />
                    )}
                  </button>

                  {idea.isManual && onEditIdea && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpen(false);
                        onEditIdea(idea);
                      }}
                      className="p-1.5 mt-1.5 mr-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0"
                      title="Edit atau hapus ide manual ini"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
