import type { ContentIdea, ManualContentIdeaItem } from "@/types/knowledge";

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

const MONTH_SHORT_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agt",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const YYYY_MM_RE = /^\d{4}-\d{2}$/;

export function formatMonthKey(year: number, monthZeroIndexed: number): string {
  return `${year}-${String(monthZeroIndexed + 1).padStart(2, "0")}`;
}

export function formatMonthLabel(monthKey: string, short = false): string {
  if (!YYYY_MM_RE.test(monthKey)) return "Semua Bulan";
  const [yStr, mStr] = monthKey.split("-");
  const mIdx = Number(mStr) - 1;
  const names = short ? MONTH_SHORT_ID : MONTH_NAMES_ID;
  if (mIdx < 0 || mIdx > 11) return monthKey;
  return `${names[mIdx]} ${yStr}`;
}

export function resolveIdeaTargetMonth(
  idea: Pick<ContentIdea, "targetMonth" | "defaultDate" | "weekGroup">
): string {
  if (idea.targetMonth && YYYY_MM_RE.test(idea.targetMonth)) {
    return idea.targetMonth;
  }
  if (idea.defaultDate && /^\d{4}-\d{2}-\d{2}$/.test(idea.defaultDate)) {
    return idea.defaultDate.slice(0, 7);
  }
  return "";
}

/**
 * Menggabungkan ide bawaan laporan (knowledge/<slug>/contentIdeas.ts) dengan
 * rekaman public.content_ideas (override ide bawaan, tombstone soft-delete, dan ide manual).
 */
export function mergeTenantContentIdeas(
  baseIdeas: ContentIdea[],
  storedRecords: ManualContentIdeaItem[],
  fallbackMonth = ""
): ContentIdea[] {
  const overrideByBaseId = new Map<number, ManualContentIdeaItem>();
  const customRecords: ManualContentIdeaItem[] = [];

  for (const rec of storedRecords) {
    if (rec.baseIdeaId !== null && rec.baseIdeaId !== undefined) {
      overrideByBaseId.set(rec.baseIdeaId, rec);
    } else if (!rec.isDeleted) {
      customRecords.push(rec);
    }
  }

  const mergedDefaults: ContentIdea[] = [];
  for (const base of baseIdeas) {
    const baseMonth = resolveIdeaTargetMonth(base) || fallbackMonth;
    const override = overrideByBaseId.get(base.id);
    if (override) {
      if (override.isDeleted) continue;
      const resolvedMonth =
        override.targetMonth && YYYY_MM_RE.test(override.targetMonth)
          ? override.targetMonth
          : baseMonth;
      mergedDefaults.push({
        ...base,
        id: base.id,
        title: override.title,
        platform: override.platform,
        format:
          override.format ||
          (override.platform === "instagram"
            ? "IG Reels · Video 20 dtk"
            : "TikTok · Video 30 dtk"),
        pilar: override.pilar || "Umum",
        time: override.time || "19:00 WIB",
        weekGroup: override.weekGroup || base.weekGroup,
        hook: override.hook,
        alur: override.alur,
        cta: override.cta,
        caption: override.caption || base.caption || undefined,
        dasarReport: override.dasarReport,
        catatan: override.catatan || undefined,
        targetMonth: resolvedMonth,
        isManual: false,
        isEditedDefault: true,
        baseIdeaId: base.id,
        remoteId: override.id,
      });
    } else {
      mergedDefaults.push({
        ...base,
        targetMonth: baseMonth,
        isManual: false,
        isEditedDefault: false,
        baseIdeaId: base.id,
      });
    }
  }

  const convertedManual: ContentIdea[] = customRecords.map((m) => ({
    id: m.ideaNumber,
    title: m.title,
    defaultDate: "",
    defaultDayName: "",
    targetMonth:
      m.targetMonth && YYYY_MM_RE.test(m.targetMonth)
        ? m.targetMonth
        : fallbackMonth,
    time: m.time || "19:00 WIB",
    platform: m.platform,
    format:
      m.format ||
      (m.platform === "instagram"
        ? "IG Reels · Video 20 dtk"
        : "TikTok · Video 30 dtk"),
    pilar: m.pilar || "Umum",
    weekGroup: m.weekGroup || "Ide Manual",
    hook: m.hook,
    alur: m.alur,
    cta: m.cta,
    caption: m.caption || undefined,
    dasarReport: m.dasarReport,
    catatan: m.catatan || undefined,
    isManual: true,
    isEditedDefault: false,
    baseIdeaId: null,
    remoteId: m.id,
  }));

  return [...mergedDefaults, ...convertedManual];
}
