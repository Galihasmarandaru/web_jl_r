import * as React from "react";
import { Calendar as CalendarIcon, Loader2, RotateCcw, Save, Trash2 } from "lucide-react";
import { SiInstagram, SiTiktok } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { DatePicker, MonthPicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ResponsiveModal } from "@/components/ui/ResponsiveModal";
import { cn } from "@/lib/utils";

export interface ContentIdeaFormState {
  mode: "add" | "edit";
  remoteId?: string;
  ideaNumber?: number;
  baseIdeaId?: number | null;
  targetMonth: string; // YYYY-MM
  title: string;
  platform: "instagram" | "tiktok";
  format: string;
  pilar: string;
  time: string;
  hook: string;
  alur: string;
  cta: string;
  caption: string;
  dasarReport: string;
  catatan: string;
  scheduleDate: string;
}

const DEFAULT_PILAR_SUGGESTIONS = [
  "Edukasi",
  "Autentik",
  "Lifestyle",
  "Behind the Scene",
  "Testimoni",
  "Penawaran",
];

const DEFAULT_FORMAT_BY_PLATFORM: Record<"instagram" | "tiktok", string> = {
  instagram: "IG Reels · Video 20 dtk",
  tiktok: "TikTok · Video 30 dtk",
};

const DEFAULT_TIME_BY_PLATFORM: Record<"instagram" | "tiktok", string> = {
  instagram: "19:00 WIB",
  tiktok: "18:00 WIB",
};

export function createInitialIdeaFormState(
  scheduleDate = "",
  defaultTargetMonth = ""
): ContentIdeaFormState {
  const inferredMonth =
    scheduleDate && /^\d{4}-\d{2}-\d{2}$/.test(scheduleDate)
      ? scheduleDate.slice(0, 7)
      : defaultTargetMonth;
  return {
    mode: "add",
    baseIdeaId: null,
    targetMonth: inferredMonth,
    title: "",
    platform: "instagram",
    format: DEFAULT_FORMAT_BY_PLATFORM.instagram,
    pilar: "Edukasi",
    time: DEFAULT_TIME_BY_PLATFORM.instagram,
    hook: "",
    alur: "",
    cta: "",
    caption: "",
    dasarReport: "",
    catatan: "",
    scheduleDate,
  };
}

export function ContentIdeaFormModal({
  formState,
  onChange,
  onClose,
  onSubmit,
  onDelete,
  onRestoreDefault,
  canRestoreDefault,
  formError,
  isSaving,
}: {
  formState: ContentIdeaFormState | null;
  onChange: React.Dispatch<React.SetStateAction<ContentIdeaFormState | null>>;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  onDelete?: () => void;
  onRestoreDefault?: () => void;
  canRestoreDefault?: boolean;
  formError: string | null;
  isSaving: boolean;
}) {
  const [confirmDelete, setConfirmDelete] = React.useState(false);

  React.useEffect(() => {
    setConfirmDelete(false);
  }, [formState?.mode, formState?.remoteId]);

  if (!formState) return null;

  const isEdit = formState.mode === "edit";

  const handlePlatformChange = (nextPlatform: "instagram" | "tiktok") => {
    onChange((prev) => {
      if (!prev) return null;
      const shouldUpdateFormat =
        !prev.format.trim() ||
        prev.format === DEFAULT_FORMAT_BY_PLATFORM.instagram ||
        prev.format === DEFAULT_FORMAT_BY_PLATFORM.tiktok;
      const shouldUpdateTime =
        !prev.time.trim() ||
        prev.time === DEFAULT_TIME_BY_PLATFORM.instagram ||
        prev.time === DEFAULT_TIME_BY_PLATFORM.tiktok;

      return {
        ...prev,
        platform: nextPlatform,
        format: shouldUpdateFormat
          ? DEFAULT_FORMAT_BY_PLATFORM[nextPlatform]
          : prev.format,
        time: shouldUpdateTime ? DEFAULT_TIME_BY_PLATFORM[nextPlatform] : prev.time,
      };
    });
  };

  return (
    <ResponsiveModal
      open={Boolean(formState)}
      onClose={onClose}
      maxWidthClass="max-w-2xl"
      title={isEdit ? `Edit Ide Konten #${formState.ideaNumber ?? ""}` : "Tambah Ide Konten Baru"}
      subtitle={
        isEdit
          ? "Perbarui rincian ide konten manual Anda. Perubahan otomatis tersinkronisasi."
          : "Tambahkan ide konten baru secara manual ke daftar ide dan jadwalkan ke kalender."
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        {formError && (
          <div className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
            {formError}
          </div>
        )}

        {/* JUDUL & PLATFORM */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2 space-y-1.5">
            <Label htmlFor="idea-title" className="text-xs font-bold">
              Judul / Ide Konten <span className="text-red-600">*</span>
            </Label>
            <Input
              id="idea-title"
              placeholder="Contoh: 3 Kesalahan yang Sering Terjadi Saat..."
              value={formState.title}
              onChange={(e) =>
                onChange((prev) => (prev ? { ...prev, title: e.target.value } : null))
              }
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-bold">
              Platform <span className="text-red-600">*</span>
            </Label>
            <div className="grid grid-cols-2 gap-1.5 h-10 p-1 rounded-md border border-input bg-muted/30">
              <button
                type="button"
                onClick={() => handlePlatformChange("instagram")}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-sm text-xs font-bold transition-colors cursor-pointer",
                  formState.platform === "instagram"
                    ? "bg-card text-foreground shadow-xs border border-border"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <SiInstagram className="h-3.5 w-3.5 text-red-600" />
                <span>IG</span>
              </button>
              <button
                type="button"
                onClick={() => handlePlatformChange("tiktok")}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-sm text-xs font-bold transition-colors cursor-pointer",
                  formState.platform === "tiktok"
                    ? "bg-card text-foreground shadow-xs border border-border"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <SiTiktok className="h-3.5 w-3.5 text-zinc-900" />
                <span>TikTok</span>
              </button>
            </div>
          </div>
        </div>

        {/* 1. HOOK 3 DETIK PERTAMA */}
        <div className="space-y-1.5">
          <Label htmlFor="idea-hook" className="text-xs font-bold text-primary">
            1. Hook 3 Detik Pertama <span className="text-red-600">*</span>
          </Label>
          <textarea
            id="idea-hook"
            rows={2}
            placeholder="Contoh: &ldquo;Stop scroll kalau kamu masih sering mengalami ini...&rdquo;"
            value={formState.hook}
            onChange={(e) =>
              onChange((prev) => (prev ? { ...prev, hook: e.target.value } : null))
            }
            required
            className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>

        {/* 2. ALUR ADEGAN / VISUAL */}
        <div className="space-y-1.5">
          <Label htmlFor="idea-alur" className="text-xs font-bold">
            2. Alur Adegan / Visual <span className="text-red-600">*</span>
          </Label>
          <textarea
            id="idea-alur"
            rows={3}
            placeholder="Contoh: Shot pembuka close-up ekspresi -> transisi cepat ke situasi utama -> tunjukkan hasil akhir."
            value={formState.alur}
            onChange={(e) =>
              onChange((prev) => (prev ? { ...prev, alur: e.target.value } : null))
            }
            required
            className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>

        {/* 3. CALL TO ACTION (CTA) */}
        <div className="space-y-1.5">
          <Label htmlFor="idea-cta" className="text-xs font-bold text-emerald-700">
            3. Call to Action (CTA) <span className="text-red-600">*</span>
          </Label>
          <textarea
            id="idea-cta"
            rows={2}
            placeholder="Contoh: &ldquo;Simpan postingan ini atau tulis pendapatmu di komentar!&rdquo;"
            value={formState.cta}
            onChange={(e) =>
              onChange((prev) => (prev ? { ...prev, cta: e.target.value } : null))
            }
            required
            className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>

        {/* 4. CAPTION SIAP POST (OPSIONAL) */}
        <div className="space-y-1.5">
          <Label htmlFor="idea-caption" className="text-xs font-bold">
            4. Caption Siap Post (termasuk semboyan &amp; hashtag){" "}
            <span className="text-muted-foreground font-normal">(Opsional)</span>
          </Label>
          <textarea
            id="idea-caption"
            rows={4}
            placeholder="Tulis caption lengkap siap salin beserta semboyan brand dan hashtag di bagian akhir..."
            value={formState.caption}
            onChange={(e) =>
              onChange((prev) =>
                prev ? { ...prev, caption: e.target.value } : null
              )
            }
            className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>

        {/* 5. ALASAN DATA DARI LAPORAN (OPSIONAL) */}
        <div className="space-y-1.5">
          <Label htmlFor="idea-dasar-report" className="text-xs font-bold">
            5. Alasan Data dari Laporan{" "}
            <span className="text-muted-foreground font-normal">(Opsional)</span>
          </Label>
          <textarea
            id="idea-dasar-report"
            rows={2}
            placeholder="Opsional — contoh: Topik serupa pada laporan Oktober 2026 meraih tayangan & interaksi tertinggi."
            value={formState.dasarReport}
            onChange={(e) =>
              onChange((prev) =>
                prev ? { ...prev, dasarReport: e.target.value } : null
              )
            }
            className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>

        {/* METADATA KARTU KALENDER & PENJADWALAN OPSIONAL */}
        <div className="rounded-xl border border-border bg-muted/20 p-3.5 space-y-3">
          <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Pengaturan Tampilan Kartu &amp; Jadwal (Opsional / Default Praktis)
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="idea-pilar" className="text-xs font-bold">
                Pilar Konten
              </Label>
              <Input
                id="idea-pilar"
                placeholder="Contoh: Edukasi"
                value={formState.pilar}
                onChange={(e) =>
                  onChange((prev) => (prev ? { ...prev, pilar: e.target.value } : null))
                }
              />
              <div className="flex flex-wrap gap-1 pt-0.5">
                {DEFAULT_PILAR_SUGGESTIONS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() =>
                      onChange((prev) => (prev ? { ...prev, pilar: p } : null))
                    }
                    className={cn(
                      "px-1.5 py-0.5 rounded text-[10px] border transition-colors cursor-pointer",
                      formState.pilar === p
                        ? "bg-primary text-primary-foreground border-primary font-bold"
                        : "bg-card text-muted-foreground border-border hover:text-foreground"
                    )}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="idea-format" className="text-xs font-bold">
                Format Konten
              </Label>
              <Input
                id="idea-format"
                placeholder="Contoh: IG Reels · Video 20 dtk"
                value={formState.format}
                onChange={(e) =>
                  onChange((prev) => (prev ? { ...prev, format: e.target.value } : null))
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="idea-time" className="text-xs font-bold">
                Jam Tayang
              </Label>
              <Input
                id="idea-time"
                placeholder="Contoh: 19:00 WIB"
                value={formState.time}
                onChange={(e) =>
                  onChange((prev) => (prev ? { ...prev, time: e.target.value } : null))
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="space-y-1.5">
              <Label htmlFor="idea-target-month" className="text-xs font-bold flex items-center gap-1.5">
                <CalendarIcon className="h-3.5 w-3.5 text-primary" />
                Bulan Target <span className="text-red-600">*</span>
              </Label>
              <MonthPicker
                id="idea-target-month"
                value={formState.targetMonth}
                onChange={(nextMonth) =>
                  onChange((prev) =>
                    prev ? { ...prev, targetMonth: nextMonth } : null
                  )
                }
                placeholder="Pilih bulan target..."
              />
            </div>

            {!isEdit && (
              <div className="space-y-1.5">
                <Label htmlFor="idea-schedule-date" className="text-xs font-bold flex items-center gap-1.5">
                  <CalendarIcon className="h-3.5 w-3.5 text-red-600" />
                  Langsung Jadwalkan ke Tanggal{" "}
                  <span className="text-muted-foreground font-normal">(Opsional)</span>
                </Label>
                <DatePicker
                  id="idea-schedule-date"
                  value={formState.scheduleDate}
                  defaultMonth={formState.targetMonth}
                  clearable
                  placeholder="Pilih tanggal tayang (opsional)..."
                  onChange={(nextDate) =>
                    onChange((prev) => {
                      if (!prev) return null;
                      const nextMonth =
                        nextDate && /^\d{4}-\d{2}-\d{2}$/.test(nextDate)
                          ? nextDate.slice(0, 7)
                          : prev.targetMonth;
                      return { ...prev, scheduleDate: nextDate, targetMonth: nextMonth };
                    })
                  }
                />
              </div>
            )}

            <div className={cn("space-y-1.5", !isEdit && "sm:col-span-2")}>
              <Label htmlFor="idea-catatan" className="text-xs font-bold">
                Catatan Khusus{" "}
                <span className="text-muted-foreground font-normal">(Opsional)</span>
              </Label>
              <Input
                id="idea-catatan"
                placeholder="Opsional — pengingat properti, audio, atau kebutuhan syuting"
                value={formState.catatan}
                onChange={(e) =>
                  onChange((prev) => (prev ? { ...prev, catatan: e.target.value } : null))
                }
              />
            </div>
          </div>
        </div>

        {/* FOOTER ACTIONS */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5 pt-3 border-t border-border">
          <div className="flex flex-wrap items-center gap-2">
            {isEdit && onDelete && (
              confirmDelete ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-red-600">
                    Hapus ide ini?
                  </span>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    disabled={isSaving}
                    onClick={onDelete}
                    className="h-8 text-xs font-bold cursor-pointer"
                  >
                    Ya, Hapus
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={isSaving}
                    onClick={() => setConfirmDelete(false)}
                    className="h-8 text-xs cursor-pointer"
                  >
                    Batal
                  </Button>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={isSaving}
                  onClick={() => setConfirmDelete(true)}
                  className="w-full sm:w-auto text-xs gap-1.5 cursor-pointer justify-center"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Hapus Ide
                </Button>
              )
            )}
            {isEdit && canRestoreDefault && onRestoreDefault && !confirmDelete && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isSaving}
                onClick={onRestoreDefault}
                className="text-xs gap-1.5 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Pulihkan Bawaan
              </Button>
            )}
          </div>

          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isSaving}
              className="cursor-pointer"
            >
              Batal
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isSaving}
              className="gap-1.5 font-bold cursor-pointer"
            >
              {isSaving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              <span>{isEdit ? "Simpan Perubahan" : "Simpan Ide"}</span>
            </Button>
          </div>
        </div>
      </form>
    </ResponsiveModal>
  );
}
