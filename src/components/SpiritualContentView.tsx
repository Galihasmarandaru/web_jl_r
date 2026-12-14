import * as React from "react";
import {
  Activity,
  AlertCircle,
  BookOpen,
  Check,
  Clapperboard,
  Copy,
  FileImage,
  Mic,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTenantCollection } from "@/hooks/useTenantCollection";
import {
  deleteHealthyContentFromSupabase,
  deleteSpiritualContentFromSupabase,
  fetchHealthyContentsFromSupabase,
  fetchSpiritualContentsFromSupabase,
  isSupabaseConfigured,
  upsertHealthyContentToSupabase,
  upsertSpiritualContentToSupabase,
} from "@/lib/supabase";
import { cn } from "@/lib/utils";
import type {
  HealthyContentItem,
  SpiritualContentItem,
  SpiritualProductionStatus,
  SpiritualStoryStatus,
  TenantProfile,
  TenantSlug,
} from "@/types/knowledge";

const STORY_STATUS_OPTIONS: SpiritualStoryStatus[] = [
  "Konsep",
  "Pengalaman Terkonfirmasi",
];

const PRODUCTION_STATUS_OPTIONS: SpiritualProductionStatus[] = [
  "Draft",
  "Siap Rekam",
  "Sudah Dipost",
];

const PRODUCTION_BADGE_STYLE: Record<SpiritualProductionStatus, string> = {
  Draft:
    "bg-zinc-200/90 text-zinc-900 border-zinc-300 dark:bg-zinc-800 dark:text-zinc-100 dark:border-zinc-700",
  "Siap Rekam": "bg-amber-600 text-white border-amber-600 [&>svg]:text-white",
  "Sudah Dipost": "bg-emerald-700 text-white border-emerald-700 [&>svg]:text-white",
};

const STORY_BADGE_STYLE: Record<SpiritualStoryStatus, string> = {
  Konsep: "bg-sky-100 text-sky-900 border-sky-200",
  "Pengalaman Terkonfirmasi": "bg-emerald-100 text-emerald-900 border-emerald-200",
};

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  if (typeof document !== "undefined") {
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.top = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand("copy");
      document.body.removeChild(textarea);
      return copied;
    } catch {
      return false;
    }
  }
  return false;
}

function formatUpdatedDate(iso?: string): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

type FormState = {
  id?: string;
  title: string;
  platform: string;
  estimatedDuration: string;
  audienceState: string;
  coreValue: string;
  storyStatus: SpiritualStoryStatus;
  productionStatus: SpiritualProductionStatus;
  narrator: string;
  bibleReference: string;
  internalNotes: string;
  storyboardPrompt: string;
  row1AnimationPrompt: string;
  row2AnimationPrompt: string;
  row3AnimationPrompt: string;
  voiceoverScript: string;
  facebookCaption: string;
};

const EMPTY_FORM: FormState = {
  title: "",
  platform: "Facebook",
  estimatedDuration: "≤ 30 detik",
  audienceState: "",
  coreValue: "",
  storyStatus: "Konsep",
  productionStatus: "Siap Rekam",
  narrator: "Galih",
  bibleReference: "",
  internalNotes: "",
  storyboardPrompt: "",
  row1AnimationPrompt: "",
  row2AnimationPrompt: "",
  row3AnimationPrompt: "",
  voiceoverScript: "",
  facebookCaption: "",
};

type ContentVariant = "spiritual" | "healthy";

function healthyToUnified(item: HealthyContentItem): SpiritualContentItem {
  return {
    id: item.id,
    tenantSlug: item.tenantSlug,
    title: item.title,
    platform: item.platform,
    estimatedDuration: item.estimatedDuration,
    audienceState: item.audienceState,
    coreValue: item.coreValue,
    storyStatus: item.storyStatus,
    productionStatus: item.productionStatus,
    narrator: item.narrator,
    bibleReference: item.healthReference,
    internalNotes: item.internalNotes,
    storyboardPrompt: item.storyboardPrompt,
    row1AnimationPrompt: item.row1AnimationPrompt,
    row2AnimationPrompt: item.row2AnimationPrompt,
    row3AnimationPrompt: item.row3AnimationPrompt,
    voiceoverScript: item.voiceoverScript,
    facebookCaption: item.caption,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

async function fetchHealthyUnified(
  tenantSlug: TenantSlug
): Promise<SpiritualContentItem[] | null> {
  const rows = await fetchHealthyContentsFromSupabase(tenantSlug);
  return rows ? rows.map(healthyToUnified) : null;
}

const VARIANT_CONFIG: Record<
  ContentVariant,
  {
    heading: string;
    subtitle: string;
    storageKey: string;
    tableName: string;
    skillCommand: string;
    defaultPlatform: string;
    defaultNarrator: string;
    narratorPlaceholder: string;
    titlePlaceholder: string;
    valuePlaceholder: string;
    audiencePlaceholder: string;
    captionHeading: string;
    captionLabel: string;
    captionPlaceholder: string;
    referenceLabel: string;
    referenceFieldLabel: string;
    referencePlaceholder: string;
    searchPlaceholder: string;
    emptyTitle: string;
    modalCreateTitle: string;
    modalEditTitle: string;
    modalDeleteTitle: string;
    modalSubtitle: string;
  }
> = {
  spiritual: {
    heading: "Konten Spiritual — Storyboard & Voice Over",
    subtitle:
      "Simpan dan salin satu klik prompt lembar storyboard 3 baris fleksibel (1–4 scene/baris untuk Nano Banana 2.1), 3 prompt animasi video per baris (maks 10 detik/row), naskah voice over siap dibacakan (maks 30 detik), caption Facebook, serta catatan rujukan internal.",
    storageKey: "portal_spiritual_contents",
    tableName: "public.spiritual_contents",
    skillCommand: "/generate-ide-konten-spiritual",
    defaultPlatform: "Facebook",
    defaultNarrator: "Galih",
    narratorPlaceholder: "Galih / Bella / Bella & Galih",
    titlePlaceholder: "Contoh: Satu Pesan yang Belum Terkirim",
    valuePlaceholder: "Contoh: Kerendahan hati menerima bantuan",
    audiencePlaceholder: "Contoh: Lelah menanggung semuanya sendiri",
    captionHeading: "Caption Facebook (Publik · Bahasa Sehari-hari)",
    captionLabel: "Caption Facebook",
    captionPlaceholder: "Draf caption bahasa sehari-hari untuk Facebook...",
    referenceLabel: "Rujukan Alkitab",
    referenceFieldLabel: "Rujukan Alkitab (Catatan Internal)",
    referencePlaceholder: "Contoh: Lukas 10:25–37 — nilai hadir & menemani",
    searchPlaceholder: "Cari judul, nilai, ayat, atau VO...",
    emptyTitle: "Belum Ada Materi Konten Spiritual",
    modalCreateTitle: "Tambah Materi Konten Spiritual",
    modalEditTitle: "Edit Materi Konten Spiritual",
    modalDeleteTitle: "Hapus Materi Konten Spiritual?",
    modalSubtitle:
      "Simpan prompt storyboard 3 baris (1–4 scene/baris), 3 prompt animasi video, naskah voice over siap baca (maks 30 dtk), caption Facebook, dan catatan rujukan internal.",
  },
  healthy: {
    heading: "Konten Healthy — Storyboard & Voice Over",
    subtitle:
      "Simpan dan salin satu klik prompt lembar storyboard 3 baris fleksibel (1–4 scene/baris, karakter wanita/Bella), 3 prompt animasi video cerah per baris (maks 10 detik/row), naskah voice over siap dibacakan (maks 30 detik), caption TikTok/Reels, serta catatan referensi gaya hidup sehat.",
    storageKey: "portal_healthy_contents",
    tableName: "public.healthy_contents",
    skillCommand: "/generate-ide-konten-healthy",
    defaultPlatform: "TikTok / Reels",
    defaultNarrator: "Bella",
    narratorPlaceholder: "Bella",
    titlePlaceholder: "Contoh: Lima Menit Pemanasan Sebelum Lari Pagi",
    valuePlaceholder: "Contoh: Konsistensi gerak ringan tanpa memaksa pace",
    audiencePlaceholder: "Contoh: Pemula yang malas mulai olahraga pagi",
    captionHeading: "Caption TikTok / Reels (Publik · Bahasa Sehari-hari)",
    captionLabel: "Caption TikTok / Reels",
    captionPlaceholder: "Draf caption santai & suportif untuk TikTok / Reels...",
    referenceLabel: "Referensi Kebiasaan / Tips Sehat",
    referenceFieldLabel: "Referensi Kebiasaan / Tips Sehat (Internal)",
    referencePlaceholder: "Contoh: Dynamic warm-up 5 menit sebelum easy run atau shootaround basket",
    searchPlaceholder: "Cari judul, olahraga, lari, basket, atau VO...",
    emptyTitle: "Belum Ada Materi Konten Healthy",
    modalCreateTitle: "Tambah Materi Konten Healthy",
    modalEditTitle: "Edit Materi Konten Healthy",
    modalDeleteTitle: "Hapus Materi Konten Healthy?",
    modalSubtitle:
      "Simpan prompt storyboard 3 baris (1–4 scene/baris), 3 prompt animasi video, naskah voice over siap baca (maks 30 dtk), caption publik, dan catatan referensi sehat internal.",
  },
};

export function SpiritualContentView({
  tenant,
  variant = "spiritual",
}: {
  tenant: TenantProfile;
  variant?: ContentVariant;
}) {
  const cfg = VARIANT_CONFIG[variant];
  const fetcher =
    variant === "healthy" ? fetchHealthyUnified : fetchSpiritualContentsFromSupabase;

  const { items, updateItems, syncError, setSyncError } =
    useTenantCollection<SpiritualContentItem>(
      tenant.slug,
      cfg.storageKey,
      fetcher
    );

  const [selectedProdStatus, setSelectedProdStatus] = React.useState<
    "Semua" | SpiritualProductionStatus
  >("Semua");
  const [selectedStoryStatus, setSelectedStoryStatus] = React.useState<
    "Semua" | SpiritualStoryStatus
  >("Semua");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  // Modal Tambah / Edit
  const [formOpen, setFormOpen] = React.useState(false);
  const [form, setForm] = React.useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);

  // Modal Mode Baca Voice Over (Teleprompter-friendly)
  const [readingItem, setReadingItem] = React.useState<SpiritualContentItem | null>(
    null
  );

  // Modal Hapus
  const [deletingItem, setDeletingItem] =
    React.useState<SpiritualContentItem | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const triggerCopy = async (key: string, text: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    }
  };

  const filteredItems = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (
        selectedProdStatus !== "Semua" &&
        item.productionStatus !== selectedProdStatus
      ) {
        return false;
      }
      if (
        selectedStoryStatus !== "Semua" &&
        item.storyStatus !== selectedStoryStatus
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.coreValue.toLowerCase().includes(q) ||
        item.audienceState.toLowerCase().includes(q) ||
        item.bibleReference.toLowerCase().includes(q) ||
        item.voiceoverScript.toLowerCase().includes(q) ||
        item.storyboardPrompt.toLowerCase().includes(q) ||
        item.row1AnimationPrompt.toLowerCase().includes(q) ||
        item.row2AnimationPrompt.toLowerCase().includes(q) ||
        item.row3AnimationPrompt.toLowerCase().includes(q) ||
        item.facebookCaption.toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, selectedProdStatus, selectedStoryStatus]);

  const counts = React.useMemo(() => {
    const byProd: Record<SpiritualProductionStatus, number> = {
      Draft: 0,
      "Siap Rekam": 0,
      "Sudah Dipost": 0,
    };
    for (const item of items) {
      byProd[item.productionStatus] = (byProd[item.productionStatus] ?? 0) + 1;
    }
    return byProd;
  }, [items]);

  const openCreateModal = () => {
    setForm({
      ...EMPTY_FORM,
      platform: cfg.defaultPlatform,
      narrator: cfg.defaultNarrator,
    });
    setFormError(null);
    setFormOpen(true);
  };

  const openEditModal = (item: SpiritualContentItem) => {
    setForm({
      id: item.id,
      title: item.title,
      platform: item.platform || cfg.defaultPlatform,
      estimatedDuration: item.estimatedDuration || "≤ 30 detik",
      audienceState: item.audienceState,
      coreValue: item.coreValue,
      storyStatus: item.storyStatus,
      productionStatus: item.productionStatus,
      narrator: item.narrator || cfg.defaultNarrator,
      bibleReference: item.bibleReference,
      internalNotes: item.internalNotes,
      storyboardPrompt: item.storyboardPrompt,
      row1AnimationPrompt: item.row1AnimationPrompt || "",
      row2AnimationPrompt: item.row2AnimationPrompt || "",
      row3AnimationPrompt: item.row3AnimationPrompt || "",
      voiceoverScript: item.voiceoverScript,
      facebookCaption: item.facebookCaption,
    });
    setFormError(null);
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = form.title.trim();
    const storyboardPrompt = form.storyboardPrompt.trim();
    const voiceoverScript = form.voiceoverScript.trim();

    if (!title) {
      setFormError("Judul konten wajib diisi.");
      return;
    }
    if (!storyboardPrompt) {
      setFormError("Prompt Storyboard wajib diisi.");
      return;
    }
    if (!voiceoverScript) {
      setFormError("Naskah Voice Over wajib diisi.");
      return;
    }

    setIsSaving(true);
    setFormError(null);
    setSyncError(null);

    try {
      let saved: SpiritualContentItem | null = null;
      if (isSupabaseConfigured()) {
        if (variant === "healthy") {
          const savedHealthy = await upsertHealthyContentToSupabase(tenant.slug, {
            id: form.id,
            title,
            platform: form.platform,
            estimatedDuration: form.estimatedDuration,
            audienceState: form.audienceState,
            coreValue: form.coreValue,
            storyStatus: form.storyStatus,
            productionStatus: form.productionStatus,
            narrator: form.narrator,
            healthReference: form.bibleReference,
            internalNotes: form.internalNotes,
            storyboardPrompt,
            row1AnimationPrompt: form.row1AnimationPrompt,
            row2AnimationPrompt: form.row2AnimationPrompt,
            row3AnimationPrompt: form.row3AnimationPrompt,
            voiceoverScript,
            caption: form.facebookCaption,
          });
          saved = savedHealthy ? healthyToUnified(savedHealthy) : null;
        } else {
          saved = await upsertSpiritualContentToSupabase(tenant.slug, {
            id: form.id,
            title,
            platform: form.platform,
            estimatedDuration: form.estimatedDuration,
            audienceState: form.audienceState,
            coreValue: form.coreValue,
            storyStatus: form.storyStatus,
            productionStatus: form.productionStatus,
            narrator: form.narrator,
            bibleReference: form.bibleReference,
            internalNotes: form.internalNotes,
            storyboardPrompt,
            row1AnimationPrompt: form.row1AnimationPrompt,
            row2AnimationPrompt: form.row2AnimationPrompt,
            row3AnimationPrompt: form.row3AnimationPrompt,
            voiceoverScript,
            facebookCaption: form.facebookCaption,
          });
        }
        if (!saved) {
          setSyncError(
            `Gagal menyinkronkan ke Supabase (pastikan migrasi tabel ${cfg.tableName} sudah dijalankan). Data disimpan sementara di browser lokal.`
          );
        }
      }

      const nowIso = new Date().toISOString();
      const nextItem: SpiritualContentItem = saved ?? {
        id: form.id ?? `local-${variant}-${Date.now()}`,
        tenantSlug: tenant.slug,
        title,
        platform: form.platform.trim() || cfg.defaultPlatform,
        estimatedDuration: form.estimatedDuration.trim() || "≤ 30 detik",
        audienceState: form.audienceState.trim(),
        coreValue: form.coreValue.trim(),
        storyStatus: form.storyStatus,
        productionStatus: form.productionStatus,
        narrator: form.narrator.trim() || cfg.defaultNarrator,
        bibleReference: form.bibleReference.trim(),
        internalNotes: form.internalNotes.trim(),
        storyboardPrompt,
        row1AnimationPrompt: form.row1AnimationPrompt.trim(),
        row2AnimationPrompt: form.row2AnimationPrompt.trim(),
        row3AnimationPrompt: form.row3AnimationPrompt.trim(),
        voiceoverScript,
        facebookCaption: form.facebookCaption.trim(),
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      updateItems((prev) => {
        const exists = prev.some((x) => x.id === nextItem.id || x.id === form.id);
        if (exists) {
          return prev.map((x) =>
            x.id === nextItem.id || x.id === form.id ? nextItem : x
          );
        }
        return [nextItem, ...prev];
      });

      setFormOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleQuickProductionStatus = async (
    item: SpiritualContentItem,
    nextStatus: SpiritualProductionStatus
  ) => {
    const updatedLocal: SpiritualContentItem = {
      ...item,
      productionStatus: nextStatus,
      updatedAt: new Date().toISOString(),
    };
    updateItems((prev) => prev.map((x) => (x.id === item.id ? updatedLocal : x)));

    if (isSupabaseConfigured()) {
      let saved: SpiritualContentItem | null = null;
      if (variant === "healthy") {
        const res = await upsertHealthyContentToSupabase(tenant.slug, {
          ...updatedLocal,
          healthReference: updatedLocal.bibleReference,
          caption: updatedLocal.facebookCaption,
        });
        saved = res ? healthyToUnified(res) : null;
      } else {
        saved = await upsertSpiritualContentToSupabase(tenant.slug, {
          ...updatedLocal,
        });
      }
      if (saved) {
        updateItems((prev) => prev.map((x) => (x.id === item.id ? saved : x)));
      }
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setIsDeleting(true);
    try {
      if (isSupabaseConfigured()) {
        if (variant === "healthy") {
          await deleteHealthyContentFromSupabase(tenant.slug, deletingItem.id);
        } else {
          await deleteSpiritualContentFromSupabase(tenant.slug, deletingItem.id);
        }
      }
      updateItems((prev) => prev.filter((x) => x.id !== deletingItem.id));
      setDeletingItem(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER BANNER */}
      <Card className="border-border bg-card">
        <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                {variant === "healthy" ? (
                  <Activity className="h-4 w-4" />
                ) : (
                  <BookOpen className="h-4 w-4" />
                )}
              </div>
              <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-foreground">
                {cfg.heading}
              </h2>
              <Badge variant="secondary" className="text-[11px] font-bold">
                {items.length} Materi
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl">
              {cfg.subtitle}
            </p>
          </div>
          <Button onClick={openCreateModal} className="shrink-0 gap-1.5 font-semibold">
            <Plus className="h-4 w-4" />
            Tambah Materi
          </Button>
        </CardContent>
      </Card>

      {syncError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-xs sm:text-sm">{syncError}</AlertDescription>
        </Alert>
      )}

      {/* RINGKASAN STATUS & FILTER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["Semua", ...PRODUCTION_STATUS_OPTIONS] as const).map((status) => {
            const count =
              status === "Semua" ? items.length : counts[status] ?? 0;
            const active = selectedProdStatus === status;
            return (
              <Button
                key={status}
                size="sm"
                variant={active ? "default" : "outline"}
                onClick={() => setSelectedProdStatus(status)}
                className="h-8 text-xs font-semibold gap-1.5"
              >
                <span>{status}</span>
                <span
                  className={cn(
                    "px-1.5 py-0.2 rounded-full text-[10px]",
                    active
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {count}
                </span>
              </Button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <Select
            value={selectedStoryStatus}
            onValueChange={(v) =>
              setSelectedStoryStatus(v as "Semua" | SpiritualStoryStatus)
            }
          >
            <SelectTrigger className="h-9 w-full sm:w-52 text-xs">
              <SelectValue placeholder="Filter status cerita" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Semua">Semua Status Cerita</SelectItem>
              {STORY_STATUS_OPTIONS.map((st) => (
                <SelectItem key={st} value={st}>
                  {st}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="relative w-full sm:w-64">
            <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={cfg.searchPlaceholder}
              className="h-9 pl-8 text-xs"
            />
          </div>
        </div>
      </div>

      {/* DAFTAR KARTU MATERI */}
      {filteredItems.length === 0 ? (
        <Card className="border-dashed p-10 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <Sparkles className="h-6 w-6" />
          </div>
          <CardTitle className="text-base sm:text-lg font-extrabold">
            {items.length === 0
              ? cfg.emptyTitle
              : "Tidak Ada Materi yang Cocok dengan Filter"}
          </CardTitle>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto">
            {items.length === 0
              ? `Jalankan skill ${cfg.skillCommand} atau klik Tambah Materi untuk mulai menyimpan prompt storyboard dan naskah voice over.`
              : "Coba ubah kata kunci pencarian atau pilih filter status lainnya."}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredItems.map((item) => {
            const updatedLabel = formatUpdatedDate(item.updatedAt || item.createdAt);
            const promptCopied = copiedKey === `prompt-${item.id}`;
            const voCopied = copiedKey === `vo-${item.id}`;
            const captionCopied = copiedKey === `caption-${item.id}`;

            return (
              <Card key={item.id} className="border-border bg-card overflow-hidden">
                <CardHeader className="p-4 sm:p-5 pb-3 border-b border-border/60 space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge
                          className={cn(
                            "text-[10px] font-bold border",
                            PRODUCTION_BADGE_STYLE[item.productionStatus]
                          )}
                        >
                          {item.productionStatus}
                        </Badge>
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-[10px] font-semibold",
                            STORY_BADGE_STYLE[item.storyStatus]
                          )}
                        >
                          {item.storyStatus}
                        </Badge>
                        <Badge variant="secondary" className="text-[10px] font-medium">
                          {item.platform} · {item.estimatedDuration}
                        </Badge>
                        {item.narrator && (
                          <Badge variant="outline" className="text-[10px] font-medium">
                            VO: {item.narrator}
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="text-base sm:text-lg font-extrabold leading-snug text-foreground">
                        {item.title}
                      </CardTitle>
                    </div>

                    {/* AKSI CEPAT COPY */}
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <Button
                        size="sm"
                        variant={promptCopied ? "default" : "outline"}
                        onClick={() =>
                          triggerCopy(`prompt-${item.id}`, item.storyboardPrompt)
                        }
                        className="h-8 text-xs font-semibold gap-1.5"
                      >
                        {promptCopied ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <FileImage className="h-3.5 w-3.5" />
                        )}
                        {promptCopied ? "Prompt Disalin" : "Copy Prompt"}
                      </Button>

                      <Button
                        size="sm"
                        variant={voCopied ? "default" : "default"}
                        onClick={() =>
                          triggerCopy(`vo-${item.id}`, item.voiceoverScript)
                        }
                        className="h-8 text-xs font-semibold gap-1.5"
                      >
                        {voCopied ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Mic className="h-3.5 w-3.5" />
                        )}
                        {voCopied ? "VO Disalin" : "Copy VO"}
                      </Button>

                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setReadingItem(item)}
                        className="h-8 text-xs font-semibold gap-1.5"
                        title="Buka tampilan layar besar siap baca saat rekaman"
                      >
                        <Mic className="h-3.5 w-3.5" />
                        Mode Baca VO
                      </Button>
                    </div>
                  </div>

                  {/* RINGKASAN NILAI & KEADAAN PENONTON */}
                  {(item.coreValue || item.audienceState) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                      {item.coreValue && (
                        <div className="rounded-lg bg-muted/50 px-3 py-2 border border-border/60">
                          <span className="font-bold text-foreground">Nilai Utama: </span>
                          <span className="text-muted-foreground">{item.coreValue}</span>
                        </div>
                      )}
                      {item.audienceState && (
                        <div className="rounded-lg bg-muted/50 px-3 py-2 border border-border/60">
                          <span className="font-bold text-foreground">Keadaan Penonton: </span>
                          <span className="text-muted-foreground">{item.audienceState}</span>
                        </div>
                      )}
                    </div>
                  )}
                </CardHeader>

                <CardContent className="p-4 sm:p-5">
                  <Tabs defaultValue="voiceover" className="w-full">
                    <TabsList className="mb-3 flex-wrap h-auto">
                      <TabsTrigger value="voiceover" className="text-xs gap-1.5">
                        <Mic className="h-3.5 w-3.5" />
                        Voice Over Siap Baca
                      </TabsTrigger>
                      <TabsTrigger value="storyboard" className="text-xs gap-1.5">
                        <FileImage className="h-3.5 w-3.5" />
                        Prompt Storyboard (3 Baris)
                      </TabsTrigger>
                      <TabsTrigger value="animation" className="text-xs gap-1.5">
                        <Clapperboard className="h-3.5 w-3.5" />
                        Prompt Animasi (3 Row)
                      </TabsTrigger>
                      <TabsTrigger value="caption" className="text-xs gap-1.5">
                        <Copy className="h-3.5 w-3.5" />
                        Caption &amp; Catatan Internal
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="voiceover" className="mt-0 space-y-2.5">
                      <div className="rounded-xl border border-border bg-background/70 p-4 text-sm sm:text-[15px] leading-relaxed whitespace-pre-wrap text-foreground font-medium">
                        {item.voiceoverScript}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                        <span>
                          Siap langsung dibacakan oleh <strong>{item.narrator}</strong> dengan tempo tenang &amp; jeda napas natural.
                        </span>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs gap-1"
                          onClick={() =>
                            triggerCopy(`vo-${item.id}`, item.voiceoverScript)
                          }
                        >
                          {voCopied ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          {voCopied ? "Tersalin" : "Salin Naskah VO"}
                        </Button>
                      </div>
                    </TabsContent>

                    <TabsContent value="storyboard" className="mt-0 space-y-2.5">
                      <pre className="rounded-xl border border-border bg-muted/40 p-4 text-xs leading-relaxed whitespace-pre-wrap font-mono text-foreground max-h-80 overflow-y-auto">
                        {item.storyboardPrompt}
                      </pre>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                        <span>
                          Tempel utuh langsung ke generator gambar (Nano Banana 2.1) untuk lembar storyboard 3 baris vertikal 9:16 (1–4 scene per baris).
                        </span>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 text-xs gap-1"
                          onClick={() =>
                            triggerCopy(`prompt-${item.id}`, item.storyboardPrompt)
                          }
                        >
                          {promptCopied ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          {promptCopied ? "Tersalin" : "Salin Prompt Utuh"}
                        </Button>
                      </div>
                    </TabsContent>

                    <TabsContent value="animation" className="mt-0 space-y-3">
                      {[
                        {
                          key: "row1",
                          label: "Row 1 (00:00–00:10 · Maks 10 dtk)",
                          value: item.row1AnimationPrompt,
                        },
                        {
                          key: "row2",
                          label: "Row 2 (00:10–00:20 · Maks 10 dtk)",
                          value: item.row2AnimationPrompt,
                        },
                        {
                          key: "row3",
                          label: "Row 3 (00:20–00:30 · Maks 10 dtk)",
                          value: item.row3AnimationPrompt,
                        },
                      ].map((row) => {
                        const rowCopyKey = `anim-${row.key}-${item.id}`;
                        const isRowCopied = copiedKey === rowCopyKey;
                        return (
                          <div
                            key={row.key}
                            className="rounded-xl border border-border bg-muted/30 p-3.5 space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-bold text-foreground">
                                {row.label}
                              </span>
                              {row.value && (
                                <Button
                                  size="sm"
                                  variant={isRowCopied ? "default" : "outline"}
                                  className="h-7 text-xs font-semibold gap-1.5"
                                  onClick={() => triggerCopy(rowCopyKey, row.value)}
                                >
                                  {isRowCopied ? (
                                    <Check className="h-3.5 w-3.5" />
                                  ) : (
                                    <Copy className="h-3.5 w-3.5" />
                                  )}
                                  {isRowCopied
                                    ? "Tersalin"
                                    : `Copy ${row.key.replace("row", "Row ")}`}
                                </Button>
                              )}
                            </div>
                            {row.value ? (
                              <pre className="rounded-lg border border-border/70 bg-background/80 p-3 text-xs leading-relaxed whitespace-pre-wrap font-mono text-foreground">
                                {row.value}
                              </pre>
                            ) : (
                              <p className="text-xs text-muted-foreground italic">
                                Belum ada prompt animasi untuk baris ini.
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </TabsContent>

                    <TabsContent value="caption" className="mt-0 space-y-3">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-foreground">
                            {cfg.captionHeading}
                          </span>
                          {item.facebookCaption && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 text-xs gap-1"
                              onClick={() =>
                                triggerCopy(
                                  `caption-${item.id}`,
                                  item.facebookCaption
                                )
                              }
                            >
                              {captionCopied ? (
                                <Check className="h-3.5 w-3.5" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                              {captionCopied ? "Caption Disalin" : "Copy Caption"}
                            </Button>
                          )}
                        </div>
                        <div className="rounded-xl border border-border bg-background/70 p-3.5 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap text-foreground">
                          {item.facebookCaption || "Belum ada draf caption."}
                        </div>
                      </div>

                      <div className="rounded-xl border border-dashed border-border bg-muted/30 p-3.5 space-y-1.5 text-xs">
                        <div className="font-bold text-foreground">
                          Catatan Internal (Tidak Ditampilkan Mentah ke Publik)
                        </div>
                        {item.bibleReference && (
                          <p className="text-muted-foreground">
                            <strong className="text-foreground">
                              {cfg.referenceLabel}:{" "}
                            </strong>
                            {item.bibleReference}
                          </p>
                        )}
                        {item.internalNotes && (
                          <p className="text-muted-foreground whitespace-pre-wrap">
                            <strong className="text-foreground">Catatan / Pertanyaan Penggalian: </strong>
                            {item.internalNotes}
                          </p>
                        )}
                        {!item.bibleReference && !item.internalNotes && (
                          <p className="text-muted-foreground">
                            Belum ada catatan internal tambahan.
                          </p>
                        )}
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>

                <CardFooter className="px-4 sm:px-5 py-3 bg-muted/30 border-t border-border/60 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                    <span>Status Produksi:</span>
                    <Select
                      value={item.productionStatus}
                      onValueChange={(v) =>
                        handleQuickProductionStatus(
                          item,
                          v as SpiritualProductionStatus
                        )
                      }
                    >
                      <SelectTrigger className="h-7 w-36 text-[11px] bg-card">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PRODUCTION_STATUS_OPTIONS.map((st) => (
                          <SelectItem key={st} value={st} className="text-xs">
                            {st}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {updatedLabel && (
                      <span className="hidden sm:inline">· Diperbarui {updatedLabel}</span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-8 text-xs gap-1"
                      onClick={() => openEditModal(item)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-8 text-xs gap-1 text-destructive hover:text-destructive"
                      onClick={() => setDeletingItem(item)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      {/* MODAL MODE BACA VOICE OVER (TELEPROMPTER-FRIENDLY) */}
      <ResponsiveModal
        open={Boolean(readingItem)}
        onClose={() => setReadingItem(null)}
        title={readingItem ? `Mode Baca Voice Over — ${readingItem.title}` : ""}
        subtitle={
          readingItem
            ? `Narator: ${readingItem.narrator} · Estimasi ${readingItem.estimatedDuration} · ${readingItem.platform}`
            : undefined
        }
        maxWidthClass="sm:max-w-2xl"
      >
        {readingItem && (
          <div className="space-y-4">
            <div className="rounded-xl border border-border bg-background p-5 sm:p-6 text-base sm:text-lg leading-loose whitespace-pre-wrap text-foreground font-medium">
              {readingItem.voiceoverScript}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">
                Baca dengan ritme santai, ikuti penanda jeda napas agar emosi terasa hangat dan tulus.
              </span>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    triggerCopy(
                      `modal-prompt-${readingItem.id}`,
                      readingItem.storyboardPrompt
                    )
                  }
                  className="gap-1.5"
                >
                  {copiedKey === `modal-prompt-${readingItem.id}` ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <FileImage className="h-4 w-4" />
                  )}
                  {copiedKey === `modal-prompt-${readingItem.id}`
                    ? "Prompt Disalin"
                    : "Copy Prompt Storyboard"}
                </Button>
                <Button
                  size="sm"
                  onClick={() =>
                    triggerCopy(
                      `modal-vo-${readingItem.id}`,
                      readingItem.voiceoverScript
                    )
                  }
                  className="gap-1.5"
                >
                  {copiedKey === `modal-vo-${readingItem.id}` ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  {copiedKey === `modal-vo-${readingItem.id}`
                    ? "VO Disalin"
                    : "Copy Naskah VO"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </ResponsiveModal>

      {/* MODAL TAMBAH / EDIT MATERI */}
      <ResponsiveModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={form.id ? cfg.modalEditTitle : cfg.modalCreateTitle}
        subtitle={cfg.modalSubtitle}
        maxWidthClass="sm:max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-xs">{formError}</AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2 space-y-1.5">
              <Label htmlFor="sp-title" className="text-xs font-bold">
                Judul Materi *
              </Label>
              <Input
                id="sp-title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder={cfg.titlePlaceholder}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sp-narrator" className="text-xs font-bold">
                Narator VO
              </Label>
              <Input
                id="sp-narrator"
                value={form.narrator}
                onChange={(e) => setForm((f) => ({ ...f, narrator: e.target.value }))}
                placeholder={cfg.narratorPlaceholder}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sp-duration" className="text-xs font-bold">
                Estimasi Durasi
              </Label>
              <Input
                id="sp-duration"
                value={form.estimatedDuration}
                onChange={(e) =>
                  setForm((f) => ({ ...f, estimatedDuration: e.target.value }))
                }
                placeholder="± 35 detik"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold">Status Cerita</Label>
              <Select
                value={form.storyStatus}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, storyStatus: v as SpiritualStoryStatus }))
                }
              >
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STORY_STATUS_OPTIONS.map((st) => (
                    <SelectItem key={st} value={st}>
                      {st}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold">Status Produksi</Label>
              <Select
                value={form.productionStatus}
                onValueChange={(v) =>
                  setForm((f) => ({
                    ...f,
                    productionStatus: v as SpiritualProductionStatus,
                  }))
                }
              >
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRODUCTION_STATUS_OPTIONS.map((st) => (
                    <SelectItem key={st} value={st}>
                      {st}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sp-value" className="text-xs font-bold">
                Nilai Utama
              </Label>
              <Input
                id="sp-value"
                value={form.coreValue}
                onChange={(e) => setForm((f) => ({ ...f, coreValue: e.target.value }))}
                placeholder={cfg.valuePlaceholder}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sp-audience" className="text-xs font-bold">
                Keadaan Penonton
              </Label>
              <Input
                id="sp-audience"
                value={form.audienceState}
                onChange={(e) =>
                  setForm((f) => ({ ...f, audienceState: e.target.value }))
                }
                placeholder={cfg.audiencePlaceholder}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sp-vo" className="text-xs font-bold">
              Copywriting Voice Over (Siap Dibacakan) *
            </Label>
            <textarea
              id="sp-vo"
              rows={6}
              value={form.voiceoverScript}
              onChange={(e) =>
                setForm((f) => ({ ...f, voiceoverScript: e.target.value }))
              }
              placeholder="Tempel naskah voice over lengkap beserta jeda napas..."
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sp-prompt" className="text-xs font-bold">
              Prompt Storyboard 3 Baris (1–4 Scene/Baris · Nano Banana 2.1) *
            </Label>
            <textarea
              id="sp-prompt"
              rows={8}
              value={form.storyboardPrompt}
              onChange={(e) =>
                setForm((f) => ({ ...f, storyboardPrompt: e.target.value }))
              }
              placeholder="Tempel teks prompt lembar storyboard 3 baris utuh..."
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs font-mono leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div className="grid grid-cols-1 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="sp-anim-row1" className="text-xs font-bold">
                Prompt Animasi Row 1 (00:00–00:10, Maks 10 dtk)
              </Label>
              <textarea
                id="sp-anim-row1"
                rows={3}
                value={form.row1AnimationPrompt}
                onChange={(e) =>
                  setForm((f) => ({ ...f, row1AnimationPrompt: e.target.value }))
                }
                placeholder="Prompt image-to-video Bahasa Inggris untuk menganimasikan Row 1..."
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs font-mono leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sp-anim-row2" className="text-xs font-bold">
                Prompt Animasi Row 2 (00:10–00:20, Maks 10 dtk)
              </Label>
              <textarea
                id="sp-anim-row2"
                rows={3}
                value={form.row2AnimationPrompt}
                onChange={(e) =>
                  setForm((f) => ({ ...f, row2AnimationPrompt: e.target.value }))
                }
                placeholder="Prompt image-to-video Bahasa Inggris untuk menganimasikan Row 2..."
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs font-mono leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sp-anim-row3" className="text-xs font-bold">
                Prompt Animasi Row 3 (00:20–00:30, Maks 10 dtk)
              </Label>
              <textarea
                id="sp-anim-row3"
                rows={3}
                value={form.row3AnimationPrompt}
                onChange={(e) =>
                  setForm((f) => ({ ...f, row3AnimationPrompt: e.target.value }))
                }
                placeholder="Prompt image-to-video Bahasa Inggris untuk menganimasikan Row 3..."
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs font-mono leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sp-caption" className="text-xs font-bold">
              {cfg.captionLabel}
            </Label>
            <textarea
              id="sp-caption"
              rows={3}
              value={form.facebookCaption}
              onChange={(e) =>
                setForm((f) => ({ ...f, facebookCaption: e.target.value }))
              }
              placeholder={cfg.captionPlaceholder}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="sp-bible" className="text-xs font-bold">
                {cfg.referenceFieldLabel}
              </Label>
              <Input
                id="sp-bible"
                value={form.bibleReference}
                onChange={(e) =>
                  setForm((f) => ({ ...f, bibleReference: e.target.value }))
                }
                placeholder={cfg.referencePlaceholder}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sp-notes" className="text-xs font-bold">
                Catatan Internal / Pertanyaan Penggalian
              </Label>
              <Input
                id="sp-notes"
                value={form.internalNotes}
                onChange={(e) =>
                  setForm((f) => ({ ...f, internalNotes: e.target.value }))
                }
                placeholder="Detail yang perlu dikonfirmasi atau disamarkan..."
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setFormOpen(false)}
              disabled={isSaving}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Menyimpan..." : form.id ? "Simpan Perubahan" : "Simpan Materi"}
            </Button>
          </div>
        </form>
      </ResponsiveModal>

      {/* MODAL KONFIRMASI HAPUS */}
      <ResponsiveModal
        open={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        title={cfg.modalDeleteTitle}
        subtitle={
          deletingItem
            ? `Materi "${deletingItem.title}" akan dihapus secara permanen.`
            : undefined
        }
        maxWidthClass="sm:max-w-md"
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button
            variant="outline"
            onClick={() => setDeletingItem(null)}
            disabled={isDeleting}
          >
            Batal
          </Button>
          <Button
            variant="destructive"
            onClick={handleConfirmDelete}
            disabled={isDeleting}
          >
            {isDeleting ? "Menghapus..." : "Hapus"}
          </Button>
        </div>
      </ResponsiveModal>
    </div>
  );
}

export function HealthyContentView({ tenant }: { tenant: TenantProfile }) {
  return <SpiritualContentView tenant={tenant} variant="healthy" />;
}
