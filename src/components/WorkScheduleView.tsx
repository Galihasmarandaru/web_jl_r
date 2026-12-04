import * as React from "react";
import {
  AlertCircle,
  Briefcase,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  Layers,
  Pencil,
  Plus,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ResponsiveModal } from "@/components/ui/ResponsiveModal";
import { useTenantCollection } from "@/hooks/useTenantCollection";
import {
  deleteWorkScheduleFromSupabase,
  fetchWorkSchedulesFromSupabase,
  insertWorkScheduleToSupabase,
  updateWorkScheduleInSupabase,
} from "@/lib/supabase";
import { cn } from "@/lib/utils";
import type {
  TenantOperationsConfig,
  TenantProfile,
  WorkScheduleItem,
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

export function WorkScheduleView({
  tenant,
  operationsConfig,
}: {
  tenant: TenantProfile;
  operationsConfig?: TenantOperationsConfig;
}) {
  const [currentYear, setCurrentYear] = React.useState(tenant.scheduleDefaultYear);
  const [currentMonth, setCurrentMonth] = React.useState(tenant.scheduleDefaultMonth);

  const { items, updateItems, syncError, setSyncError } =
    useTenantCollection<WorkScheduleItem>(
      tenant.slug,
      "portal_work_schedule",
      fetchWorkSchedulesFromSupabase
    );

  const [formModal, setFormModal] = React.useState<{
    mode: "add" | "edit";
    dateStr: string;
    itemId?: string;
    activity: string;
    pic: string;
  } | null>(null);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);

  const [draggedItemId, setDraggedItemId] = React.useState<string | null>(null);
  const [dragOverDate, setDragOverDate] = React.useState<string | null>(null);

  // Reset state when switching tenant
  React.useEffect(() => {
    setCurrentYear(tenant.scheduleDefaultYear);
    setCurrentMonth(tenant.scheduleDefaultMonth);
    setFormModal(null);
    setFormError(null);
  }, [tenant.slug, tenant.scheduleDefaultYear, tenant.scheduleDefaultMonth]);

  React.useEffect(() => {
    const handleGlobalDragEnd = () => {
      setDraggedItemId(null);
      setDragOverDate(null);
    };
    window.addEventListener("dragend", handleGlobalDragEnd);
    window.addEventListener("drop", handleGlobalDragEnd);
    return () => {
      window.removeEventListener("dragend", handleGlobalDragEnd);
      window.removeEventListener("drop", handleGlobalDragEnd);
    };
  }, []);

  const handleOpenAdd = (dateStr: string) => {
    setFormError(null);
    setFormModal({
      mode: "add",
      dateStr,
      activity: "",
      pic: "",
    });
  };

  const handleOpenEdit = (item: WorkScheduleItem) => {
    setFormError(null);
    setFormModal({
      mode: "edit",
      dateStr: item.workDate,
      itemId: item.id,
      activity: item.activity,
      pic: item.pic,
    });
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formModal) return;
    const trimmedActivity = formModal.activity.trim();
    const trimmedPic = formModal.pic.trim();
    if (!trimmedActivity || !trimmedPic || !formModal.dateStr) {
      setFormError("Tanggal, nama aktivitas, dan PIC wajib diisi.");
      return;
    }

    setIsSaving(true);
    setSyncError(null);
    try {
      if (formModal.mode === "add") {
        const tempId = `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const optimisticItem: WorkScheduleItem = {
          id: tempId,
          tenantSlug: tenant.slug,
          workDate: formModal.dateStr,
          activity: trimmedActivity,
          pic: trimmedPic,
          createdAt: new Date().toISOString(),
        };
        updateItems((prev) => [...prev, optimisticItem]);
        setFormModal(null);

        const created = await insertWorkScheduleToSupabase(
          tenant.slug,
          formModal.dateStr,
          trimmedActivity,
          trimmedPic
        );
        if (created) {
          updateItems((prev) =>
            prev.map((it) => (it.id === tempId ? created : it))
          );
        } else {
          setSyncError("Jadwal disimpan di perangkat, gagal sinkron ke server.");
        }
      } else if (formModal.mode === "edit" && formModal.itemId) {
        const targetId = formModal.itemId;
        updateItems((prev) =>
          prev.map((it) =>
            it.id === targetId
              ? {
                  ...it,
                  workDate: formModal.dateStr,
                  activity: trimmedActivity,
                  pic: trimmedPic,
                  updatedAt: new Date().toISOString(),
                }
              : it
          )
        );
        setFormModal(null);

        if (targetId.startsWith("local-")) {
          const created = await insertWorkScheduleToSupabase(
            tenant.slug,
            formModal.dateStr,
            trimmedActivity,
            trimmedPic
          );
          if (created) {
            updateItems((prev) =>
              prev.map((it) => (it.id === targetId ? created : it))
            );
          }
        } else {
          const ok = await updateWorkScheduleInSupabase(tenant.slug, targetId, {
            workDate: formModal.dateStr,
            activity: trimmedActivity,
            pic: trimmedPic,
          });
          if (!ok) {
            setSyncError("Perubahan disimpan lokal, gagal memperbarui server.");
          }
        }
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteItem = async (id: string) => {
    setSyncError(null);
    updateItems((prev) => prev.filter((it) => it.id !== id));
    const ok = await deleteWorkScheduleFromSupabase(tenant.slug, id);
    if (!ok) {
      setSyncError("Gagal menghapus jadwal dari server.");
    }
  };

  const handleMoveItemToDate = async (itemId: string, newDateStr: string) => {
    const target = items.find((it) => it.id === itemId);
    if (!target || target.workDate === newDateStr) return;

    setSyncError(null);
    updateItems((prev) =>
      prev.map((it) =>
        it.id === itemId
          ? { ...it, workDate: newDateStr, updatedAt: new Date().toISOString() }
          : it
      )
    );
    if (!itemId.startsWith("local-")) {
      const ok = await updateWorkScheduleInSupabase(tenant.slug, itemId, {
        workDate: newDateStr,
      });
      if (!ok) {
        setSyncError("Gagal memindahkan tanggal jadwal di server.");
      }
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

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay();
  const startOffset = (firstDayOfWeek + 6) % 7;
  const prevMonthDays = new Date(currentYear, currentMonth, 0).getDate();
  const monthPrefix = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}`;

  const itemsByDate = React.useMemo(() => {
    const map: Record<string, WorkScheduleItem[]> = {};
    for (const item of items) {
      if (!map[item.workDate]) map[item.workDate] = [];
      map[item.workDate].push(item);
    }
    return map;
  }, [items]);

  const monthItems = React.useMemo(
    () => items.filter((it) => it.workDate.startsWith(monthPrefix)),
    [items, monthPrefix]
  );

  const uniquePicsInMonth = React.useMemo(() => {
    const s = new Set<string>();
    for (const it of monthItems) {
      if (it.pic.trim()) s.add(it.pic.trim().toLowerCase());
    }
    return s.size;
  }, [monthItems]);

  const activeDaysInMonth = React.useMemo(() => {
    const s = new Set<string>();
    for (const it of monthItems) {
      s.add(it.workDate);
    }
    return s.size;
  }, [monthItems]);

  const isDefaultMonth =
    currentYear === tenant.scheduleDefaultYear &&
    currentMonth === tenant.scheduleDefaultMonth;

  const defaultTodayStr = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-01`;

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

      {/* TOP HEADER CONTROLS */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-card border border-border p-4 sm:p-5 rounded-2xl shadow-xs">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="brand" className="gap-1 font-bold">
              <Briefcase className="h-3 w-3" /> Jadwal Kerja
            </Badge>
            <span className="text-xs text-muted-foreground">
              Manajemen Aktivitas &amp; PIC Tim
            </span>
          </div>
          <h2 className="text-lg sm:text-2xl font-extrabold tracking-tight mt-1 text-foreground">
            Kalender Jadwal Kerja &amp; Penugasan PIC
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            size="sm"
            onClick={() => handleOpenAdd(defaultTodayStr)}
            className="h-8 px-3 text-xs gap-1.5 font-bold cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Tambah Jadwal
          </Button>
        </div>
      </div>

      {/* MONTH NAVIGATOR & STATS BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-muted/30 border border-border/80 px-3 sm:px-4 py-3 rounded-xl">
        <div className="flex items-center justify-between sm:justify-start gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={handlePrevMonth}
            className="h-8 w-8 rounded-lg cursor-pointer shrink-0"
            title="Bulan Sebelumnya"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <div className="flex items-center justify-center flex-wrap gap-1.5 min-w-0 px-1 text-center">
            <span className="text-sm sm:text-base font-extrabold text-foreground">
              {MONTH_NAMES_ID[currentMonth]} {currentYear}
            </span>
            {isDefaultMonth && (
              <Badge variant="brand" className="text-[10px] px-1.5 py-0 font-bold">
                Bulan Aktif
              </Badge>
            )}
          </div>

          <Button
            variant="outline"
            size="icon"
            onClick={handleNextMonth}
            className="h-8 w-8 rounded-lg cursor-pointer shrink-0"
            title="Bulan Berikutnya"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {/* STATS CHIPS */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-semibold flex items-center gap-1.5 shadow-2xs">
            <Layers className="h-3.5 w-3.5 text-primary" />
            <span className="text-muted-foreground">Aktivitas:</span>
            <span className="font-bold text-foreground">{monthItems.length}</span>
          </div>

          <div className="rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-semibold flex items-center gap-1.5 shadow-2xs">
            <CalendarIcon className="h-3.5 w-3.5 text-primary" />
            <span className="text-muted-foreground">Hari Terisi:</span>
            <span className="font-bold text-foreground">{activeDaysInMonth}</span>
          </div>

          <div className="rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-semibold flex items-center gap-1.5 shadow-2xs">
            <Users className="h-3.5 w-3.5 text-primary" />
            <span className="text-muted-foreground">PIC:</span>
            <span className="font-bold text-foreground">{uniquePicsInMonth}</span>
          </div>
        </div>
      </div>

      {/* VIEW: CALENDAR GRID */}
      <Card className="overflow-hidden border border-border">
        <div className="xl:hidden flex items-center justify-between gap-2 text-[11px] text-muted-foreground bg-muted/40 px-3 py-2 border-b border-border">
          <span className="flex items-center gap-1.5 font-medium">
            ↔ <span>Geser kalender ke samping</span>
          </span>
        </div>

        <CardContent className="p-0 overflow-x-auto">
          <div className="min-w-[980px] xl:min-w-0">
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

                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const dayNum = i + 1;
                  const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(
                    2,
                    "0"
                  )}-${String(dayNum).padStart(2, "0")}`;
                  const dayItems = itemsByDate[dateStr] ?? [];
                  const hasItems = dayItems.length > 0;
                  const dayOfWeek = (startOffset + i) % 7;
                  const isWeekend = dayOfWeek >= 5;
                  const isDragTarget = dragOverDate === dateStr && draggedItemId !== null;

                  return (
                    <div
                      key={dateStr}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = "move";
                        if (draggedItemId && dragOverDate !== dateStr) {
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
                        const itemId = e.dataTransfer.getData("text/plain") || draggedItemId;
                        if (itemId) {
                          handleMoveItemToDate(itemId, dateStr);
                        }
                        setDraggedItemId(null);
                        setDragOverDate(null);
                      }}
                      className={cn(
                        "min-h-40 min-w-0 overflow-hidden bg-card p-2 flex flex-col justify-between transition-all duration-150 relative group",
                        hasItems && "bg-muted/5",
                        isDragTarget &&
                          "ring-2 ring-primary ring-inset bg-primary/10 shadow-lg z-20"
                      )}
                    >
                      <div className="flex items-center justify-between gap-1 mb-1.5 min-w-0">
                        <div className="flex items-center gap-1 shrink-0">
                          <span
                            className={cn(
                              "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                              hasItems
                                ? isWeekend
                                  ? "bg-red-600 text-white"
                                  : "bg-primary text-primary-foreground"
                                : isWeekend
                                  ? "text-red-600"
                                  : "text-foreground"
                            )}
                          >
                            {dayNum}
                          </span>
                          <span className="text-[10px] text-muted-foreground font-medium hidden xl:inline">
                            {DAY_NAMES_SHORT[dayOfWeek]}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleOpenAdd(dateStr)}
                          className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md border border-border/80 bg-card text-[10px] font-bold text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors cursor-pointer shadow-2xs shrink-0 whitespace-nowrap"
                          title="Tambah aktivitas & PIC pada tanggal ini"
                        >
                          <Plus className="h-2.5 w-2.5 shrink-0" />
                          <span>Tambah</span>
                        </button>
                      </div>

                      {hasItems ? (
                        <div className="space-y-1.5 flex-1 min-w-0">
                          {dayItems.map((item) => (
                            <div
                              key={item.id}
                              draggable={true}
                              onDragStart={(e) => {
                                setDraggedItemId(item.id);
                                e.dataTransfer.setData("text/plain", item.id);
                                e.dataTransfer.effectAllowed = "move";
                              }}
                              onDragEnd={() => {
                                setDraggedItemId(null);
                                setDragOverDate(null);
                              }}
                              className={cn(
                                "rounded-xl border border-primary/35 bg-card p-2 text-left transition-all duration-150 cursor-grab active:cursor-grabbing hover:border-primary hover:shadow-sm space-y-1 min-w-0 overflow-hidden",
                                draggedItemId === item.id && "opacity-40 border-dashed"
                              )}
                            >
                              <div className="flex items-start justify-between gap-1 min-w-0">
                                <div className="flex items-start gap-1 min-w-0 flex-1">
                                  <GripVertical className="h-3 w-3 text-muted-foreground/60 shrink-0 mt-0.5" />
                                  <span
                                    onClick={() => handleOpenEdit(item)}
                                    className="text-xs font-bold text-foreground leading-snug line-clamp-2 break-words cursor-pointer hover:text-primary"
                                  >
                                    {item.activity}
                                  </span>
                                </div>
                                <div className="flex items-center gap-0.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenEdit(item)}
                                    className="p-1 rounded text-muted-foreground/70 hover:text-foreground cursor-pointer"
                                    title="Edit aktivitas, PIC & tanggal"
                                  >
                                    <Pencil className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteItem(item.id)}
                                    className="p-1 rounded text-muted-foreground/70 hover:text-red-600 cursor-pointer"
                                    title="Hapus aktivitas"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>

                              <div className="flex items-center justify-between pt-1 border-t border-border/50 min-w-0">
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded-md truncate max-w-full">
                                  <UserCheck className="h-2.5 w-2.5 shrink-0 text-primary" />
                                  <span className="truncate">PIC: {item.pic}</span>
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleOpenAdd(dateStr)}
                          className={cn(
                            "flex-1 flex items-center justify-center border border-dashed border-border/60 rounded-xl p-2 text-center group-hover:border-primary/40 transition-colors cursor-pointer w-full",
                            isDragTarget && "border-primary bg-primary/10 border-solid"
                          )}
                        >
                          <span className="text-[11px] text-muted-foreground/70 group-hover:text-primary group-hover:font-bold transition-colors">
                            + Jadwal Kerja
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })}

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

      {/* MODAL FORM TAMBAH / EDIT AKTIVITAS & PIC */}
      <ResponsiveModal
        open={Boolean(formModal)}
        onClose={() => setFormModal(null)}
        title={formModal?.mode === "add" ? "Tambah Jadwal Kerja" : "Edit Jadwal Kerja"}
        subtitle="Isi tanggal, nama aktivitas, dan PIC yang bertanggung jawab"
        maxWidthClass="max-w-md"
      >
        {formModal && (
          <form onSubmit={handleSaveForm} className="space-y-4">
            {formError && (
              <Alert variant="destructive" className="py-2 px-3">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <AlertDescription className="text-xs font-medium ml-1">
                  {formError}
                </AlertDescription>
              </Alert>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="work-date" className="text-xs font-bold text-foreground">
                Tanggal Kerja
              </Label>
              <DatePicker
                id="work-date"
                value={formModal.dateStr}
                onChange={(nextDate) =>
                  setFormModal((prev) =>
                    prev ? { ...prev, dateStr: nextDate } : null
                  )
                }
                placeholder="Pilih tanggal kerja..."
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="work-activity" className="text-xs font-bold text-foreground">
                Nama Aktivitas / Pekerjaan
              </Label>
              <Input
                id="work-activity"
                type="text"
                placeholder={
                  operationsConfig?.placeholders?.workActivity ??
                  "Contoh: Produksi Konten / Editing"
                }
                value={formModal.activity}
                onChange={(e) => {
                  setFormError(null);
                  setFormModal((prev) =>
                    prev ? { ...prev, activity: e.target.value } : null
                  );
                }}
                required
                autoFocus
                className="text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="work-pic" className="text-xs font-bold text-foreground">
                PIC (Penanggung Jawab)
              </Label>
              <Input
                id="work-pic"
                type="text"
                placeholder={
                  operationsConfig?.placeholders?.workPic ?? "Contoh: Nama PIC Tim"
                }
                value={formModal.pic}
                onChange={(e) => {
                  setFormError(null);
                  setFormModal((prev) =>
                    prev ? { ...prev, pic: e.target.value } : null
                  );
                }}
                required
                className="text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-border">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setFormModal(null)}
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
                {isSaving ? "Menyimpan..." : "Simpan Jadwal"}
              </Button>
            </div>
          </form>
        )}
      </ResponsiveModal>
    </div>
  );
}
