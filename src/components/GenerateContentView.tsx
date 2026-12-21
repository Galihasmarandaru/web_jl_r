import * as React from "react";
import {
  AlertCircle,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Copy,
  FileImage,
  Home,
  Image as ImageIcon,
  Lock,
  Mic,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Unlock,
  UserCheck,
  Video,
} from "lucide-react";
import { CharacterPromptStudio } from "@/components/CharacterPromptStudio";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
  deleteCharacterProfileFromSupabase,
  deleteGeneratedContentFromSupabase,
  fetchCharacterProfilesFromSupabase,
  fetchGeneratedContentsFromSupabase,
  isSupabaseConfigured,
  setLockedCharacterProfileInSupabase,
  upsertCharacterProfileToSupabase,
  upsertGeneratedContentToSupabase,
} from "@/lib/supabase";
import { cn } from "@/lib/utils";
import type {
  CharacterProfileItem,
  GeneratedContentItem,
  GeneratedProductionStatus,
  GeneratedRoomCategory,
  TenantProfile,
} from "@/types/knowledge";

const ROOM_CATEGORY_OPTIONS: GeneratedRoomCategory[] = [
  "Standard",
  "Deluxe",
  "VIP",
  "Campuran",
];

const PRODUCTION_STATUS_OPTIONS: GeneratedProductionStatus[] = [
  "Draft",
  "Siap Rekam",
  "Sudah Dipost",
];

const PRODUCTION_BADGE_STYLE: Record<GeneratedProductionStatus, string> = {
  Draft:
    "bg-zinc-200/90 text-zinc-900 border-zinc-300 dark:bg-zinc-800 dark:text-zinc-100 dark:border-zinc-700",
  "Siap Rekam": "bg-amber-600 text-white border-amber-600 [&>svg]:text-white",
  "Sudah Dipost":
    "bg-emerald-700 text-white border-emerald-700 [&>svg]:text-white",
};

const ROOM_BADGE_STYLE: Record<GeneratedRoomCategory, string> = {
  Standard: "bg-slate-100 text-slate-900 border-slate-300",
  Deluxe: "bg-sky-100 text-sky-900 border-sky-300",
  VIP: "bg-amber-100 text-amber-900 border-amber-300",
  Campuran: "bg-violet-100 text-violet-900 border-violet-300",
};

const WORKFLOW_STEPS = [
  {
    step: "1",
    title: "Generate 2 Sheet Karakter (16:9 · 2K/4K)",
    description:
      "Buka Tab 1: Studio Karakter → pilih Gender, Bentuk Tubuh, Rambut & Dresscode → generate Sheet 8-Sudut Wajah & Sheet Full-Body di Nano Banana 3 dengan Ratio 16:9 (2K/4K), lalu klik Kunci Karakter.",
  },
  {
    step: "2",
    title: "Siapkan Foto Kamar 9:16 (2250×4000)",
    description:
      "Gunakan foto crop vertikal 9:16 (2250×4000 px) dari folder vertical-9x16/ agar rasio input sudah 100% vertikal — mencegah AI memampatkan atau mengarang ruangan lewat outpainting.",
  },
  {
    step: "3",
    title: "Direct Photo Edit per Scene (9:16 · 2K)",
    description:
      "Set Ratio 9:16 (2K) di Nano Banana 3 → attach 1 foto kamar vertical-9x16/ + Sheet 8-Sudut Wajah + Sheet Tubuh & Dresscode → klik Copy Scene. Pixel ruangan terkunci 99% dan karakter 100% konsisten.",
  },
  {
    step: "4",
    title: "Generate Video Google Flow (Frames to Video · 9:16)",
    description:
      "WAJIB pilih Frames to Video (JANGAN Ingredients to Video agar posisi ruang tidak bergeser!). Masukkan 1 Hasil Scene sebagai Start Frame per sub-clip, lalu klik Copy Clip untuk gerak orang saja di ruang yang 100% diam.",
  },
  {
    step: "5",
    title: "Rekam Voice Over Sendiri (Mode Baca VO)",
    description:
      "Klik tombol Mode Baca VO untuk membuka tampilan teks besar seperti teleprompter. Bacakan naskah dengan tempo natural mengikuti 3 segmen 10 detik (total ≤ 30 detik) langsung di HP atau aplikasi editing.",
  },
  {
    step: "6",
    title: "Gabung Video, Audio VO & Caption Publik",
    description:
      "Satukan hasil clip Google Flow di CapCut / Reels Editor, pasangkan rekaman Voice Over, tambahkan teks Hook & CTA yang tajam, lalu salin Caption Publik dari kartu untuk langsung dipublikasikan.",
  },
] as const;

function applyCharacterLockToScenePrompt(
  rawPrompt: string,
  character: CharacterProfileItem | null
): string {
  if (!character) return rawPrompt;
  const lockHeader = `LOCKED CHARACTER IDENTITY & DRESSCODE (STRICTLY MATCH ATTACHED 8-ANGLE FACE SHEET & FULL-BODY DRESSCODE SHEET):
Use ONLY this exact locked character as the human subject in this scene (override any other character name, gender, hair, body build, or outfit written below):
${character.characterLockSnippet}
Keep the exact face from all 8 angles, hairstyle, body proportions (${character.bodyPreset}, ${character.heightLabel}), and complete dresscode (${character.dresscodePreset}) 100% identical to both attached character reference sheets.

`;
  return `${lockHeader}${rawPrompt}`;
}

function applyCharacterLockToVideoPrompt(
  rawPrompt: string,
  character: CharacterProfileItem | null
): string {
  if (!character || !rawPrompt.trim()) return rawPrompt;
  // Di Google Flow Frames to Video, visual karakter & ruangan SUDAH terkunci 100% di Start Frame.
  // Cukup guard 1 baris ringkas agar Veo tidak menggambar ulang ruangan/baju.
  const lockLine = `Keep the exact person (${character.gender === "Pria" ? "Indonesian man" : "Indonesian woman"}, ${character.dresscodePreset}) and exact room layout from the first frame 100% unchanged.`;
  return `${lockLine} ${rawPrompt.trim()}`;
}

interface ParsedFlowClip {
  clipLabel: string;
  startSceneNumber: number | null;
  endSceneNumber: number | null;
  durationLabel: string;
  prompt: string;
}

function parseFlowClipPrompts(raw: string): ParsedFlowClip[] {
  const regex =
    /===\s*([^=\n]+?)\s*===\s*\nPROMPT:\s*\n([\s\S]*?)(?=\n===\s*[^=\n]+?\s*===|$)/g;
  const clips: ParsedFlowClip[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(raw)) !== null) {
    const header = match[1]?.trim() ?? "";
    const prompt = match[2]?.trim() ?? "";
    if (!header || !prompt) continue;

    const parts = header.split("|").map((p) => p.trim());
    const clipLabel = parts[0] || `CLIP ${clips.length + 1}`;
    const startMatch = header.match(/Start\s*Frame\s*:\s*(?:Hasil\s*)?Scene\s*(\d+)/i);
    const endMatch = header.match(/End\s*Frame\s*:\s*(?:Hasil\s*)?Scene\s*(\d+)/i);
    const durMatch = header.match(/\|\s*(\d+(?:[.,]\d+)?\s*(?:s|dtk))\s*$/i);

    clips.push({
      clipLabel,
      startSceneNumber: startMatch ? Number(startMatch[1]) : null,
      endSceneNumber: endMatch ? Number(endMatch[1]) : null,
      durationLabel: durMatch ? durMatch[1].trim() : "",
      prompt,
    });
  }
  return clips;
}

interface ParsedScenePrompt {
  header: string;
  sceneNumber: number;
  rowNumber: number | null;
  timeRange: string;
  attachFile: string;
  prompt: string;
}

function parseScenePrompts(raw: string): ParsedScenePrompt[] {
  const regex =
    /===\s*([^=\n]+?)\s*===\s*\n(?:ATTACH_FILE:\s*(.+?)\s*\n)?PROMPT:\s*\n([\s\S]*?)(?=\n===\s*[^=\n]+?\s*===|$)/g;
  const scenes: ParsedScenePrompt[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(raw)) !== null) {
    const header = match[1]?.trim() ?? "";
    const attachFile = match[2]?.trim() ?? "";
    const prompt = match[3]?.trim() ?? "";
    if (header && prompt) {
      const sceneMatch = header.match(/scene\s*(\d+)/i);
      const rowMatch = header.match(/row\s*(\d+)/i);
      const timeMatch = header.match(/\(([^)]+)\)/);
      scenes.push({
        header,
        sceneNumber: sceneMatch ? Number(sceneMatch[1]) : scenes.length + 1,
        rowNumber: rowMatch ? Number(rowMatch[1]) : null,
        timeRange: timeMatch ? timeMatch[1].trim() : "",
        attachFile,
        prompt,
      });
    }
  }
  return scenes;
}

interface RowAttachItem {
  sceneNumber: number;
  timeRange?: string;
  sourceLabel?: string;
}

function getShortAttachLabel(attachFile: string): string {
  const clean = attachFile.trim();
  if (!clean) return "";
  if (clean.startsWith("(")) {
    return clean.replace(/^\(|\)$/g, "");
  }
  const parts = clean.split("/");
  return parts[parts.length - 1] ?? clean;
}

function getRowAttachScenes(
  parsedScenes: ParsedScenePrompt[],
  rowNumber: 1 | 2 | 3,
  rowPromptText: string
): RowAttachItem[] {
  const fromStoryboard = parsedScenes
    .filter((sc) => sc.rowNumber === rowNumber)
    .map((sc) => ({
      sceneNumber: sc.sceneNumber,
      timeRange: sc.timeRange || undefined,
      sourceLabel: getShortAttachLabel(sc.attachFile) || undefined,
    }));

  if (fromStoryboard.length > 0) {
    return fromStoryboard;
  }

  // Fallback: deteksi sebutan "Scene <N>" di dalam teks prompt Row
  const seen = new Set<number>();
  const fallback: RowAttachItem[] = [];
  const regex = /\bscene\s*(\d+)\b/gi;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(rowPromptText)) !== null) {
    const num = Number(m[1]);
    if (!Number.isNaN(num) && !seen.has(num)) {
      seen.add(num);
      const matched = parsedScenes.find((sc) => sc.sceneNumber === num);
      fallback.push({
        sceneNumber: num,
        timeRange: matched?.timeRange || undefined,
        sourceLabel: matched ? getShortAttachLabel(matched.attachFile) || undefined : undefined,
      });
    }
  }
  return fallback;
}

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
  roomCategory: GeneratedRoomCategory;
  platform: string;
  estimatedDuration: string;
  productionStatus: GeneratedProductionStatus;
  narrator: string;
  rowLayout: string;
  roomReferenceGuide: string;
  hookSummary: string;
  storyboardPrompt: string;
  row1VideoPrompt: string;
  row2VideoPrompt: string;
  row3VideoPrompt: string;
  voiceoverScript: string;
  caption: string;
  internalNotes: string;
};

const EMPTY_FORM: FormState = {
  title: "",
  roomCategory: "Deluxe",
  platform: "IG Reels / TikTok",
  estimatedDuration: "≤ 30 detik",
  productionStatus: "Siap Rekam",
  narrator: "Bella",
  rowLayout: "2 + 3 + 2",
  roomReferenceGuide: "",
  hookSummary: "",
  storyboardPrompt: "",
  row1VideoPrompt: "",
  row2VideoPrompt: "",
  row3VideoPrompt: "",
  voiceoverScript: "",
  caption: "",
  internalNotes: "",
};

export function GenerateContentView({ tenant }: { tenant: TenantProfile }) {
  const { items, updateItems, syncError, setSyncError } =
    useTenantCollection<GeneratedContentItem>(
      tenant.slug,
      "portal_generated_contents",
      fetchGeneratedContentsFromSupabase
    );

  const {
    items: characters,
    updateItems: updateCharacters,
    syncError: charSyncError,
    setSyncError: setCharSyncError,
  } = useTenantCollection<CharacterProfileItem>(
    tenant.slug,
    "portal_character_profiles",
    fetchCharacterProfilesFromSupabase
  );

  const [mainSection, setMainSection] = React.useState<"character" | "content">(
    "content"
  );
  const [selectedCharacterId, setSelectedCharacterId] = React.useState<
    string | null
  >(null);
  const [characterLockEnabled, setCharacterLockEnabled] = React.useState(true);

  React.useEffect(() => {
    if (characters.length === 0) {
      setSelectedCharacterId(null);
      return;
    }
    setSelectedCharacterId((prev) => {
      if (prev && characters.some((c) => c.id === prev)) return prev;
      const defaultLocked = characters.find((c) => c.isLockedDefault);
      return defaultLocked?.id ?? characters[0].id;
    });
  }, [characters]);

  const activeCharacter = React.useMemo(
    () =>
      characterLockEnabled
        ? characters.find((c) => c.id === selectedCharacterId) ?? null
        : null,
    [characters, selectedCharacterId, characterLockEnabled]
  );

  const handleSaveCharacterProfile = async (
    payload: Omit<
      CharacterProfileItem,
      "id" | "tenantSlug" | "createdAt" | "updatedAt"
    > & { id?: string }
  ): Promise<CharacterProfileItem | null> => {
    setCharSyncError(null);
    let saved: CharacterProfileItem | null = null;
    if (isSupabaseConfigured()) {
      saved = await upsertCharacterProfileToSupabase(tenant.slug, payload);
      if (!saved) {
        setCharSyncError(
          "Gagal menyimpan profil karakter ke Supabase. Tersimpan sementara di browser ini."
        );
      }
    }

    const nowIso = new Date().toISOString();
    const finalChar: CharacterProfileItem = saved ?? {
      ...payload,
      id:
        payload.id ??
        (typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `local-char-${Date.now()}`),
      tenantSlug: tenant.slug,
      updatedAt: nowIso,
      createdAt: payload.id ? undefined : nowIso,
    };

    updateCharacters((prev) => {
      const normalized = finalChar.isLockedDefault
        ? prev.map((c) => ({ ...c, isLockedDefault: false }))
        : prev;
      const exists = normalized.some((c) => c.id === finalChar.id);
      if (exists) {
        return normalized.map((c) => (c.id === finalChar.id ? finalChar : c));
      }
      return [finalChar, ...normalized];
    });

    if (finalChar.isLockedDefault) {
      setSelectedCharacterId(finalChar.id);
      setCharacterLockEnabled(true);
    }

    return finalChar;
  };

  const handleLockDefaultCharacter = async (id: string) => {
    setSelectedCharacterId(id);
    setCharacterLockEnabled(true);
    updateCharacters((prev) =>
      prev.map((c) => ({ ...c, isLockedDefault: c.id === id }))
    );
    if (isSupabaseConfigured()) {
      const ok = await setLockedCharacterProfileInSupabase(tenant.slug, id);
      if (!ok) {
        setCharSyncError(
          "Kunci karakter aktif di sesi ini, namun gagal sinkron default ke database."
        );
      }
    }
  };

  const handleDeleteCharacterProfile = async (id: string) => {
    if (isSupabaseConfigured()) {
      await deleteCharacterProfileFromSupabase(tenant.slug, id);
    }
    updateCharacters((prev) => prev.filter((c) => c.id !== id));
  };

  const [showGuide, setShowGuide] = React.useState(true);
  const [selectedStatus, setSelectedStatus] = React.useState<
    "Semua" | GeneratedProductionStatus
  >("Semua");
  const [selectedRoom, setSelectedRoom] = React.useState<
    "Semua" | GeneratedRoomCategory
  >("Semua");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  // Modal Tambah / Edit
  const [formOpen, setFormOpen] = React.useState(false);
  const [form, setForm] = React.useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);

  // Modal Mode Baca Voice Over (Teleprompter)
  const [readingItem, setReadingItem] =
    React.useState<GeneratedContentItem | null>(null);

  // Modal Hapus
  const [deletingItem, setDeletingItem] =
    React.useState<GeneratedContentItem | null>(null);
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
        selectedStatus !== "Semua" &&
        item.productionStatus !== selectedStatus
      ) {
        return false;
      }
      if (selectedRoom !== "Semua" && item.roomCategory !== selectedRoom) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.roomCategory.toLowerCase().includes(q) ||
        item.hookSummary.toLowerCase().includes(q) ||
        item.voiceoverScript.toLowerCase().includes(q) ||
        item.caption.toLowerCase().includes(q) ||
        item.roomReferenceGuide.toLowerCase().includes(q)
      );
    });
  }, [items, selectedStatus, selectedRoom, searchQuery]);

  const counts = React.useMemo(() => {
    const map: Record<GeneratedProductionStatus, number> = {
      Draft: 0,
      "Siap Rekam": 0,
      "Sudah Dipost": 0,
    };
    for (const item of items) {
      map[item.productionStatus] = (map[item.productionStatus] ?? 0) + 1;
    }
    return map;
  }, [items]);

  const openCreateModal = () => {
    setForm(EMPTY_FORM);
    setFormError(null);
    setFormOpen(true);
  };

  const openEditModal = (item: GeneratedContentItem) => {
    setForm({
      id: item.id,
      title: item.title,
      roomCategory: item.roomCategory,
      platform: item.platform,
      estimatedDuration: item.estimatedDuration,
      productionStatus: item.productionStatus,
      narrator: item.narrator,
      rowLayout: item.rowLayout,
      roomReferenceGuide: item.roomReferenceGuide,
      hookSummary: item.hookSummary,
      storyboardPrompt: item.storyboardPrompt,
      row1VideoPrompt: item.row1VideoPrompt,
      row2VideoPrompt: item.row2VideoPrompt,
      row3VideoPrompt: item.row3VideoPrompt,
      voiceoverScript: item.voiceoverScript,
      caption: item.caption,
      internalNotes: item.internalNotes,
    });
    setFormError(null);
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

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
    setSyncError(null);

    try {
      let saved: GeneratedContentItem | null = null;
      if (isSupabaseConfigured()) {
        saved = await upsertGeneratedContentToSupabase(tenant.slug, {
          ...form,
          title,
          storyboardPrompt,
          voiceoverScript,
        });
        if (!saved) {
          setSyncError(
            "Gagal menyimpan ke database Supabase. Perubahan disimpan sementara di perangkat ini."
          );
        }
      }

      const nowIso = new Date().toISOString();
      const finalItem: GeneratedContentItem = saved ?? {
        id:
          form.id ??
          (typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `local-gen-${Date.now()}`),
        tenantSlug: tenant.slug,
        title,
        roomCategory: form.roomCategory,
        platform: form.platform.trim() || "IG Reels / TikTok",
        estimatedDuration: form.estimatedDuration.trim() || "≤ 30 detik",
        productionStatus: form.productionStatus,
        narrator: form.narrator.trim(),
        rowLayout: form.rowLayout.trim() || "2 + 2 + 2",
        roomReferenceGuide: form.roomReferenceGuide.trim(),
        hookSummary: form.hookSummary.trim(),
        storyboardPrompt,
        row1VideoPrompt: form.row1VideoPrompt.trim(),
        row2VideoPrompt: form.row2VideoPrompt.trim(),
        row3VideoPrompt: form.row3VideoPrompt.trim(),
        voiceoverScript,
        caption: form.caption.trim(),
        internalNotes: form.internalNotes.trim(),
        updatedAt: nowIso,
        createdAt: form.id ? undefined : nowIso,
      };

      updateItems((prev) => {
        const exists = prev.some((it) => it.id === finalItem.id);
        if (exists) {
          return prev.map((it) => (it.id === finalItem.id ? finalItem : it));
        }
        return [finalItem, ...prev];
      });

      setFormOpen(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleQuickStatusChange = async (
    item: GeneratedContentItem,
    nextStatus: GeneratedProductionStatus
  ) => {
    if (item.productionStatus === nextStatus) return;
    const optimistic: GeneratedContentItem = {
      ...item,
      productionStatus: nextStatus,
      updatedAt: new Date().toISOString(),
    };
    updateItems((prev) =>
      prev.map((it) => (it.id === item.id ? optimistic : it))
    );

    if (isSupabaseConfigured()) {
      const saved = await upsertGeneratedContentToSupabase(tenant.slug, {
        ...optimistic,
      });
      if (!saved) {
        setSyncError(
          "Status tersimpan sementara di browser, namun gagal sinkron ke database."
        );
      }
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setIsDeleting(true);
    setSyncError(null);
    try {
      if (isSupabaseConfigured()) {
        const ok = await deleteGeneratedContentFromSupabase(
          tenant.slug,
          deletingItem.id
        );
        if (!ok) {
          setSyncError(
            "Gagal menghapus dari database. Materi dihapus dari tampilan lokal."
          );
        }
      }
      updateItems((prev) => prev.filter((it) => it.id !== deletingItem.id));
      setDeletingItem(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* HEADER CARD + NAVIGASI 2 TAB UTAMA */}
      <Card className="border-border bg-card">
        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-foreground flex items-center gap-2">
                  <Clapperboard className="h-5 w-5 text-primary shrink-0" />
                  Generate Konten — Studio Karakter, Keyframe &amp; Google Flow
                </h2>
                <Badge variant="secondary" className="text-[11px] font-bold">
                  {items.length} Paket
                </Badge>
                {activeCharacter && (
                  <Badge className="bg-emerald-700 text-white border-emerald-700 text-[10px] font-bold gap-1">
                    <Lock className="h-2.5 w-2.5" />
                    Karakter: {activeCharacter.name}
                  </Badge>
                )}
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl">
                Alur terpadu produksi konten: kunci karakter <strong>8-Sudut Wajah &amp; Dresscode</strong> di Tab 1, lalu seluruh prompt Keyframe Nano Banana 3 &amp; Google Flow di Tab 2 otomatis mengikuti karakter yang terkunci.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {mainSection === "content" && (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowGuide((prev) => !prev)}
                    className="gap-1.5 font-semibold"
                  >
                    <BookOpen className="h-4 w-4" />
                    {showGuide ? "Sembunyikan Panduan" : "Panduan 6 Tahap"}
                    {showGuide ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </Button>
                  <Button
                    onClick={openCreateModal}
                    size="sm"
                    className="gap-1.5 font-semibold"
                  >
                    <Plus className="h-4 w-4" />
                    Tambah Paket
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* 2 TAB UTAMA */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-border/60">
            <Button
              type="button"
              variant={mainSection === "character" ? "default" : "outline"}
              onClick={() => setMainSection("character")}
              className="h-10 text-xs sm:text-sm font-bold justify-start gap-2 px-4"
            >
              <UserCheck className="h-4 w-4 shrink-0" />
              <span>1. Studio Karakter (8-Sudut Wajah &amp; Dresscode)</span>
              <Badge
                variant="secondary"
                className="ml-auto text-[10px] font-bold"
              >
                {characters.length}
              </Badge>
            </Button>

            <Button
              type="button"
              variant={mainSection === "content" ? "default" : "outline"}
              onClick={() => setMainSection("content")}
              className="h-10 text-xs sm:text-sm font-bold justify-start gap-2 px-4"
            >
              <Clapperboard className="h-4 w-4 shrink-0" />
              <span>2. Paket Generate Konten (Terhubung Character Lock)</span>
              <Badge
                variant="secondary"
                className="ml-auto text-[10px] font-bold"
              >
                {items.length}
              </Badge>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* SECTION 1: STUDIO KARAKTER */}
      {mainSection === "character" ? (
        <CharacterPromptStudio
          characters={characters}
          activeCharacterId={selectedCharacterId}
          syncError={charSyncError}
          onSelectActiveCharacter={(id) => {
            setSelectedCharacterId(id);
            setCharacterLockEnabled(true);
          }}
          onSaveCharacter={handleSaveCharacterProfile}
          onLockDefaultCharacter={handleLockDefaultCharacter}
          onDeleteCharacter={handleDeleteCharacterProfile}
          onGoToGenerateTab={() => setMainSection("content")}
        />
      ) : (
        <>
          {/* BAR CHARACTER LOCK AKTIF (SINKRON KE SEMUA PROMPT) */}
          <Card className="border-emerald-300/80 bg-emerald-50/40 dark:bg-emerald-950/20 dark:border-emerald-800/60">
            <CardContent className="p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs sm:text-sm font-extrabold text-foreground flex items-center gap-1.5">
                    {characterLockEnabled && activeCharacter ? (
                      <Lock className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                    ) : (
                      <Unlock className="h-4 w-4 text-muted-foreground" />
                    )}
                    Character Lock Otomatis
                  </span>
                  {activeCharacter && (
                    <Badge
                      variant="outline"
                      className="text-[10px] font-bold bg-background"
                    >
                      {activeCharacter.gender} · {activeCharacter.bodyPreset} ·{" "}
                      {activeCharacter.dresscodePreset}
                    </Badge>
                  )}
                </div>
                <p className="text-[11px] sm:text-xs text-muted-foreground">
                  {activeCharacter
                    ? `Wajah 8-sudut, tubuh (${activeCharacter.bodyPreset}), & dresscode "${activeCharacter.dresscodePreset}" milik "${activeCharacter.name}" otomatis disuntikkan ke seluruh prompt Keyframe Nano Banana 3 & Video Google Flow di bawah ini.`
                    : characters.length === 0
                    ? "Belum ada karakter terkunci. Buka Tab 1: Studio Karakter untuk membuat 8-Sudut Wajah + Tubuh & Dresscode."
                    : "Character Lock sedang dinonaktifkan — prompt tampil sesuai teks asli paket."}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {characters.length > 0 && (
                  <Select
                    value={selectedCharacterId ?? ""}
                    onValueChange={(val) => {
                      setSelectedCharacterId(val);
                      setCharacterLockEnabled(true);
                    }}
                  >
                    <SelectTrigger className="h-8 w-56 text-xs bg-background font-semibold">
                      <SelectValue placeholder="Pilih karakter terkunci" />
                    </SelectTrigger>
                    <SelectContent>
                      {characters.map((c) => (
                        <SelectItem key={c.id} value={c.id} className="text-xs">
                          {c.name} ({c.gender})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}

                {characters.length > 0 && (
                  <Button
                    size="sm"
                    variant={characterLockEnabled ? "default" : "outline"}
                    onClick={() => setCharacterLockEnabled((v) => !v)}
                    className="h-8 text-xs font-semibold gap-1.5"
                  >
                    {characterLockEnabled ? (
                      <Lock className="h-3.5 w-3.5" />
                    ) : (
                      <Unlock className="h-3.5 w-3.5" />
                    )}
                    {characterLockEnabled ? "Lock Aktif" : "Aktifkan Lock"}
                  </Button>
                )}

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setMainSection("character")}
                  className="h-8 text-xs font-semibold gap-1.5 bg-background"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  Atur Karakter
                </Button>
              </div>
            </CardContent>
          </Card>

      {/* PANDUAN TAHAP DEMI TAHAP (KARAKTER -> FOTO KAMAR -> NANO BANANA 3 -> GOOGLE FLOW -> VO) */}
      {showGuide && (
        <Card className="border-primary/25 bg-card">
          <CardHeader className="p-4 sm:p-5 pb-3 border-b border-border/60">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="space-y-0.5">
                <CardTitle className="text-sm sm:text-base font-extrabold flex items-center gap-2">
                  <Video className="h-4 w-4 text-primary" />
                  Panduan Produksi 6 Tahap: Studio Karakter → Foto Kamar 9:16 → Nano Banana 3 → Google Flow → Voice Over
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  Ikuti 6 tahap ini agar <strong>wajah &amp; dresscode karakter</strong> serta <strong>tata letak kamar asli (Standard / Deluxe / VIP)</strong> terkunci konsisten dari awal hingga akhir video.
                </p>
              </div>
              <Badge variant="outline" className="w-fit text-[10px] font-bold">
                2 Sheet Karakter + 1 Foto Kamar 9:16
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-3">
              {WORKFLOW_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl border border-border bg-muted/30 p-3.5 space-y-1.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-extrabold shrink-0">
                      {item.step}
                    </span>
                    <h3 className="text-xs font-bold leading-snug text-foreground">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-[11px] leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-amber-300/70 bg-amber-50/70 dark:bg-amber-950/25 dark:border-amber-800/60 px-3.5 py-2.5 text-xs text-amber-950 dark:text-amber-100 flex items-start gap-2.5">
              <ImageIcon className="h-4 w-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" />
              <div className="space-y-0.5">
                <span className="font-bold">Tips Akurasi 99% Pixel Asli (Direct Photo Edit · Zero Layout Shift): </span>
                <span>
                  Gunakan foto dari folder <strong>vertical-9x16/</strong> (1 foto = 1 kali generate <strong>Direct Photo Edit</strong> di <strong>Nano Banana 3</strong>, tanpa grid &amp; tanpa teks) agar 99% pixel ruangan asli tidak bergeser sedikit pun. Di <strong>Google Flow</strong>, <strong>WAJIB pilih mode Frames to Video (Start Frame = 1 Hasil Scene, JANGAN Ingredients to Video)</strong> agar Frame 0 mengunci 100% posisi sofa, partisi TV, kulkas, &amp; ruangan — hanya orang yang bergerak.
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {syncError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-xs sm:text-sm">
            {syncError}
          </AlertDescription>
        </Alert>
      )}

      {/* FILTER BAR */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["Semua", ...PRODUCTION_STATUS_OPTIONS] as const).map((status) => {
            const count =
              status === "Semua" ? items.length : counts[status] ?? 0;
            const active = selectedStatus === status;
            return (
              <Button
                key={status}
                size="sm"
                variant={active ? "default" : "outline"}
                onClick={() => setSelectedStatus(status)}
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
            value={selectedRoom}
            onValueChange={(v) =>
              setSelectedRoom(v as "Semua" | GeneratedRoomCategory)
            }
          >
            <SelectTrigger className="h-9 w-full sm:w-48 text-xs">
              <SelectValue placeholder="Filter kategori kamar" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Semua">Semua Kategori Kamar</SelectItem>
              {ROOM_CATEGORY_OPTIONS.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  Kamar {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="relative w-full sm:w-64">
            <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul, kamar, VO, atau prompt..."
              className="h-9 pl-8 text-xs"
            />
          </div>
        </div>
      </div>

      {/* DAFTAR KARTU PAKET KONTEN */}
      {filteredItems.length === 0 ? (
        <Card className="border-dashed p-10 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <Sparkles className="h-6 w-6" />
          </div>
          <CardTitle className="text-base sm:text-lg font-extrabold">
            {items.length === 0
              ? "Belum Ada Paket Generate Konten"
              : "Tidak Ada Paket yang Cocok dengan Filter"}
          </CardTitle>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto">
            {items.length === 0
              ? "Klik Tambah Paket atau generate materi baru untuk mulai menyimpan prompt storyboard, prompt video Google Flow, dan naskah Voice Over."
              : "Coba ubah kata kunci pencarian atau pilih filter kategori kamar lainnya."}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredItems.map((item) => {
            const updatedLabel = formatUpdatedDate(
              item.updatedAt || item.createdAt
            );
            const promptCopied = copiedKey === `sb-${item.id}`;
            const voCopied = copiedKey === `vo-${item.id}`;
            const captionCopied = copiedKey === `cap-${item.id}`;

            return (
              <Card
                key={item.id}
                className="border-border bg-card overflow-hidden"
              >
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
                            "text-[10px] font-bold gap-1",
                            ROOM_BADGE_STYLE[item.roomCategory]
                          )}
                        >
                          <Home className="h-3 w-3" />
                          {item.roomCategory === "Campuran"
                            ? "Campuran (Multi-Tipe)"
                            : `Kamar ${item.roomCategory}`}
                        </Badge>
                        <Badge
                          variant="secondary"
                          className="text-[10px] font-medium"
                        >
                          {item.platform} · {item.estimatedDuration}
                        </Badge>
                        {item.rowLayout && (
                          <Badge
                            variant="outline"
                            className="text-[10px] font-medium"
                          >
                            Baris: {item.rowLayout}
                          </Badge>
                        )}
                        {item.narrator && (
                          <Badge
                            variant="outline"
                            className="text-[10px] font-medium"
                          >
                            VO: {item.narrator}
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="text-base sm:text-lg font-extrabold leading-snug text-foreground">
                        {item.title}
                      </CardTitle>
                    </div>

                    {/* AKSI CEPAT */}
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <Button
                        size="sm"
                        variant={promptCopied ? "default" : "outline"}
                        onClick={() =>
                          triggerCopy(`sb-${item.id}`, item.storyboardPrompt)
                        }
                        className="h-8 text-xs font-semibold gap-1.5"
                      >
                        {promptCopied ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <FileImage className="h-3.5 w-3.5" />
                        )}
                        {promptCopied ? "Storyboard Disalin" : "Copy Storyboard"}
                      </Button>

                      <Button
                        size="sm"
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
                        title="Buka tampilan teks besar siap baca saat rekaman"
                      >
                        <Mic className="h-3.5 w-3.5" />
                        Mode Baca VO
                      </Button>
                    </div>
                  </div>

                  {item.hookSummary && (
                    <div className="rounded-lg bg-muted/50 px-3 py-2 border border-border/60 text-xs">
                      <span className="font-bold text-foreground">
                        Hook 3 Detik Pertama:{" "}
                      </span>
                      <span className="text-muted-foreground">
                        {item.hookSummary}
                      </span>
                    </div>
                  )}
                </CardHeader>

                <CardContent className="p-4 sm:p-5">
                  <Tabs defaultValue="voiceover" className="w-full">
                    <TabsList className="mb-3 flex-wrap h-auto">
                      <TabsTrigger
                        value="voiceover"
                        className="text-xs gap-1.5"
                      >
                        <Mic className="h-3.5 w-3.5" />
                        Voice Over Siap Rekam
                      </TabsTrigger>
                      <TabsTrigger
                        value="storyboard"
                        className="text-xs gap-1.5"
                      >
                        <FileImage className="h-3.5 w-3.5" />
                        Keyframe per Scene (Nano Banana 3)
                      </TabsTrigger>
                      <TabsTrigger value="video" className="text-xs gap-1.5">
                        <Video className="h-3.5 w-3.5" />
                        Prompt Google Flow (3 Row)
                      </TabsTrigger>
                      <TabsTrigger value="caption" className="text-xs gap-1.5">
                        <Copy className="h-3.5 w-3.5" />
                        Caption &amp; Catatan
                      </TabsTrigger>
                    </TabsList>

                    {/* TAB 1: VOICE OVER */}
                    <TabsContent value="voiceover" className="mt-0 space-y-2.5">
                      <div className="rounded-xl border border-border bg-background/70 p-4 text-sm sm:text-[15px] leading-relaxed whitespace-pre-wrap text-foreground font-medium">
                        {item.voiceoverScript}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                        <span>
                          Rekam langsung mengikuti pembagian 3 segmen × 10 detik
                          agar sinkron persis dengan 3 clip hasil Google Flow.
                        </span>
                        <div className="flex items-center gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs gap-1"
                            onClick={() => setReadingItem(item)}
                          >
                            <Mic className="h-3.5 w-3.5" />
                            Teleprompter
                          </Button>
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
                      </div>
                    </TabsContent>

                    {/* TAB 2: PROMPT KEYFRAME PER SCENE (NANO BANANA 3 · DIRECT PHOTO EDIT) */}
                    <TabsContent
                      value="storyboard"
                      className="mt-0 space-y-3"
                    >
                      {item.roomReferenceGuide && (
                        <div className="rounded-xl border border-primary/25 bg-primary/5 p-3.5 space-y-1">
                          <div className="text-xs font-bold text-foreground flex items-center gap-1.5">
                            <ImageIcon className="h-3.5 w-3.5 text-primary" />
                            Daftar Foto Vertikal 9:16 yang Wajib Dilampirkan (1 Foto per Scene)
                          </div>
                          <p className="text-xs leading-relaxed whitespace-pre-wrap text-muted-foreground">
                            {item.roomReferenceGuide}
                          </p>
                        </div>
                      )}

                      {(() => {
                        const parsedScenes = parseScenePrompts(
                          item.storyboardPrompt
                        );
                        if (parsedScenes.length > 0) {
                          return (
                            <div className="space-y-3">
                              {parsedScenes.map((scene, idx) => {
                                const sceneCopyKey = `scene-${idx}-${item.id}`;
                                const isSceneCopied =
                                  copiedKey === sceneCopyKey;
                                const finalScenePrompt =
                                  applyCharacterLockToScenePrompt(
                                    scene.prompt,
                                    activeCharacter
                                  );
                                return (
                                  <div
                                    key={`${scene.header}-${idx}`}
                                    className="rounded-xl border border-border bg-muted/30 p-3.5 space-y-2"
                                  >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                                        <Badge
                                          variant="secondary"
                                          className="text-[10px] font-bold"
                                        >
                                          {scene.header}
                                        </Badge>
                                        <Badge className="bg-sky-700 text-white border-sky-700 text-[10px] font-bold">
                                          Ratio 9:16 · 2K
                                        </Badge>
                                        {scene.attachFile && (
                                          <span className="inline-flex items-center gap-1 rounded-md border border-primary/25 bg-primary/10 px-2 py-0.5 text-[10px] font-mono font-semibold text-foreground break-all">
                                            <ImageIcon className="h-3 w-3 shrink-0 text-primary" />
                                            Attach: {scene.attachFile}
                                          </span>
                                        )}
                                        {activeCharacter && (
                                          <>
                                            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/50 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-900 dark:text-emerald-200">
                                              <Lock className="h-2.5 w-2.5 shrink-0" />
                                              + Sheet 8-Sudut ({activeCharacter.name})
                                            </span>
                                            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/50 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-900 dark:text-emerald-200">
                                              <Lock className="h-2.5 w-2.5 shrink-0" />
                                              + Sheet Tubuh &amp; Dresscode
                                            </span>
                                          </>
                                        )}
                                      </div>
                                      <Button
                                        size="sm"
                                        variant={
                                          isSceneCopied ? "default" : "outline"
                                        }
                                        className="h-7 text-xs gap-1 font-semibold shrink-0"
                                        onClick={() =>
                                          triggerCopy(
                                            sceneCopyKey,
                                            finalScenePrompt
                                          )
                                        }
                                      >
                                        {isSceneCopied ? (
                                          <Check className="h-3.5 w-3.5" />
                                        ) : (
                                          <Copy className="h-3.5 w-3.5" />
                                        )}
                                        {isSceneCopied
                                          ? "Tersalin"
                                          : `Copy Scene ${idx + 1}`}
                                      </Button>
                                    </div>
                                    <pre className="text-xs leading-relaxed whitespace-pre-wrap font-mono text-foreground bg-background/80 rounded-lg border border-border/60 p-3">
                                      {finalScenePrompt}
                                    </pre>
                                  </div>
                                );
                              })}
                            </div>
                          );
                        }

                        return (
                          <>
                            <pre className="rounded-xl border border-border bg-muted/40 p-4 text-xs leading-relaxed whitespace-pre-wrap font-mono text-foreground max-h-80 overflow-y-auto">
                              {item.storyboardPrompt}
                            </pre>
                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                              <span>
                                Tempel ke Nano Banana 3 bersama foto asli kamar sesuai
                                panduan di atas.
                              </span>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 text-xs gap-1"
                                onClick={() =>
                                  triggerCopy(
                                    `sb-${item.id}`,
                                    item.storyboardPrompt
                                  )
                                }
                              >
                                {promptCopied ? (
                                  <Check className="h-3.5 w-3.5" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                                {promptCopied
                                  ? "Tersalin"
                                  : "Salin Prompt Utuh"}
                              </Button>
                            </div>
                          </>
                        );
                      })()}
                    </TabsContent>

                    {/* TAB 3: PROMPT GOOGLE FLOW (3 ROW — FRAMES TO VIDEO PER SUB-CLIP) */}
                    <TabsContent value="video" className="mt-0 space-y-3">
                      <div className="rounded-lg border border-amber-300/80 bg-amber-50/70 dark:bg-amber-950/25 dark:border-amber-800/60 px-3.5 py-2.5 text-[11px] text-amber-950 dark:text-amber-100 flex flex-wrap items-center justify-between gap-2">
                        <span>
                          <strong>WAJIB di Google Flow:</strong> Pilih mode{" "}
                          <strong>Frames to Video</strong> (<strong>Ratio 9:16 Portrait · 1080×1920</strong>) —{" "}
                          <strong>JANGAN pakai Ingredients to Video</strong> karena akan menggeser tata letak ruangan (mis. sofa pindah ke depan TV). Masukkan <strong>1 gambar Hasil Scene</strong> ke kotak <strong>Start Frame (First Frame)</strong> per sub-clip, lalu klik <strong>Copy Clip</strong> (prompt pendek khusus gerak orang di ruang yang 100% diam), lalu sambung di CapCut.
                        </span>
                        <Badge className="bg-sky-700 text-white border-sky-700 text-[10px] font-bold shrink-0">
                          Frames to Video · Start Frame Only · 9:16
                        </Badge>
                      </div>

                      {(() => {
                        const parsedScenesForVideo = parseScenePrompts(
                          item.storyboardPrompt
                        );
                        return (
                          [
                            {
                              key: "row1",
                              rowNumber: 1 as const,
                              label: "Row 1 · 00:00–00:10 (Segmen VO 1 · Total ≤ 10 dtk)",
                              value: item.row1VideoPrompt,
                            },
                            {
                              key: "row2",
                              rowNumber: 2 as const,
                              label: "Row 2 · 00:10–00:20 (Segmen VO 2 · Total ≤ 10 dtk)",
                              value: item.row2VideoPrompt,
                            },
                            {
                              key: "row3",
                              rowNumber: 3 as const,
                              label: "Row 3 · 00:20–00:30 (Segmen VO 3 · Total ≤ 10 dtk)",
                              value: item.row3VideoPrompt,
                            },
                          ] as const
                        ).map((row) => {
                          const rowCopyKey = `vid-${row.key}-${item.id}`;
                          const isRowCopied = copiedKey === rowCopyKey;
                          const parsedClips = parseFlowClipPrompts(row.value);
                          const attachScenes = getRowAttachScenes(
                            parsedScenesForVideo,
                            row.rowNumber,
                            row.value
                          );

                          return (
                            <div
                              key={row.key}
                              className="rounded-xl border border-border bg-muted/30 p-3.5 space-y-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                                    <Clapperboard className="h-3.5 w-3.5 text-primary" />
                                    {row.label}
                                  </span>
                                  {parsedClips.length > 0 ? (
                                    <Badge
                                      variant="secondary"
                                      className="text-[10px] font-bold"
                                    >
                                      {parsedClips.length} Sub-Clip (Frames to Video)
                                    </Badge>
                                  ) : (
                                    attachScenes.length > 0 && (
                                      <Badge
                                        variant="secondary"
                                        className="text-[10px] font-bold"
                                      >
                                        {attachScenes.length} Gambar:{" "}
                                        {attachScenes
                                          .map((s) => `Scene ${s.sceneNumber}`)
                                          .join(", ")}
                                      </Badge>
                                    )
                                  )}
                                  {activeCharacter && row.value && (
                                    <Badge className="bg-emerald-700 text-white border-emerald-700 text-[10px] gap-1">
                                      <Lock className="h-2.5 w-2.5" />
                                      {activeCharacter.name}
                                    </Badge>
                                  )}
                                </div>

                                {/* Fallback copy button jika format lama tanpa sub-clip */}
                                {parsedClips.length === 0 && row.value && (
                                  <Button
                                    size="sm"
                                    variant={
                                      isRowCopied ? "default" : "outline"
                                    }
                                    className="h-7 text-xs gap-1 font-semibold"
                                    onClick={() =>
                                      triggerCopy(
                                        rowCopyKey,
                                        applyCharacterLockToVideoPrompt(
                                          row.value,
                                          activeCharacter
                                        )
                                      )
                                    }
                                  >
                                    {isRowCopied ? (
                                      <Check className="h-3.5 w-3.5" />
                                    ) : (
                                      <Copy className="h-3.5 w-3.5" />
                                    )}
                                    {isRowCopied ? "Tersalin" : "Copy Prompt"}
                                  </Button>
                                )}
                              </div>

                              {/* MODE UTAMA: SUB-CLIP FRAMES TO VIDEO (1 HASIL SCENE = 1 START FRAME) */}
                              {parsedClips.length > 0 ? (
                                <div className="space-y-2.5">
                                  {parsedClips.map((clip, cIdx) => {
                                    const clipCopyKey = `vid-${row.key}-clip-${cIdx}-${item.id}`;
                                    const isClipCopied =
                                      copiedKey === clipCopyKey;
                                    const startSceneMeta =
                                      clip.startSceneNumber !== null
                                        ? parsedScenesForVideo.find(
                                            (s) =>
                                              s.sceneNumber ===
                                              clip.startSceneNumber
                                          )
                                        : undefined;
                                    const startSourceShort = startSceneMeta
                                      ? getShortAttachLabel(
                                          startSceneMeta.attachFile
                                        )
                                      : "";
                                    const finalClipPrompt =
                                      applyCharacterLockToVideoPrompt(
                                        clip.prompt,
                                        activeCharacter
                                      );

                                    return (
                                      <div
                                        key={`${row.key}-${clip.clipLabel}-${cIdx}`}
                                        className="rounded-lg border border-border bg-background/90 p-3 space-y-2"
                                      >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                                            <Badge
                                              variant="outline"
                                              className="text-[10px] font-extrabold"
                                            >
                                              {clip.clipLabel}
                                              {clip.durationLabel
                                                ? ` · ${clip.durationLabel}`
                                                : ""}
                                            </Badge>

                                            {clip.startSceneNumber !== null && (
                                              <span className="inline-flex flex-wrap items-center gap-1 rounded-md border border-primary/35 bg-primary/10 px-2 py-0.5 text-[11px] font-bold text-foreground">
                                                <ImageIcon className="h-3 w-3 text-primary shrink-0" />
                                                <span>
                                                  Start Frame: Hasil Scene{" "}
                                                  {clip.startSceneNumber}
                                                </span>
                                                {startSourceShort && (
                                                  <span className="text-[10px] font-mono font-normal text-muted-foreground">
                                                    ({startSourceShort})
                                                  </span>
                                                )}
                                              </span>
                                            )}

                                            {clip.endSceneNumber !== null && (
                                              <span className="inline-flex items-center gap-1 rounded-md border border-sky-400/50 bg-sky-500/10 px-2 py-0.5 text-[11px] font-bold text-sky-900 dark:text-sky-200">
                                                <ImageIcon className="h-3 w-3 shrink-0" />
                                                End Frame: Hasil Scene{" "}
                                                {clip.endSceneNumber}
                                              </span>
                                            )}
                                          </div>

                                          <Button
                                            size="sm"
                                            variant={
                                              isClipCopied
                                                ? "default"
                                                : "outline"
                                            }
                                            className="h-7 text-xs gap-1 font-semibold shrink-0"
                                            onClick={() =>
                                              triggerCopy(
                                                clipCopyKey,
                                                finalClipPrompt
                                              )
                                            }
                                          >
                                            {isClipCopied ? (
                                              <Check className="h-3.5 w-3.5" />
                                            ) : (
                                              <Copy className="h-3.5 w-3.5" />
                                            )}
                                            {isClipCopied
                                              ? "Tersalin"
                                              : `Copy ${clip.clipLabel}`}
                                          </Button>
                                        </div>

                                        <pre className="text-xs leading-relaxed whitespace-pre-wrap font-mono text-foreground bg-muted/40 rounded-md border border-border/60 p-2.5">
                                          {finalClipPrompt}
                                        </pre>
                                      </div>
                                    );
                                  })}
                                </div>
                              ) : row.value ? (
                                <>
                                  {attachScenes.length > 0 && (
                                    <div className="rounded-lg border border-primary/25 bg-primary/5 p-2.5 space-y-1.5">
                                      <div className="text-[11px] font-bold text-foreground flex items-center gap-1.5">
                                        <ImageIcon className="h-3.5 w-3.5 text-primary shrink-0" />
                                        Start Frame (Hasil Nano Banana 3):
                                      </div>
                                      <div className="flex flex-wrap gap-1.5">
                                        {attachScenes.map((sc) => (
                                          <span
                                            key={`${row.key}-sc-${sc.sceneNumber}`}
                                            className="inline-flex flex-wrap items-center gap-1 rounded-md border border-primary/30 bg-background px-2 py-1 text-[11px] text-foreground"
                                          >
                                            <span className="font-extrabold text-primary">
                                              Hasil Scene {sc.sceneNumber}
                                            </span>
                                            {sc.sourceLabel && (
                                              <span className="text-[10px] font-mono text-muted-foreground">
                                                · {sc.sourceLabel}
                                              </span>
                                            )}
                                          </span>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                  <pre className="text-xs leading-relaxed whitespace-pre-wrap font-mono text-foreground bg-background/80 rounded-lg border border-border/60 p-3">
                                    {applyCharacterLockToVideoPrompt(
                                      row.value,
                                      activeCharacter
                                    )}
                                  </pre>
                                </>
                              ) : (
                                <p className="text-xs text-muted-foreground italic">
                                  Belum diisi. Klik Edit untuk menambahkan prompt
                                  Google Flow pada baris ini.
                                </p>
                              )}
                            </div>
                          );
                        });
                      })()}
                    </TabsContent>

                    {/* TAB 4: CAPTION & CATATAN */}
                    <TabsContent value="caption" className="mt-0 space-y-3">
                      <div className="rounded-xl border border-border bg-background/70 p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-foreground">
                            Caption Publik Siap Post
                          </span>
                          {item.caption && (
                            <Button
                              size="sm"
                              variant={captionCopied ? "default" : "outline"}
                              className="h-7 text-xs gap-1"
                              onClick={() =>
                                triggerCopy(`cap-${item.id}`, item.caption)
                              }
                            >
                              {captionCopied ? (
                                <Check className="h-3.5 w-3.5" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                              {captionCopied ? "Tersalin" : "Salin Caption"}
                            </Button>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap text-foreground">
                          {item.caption || "Belum ada caption."}
                        </p>
                      </div>

                      {item.internalNotes && (
                        <div className="rounded-xl border border-border bg-muted/35 p-3.5 space-y-1">
                          <div className="text-xs font-bold text-foreground">
                            Catatan Produksi &amp; Editing (Internal)
                          </div>
                          <p className="text-xs leading-relaxed whitespace-pre-wrap text-muted-foreground">
                            {item.internalNotes}
                          </p>
                        </div>
                      )}
                    </TabsContent>
                  </Tabs>
                </CardContent>

                <CardFooter className="px-4 sm:px-5 py-3 bg-muted/30 border-t border-border/60 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                    {updatedLabel && <span>Diperbarui {updatedLabel}</span>}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Select
                      value={item.productionStatus}
                      onValueChange={(v) =>
                        handleQuickStatusChange(
                          item,
                          v as GeneratedProductionStatus
                        )
                      }
                    >
                      <SelectTrigger className="h-7 w-32 text-[11px] font-semibold">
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

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openEditModal(item)}
                      className="h-7 text-xs gap-1"
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setDeletingItem(item)}
                      className="h-7 text-xs gap-1 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-3 w-3" />
                      Hapus
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
        </>
      )}

      {/* MODAL TAMBAH / EDIT PAKET */}
      <ResponsiveModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={
          form.id ? "Edit Paket Generate Konten" : "Tambah Paket Generate Konten"
        }
        subtitle="Simpan prompt storyboard 3 baris (1–3 scene/baris), 3 prompt video Google Flow dengan referensi foto kamar, naskah voice over siap rekam, dan caption publik."
        maxWidthClass="max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-xs">
                {formError}
              </AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="gc-title" className="text-xs font-bold">
                Judul Konten *
              </Label>
              <Input
                id="gc-title"
                value={form.title}
                onChange={(e) =>
                  setForm((f) => ({ ...f, title: e.target.value }))
                }
                placeholder="Contoh: Healing ke Jogja vs Pulang ke Kamar"
                className="text-xs sm:text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold">Kategori Kamar</Label>
              <Select
                value={form.roomCategory}
                onValueChange={(v) =>
                  setForm((f) => ({
                    ...f,
                    roomCategory: v as GeneratedRoomCategory,
                  }))
                }
              >
                <SelectTrigger className="text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROOM_CATEGORY_OPTIONS.map((cat) => (
                    <SelectItem key={cat} value={cat} className="text-xs">
                      {cat === "Campuran" ? "Campuran (Multi-Tipe)" : `Kamar ${cat}`}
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
                    productionStatus: v as GeneratedProductionStatus,
                  }))
                }
              >
                <SelectTrigger className="text-xs">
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
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="gc-platform" className="text-xs font-bold">
                Platform
              </Label>
              <Input
                id="gc-platform"
                value={form.platform}
                onChange={(e) =>
                  setForm((f) => ({ ...f, platform: e.target.value }))
                }
                placeholder="IG Reels / TikTok"
                className="text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="gc-duration" className="text-xs font-bold">
                Estimasi Durasi
              </Label>
              <Input
                id="gc-duration"
                value={form.estimatedDuration}
                onChange={(e) =>
                  setForm((f) => ({ ...f, estimatedDuration: e.target.value }))
                }
                placeholder="± 30 detik"
                className="text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="gc-layout" className="text-xs font-bold">
                Susunan Baris (1–3 Scene/Row)
              </Label>
              <Input
                id="gc-layout"
                value={form.rowLayout}
                onChange={(e) =>
                  setForm((f) => ({ ...f, rowLayout: e.target.value }))
                }
                placeholder="Contoh: 2 + 3 + 2"
                className="text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="gc-narrator" className="text-xs font-bold">
                Narator / Karakter
              </Label>
              <Input
                id="gc-narrator"
                value={form.narrator}
                onChange={(e) =>
                  setForm((f) => ({ ...f, narrator: e.target.value }))
                }
                placeholder="Bella / Raka"
                className="text-xs"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="gc-hook" className="text-xs font-bold">
                Hook 3 Detik Pertama
              </Label>
              <Input
                id="gc-hook"
                value={form.hookSummary}
                onChange={(e) =>
                  setForm((f) => ({ ...f, hookSummary: e.target.value }))
                }
                placeholder="Kalimat pembuka penghenti scroll..."
                className="text-xs"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="gc-ref" className="text-xs font-bold">
                Panduan Foto Referensi Kamar
              </Label>
              <textarea
                id="gc-ref"
                rows={3}
                value={form.roomReferenceGuide}
                onChange={(e) =>
                  setForm((f) => ({ ...f, roomReferenceGuide: e.target.value }))
                }
                placeholder="Contoh: Gambar 1 = Foto asli Kamar Deluxe (sudut wide)..."
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="gc-vo" className="text-xs font-bold">
                Copywriting Voice Over Siap Rekam (≤ 30 detik) *
              </Label>
              <textarea
                id="gc-vo"
                rows={6}
                value={form.voiceoverScript}
                onChange={(e) =>
                  setForm((f) => ({ ...f, voiceoverScript: e.target.value }))
                }
                placeholder="[00:00–00:10 · Row 1] ..."
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="gc-sb" className="text-xs font-bold">
                Prompt Storyboard Fotorealistik 3 Baris (Nano Banana 3) *
              </Label>
              <textarea
                id="gc-sb"
                rows={6}
                value={form.storyboardPrompt}
                onChange={(e) =>
                  setForm((f) => ({ ...f, storyboardPrompt: e.target.value }))
                }
                placeholder="Tempel prompt lembar storyboard 3 baris (1–3 scene per baris)..."
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs font-mono leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="gc-r1" className="text-xs font-bold">
                Prompt Video Google Flow — Row 1 (00:00–00:10)
              </Label>
              <textarea
                id="gc-r1"
                rows={4}
                value={form.row1VideoPrompt}
                onChange={(e) =>
                  setForm((f) => ({ ...f, row1VideoPrompt: e.target.value }))
                }
                placeholder="Prompt bahasa Inggris Google Flow untuk Row 1..."
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs font-mono leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="gc-r2" className="text-xs font-bold">
                Prompt Video Google Flow — Row 2 (00:10–00:20)
              </Label>
              <textarea
                id="gc-r2"
                rows={4}
                value={form.row2VideoPrompt}
                onChange={(e) =>
                  setForm((f) => ({ ...f, row2VideoPrompt: e.target.value }))
                }
                placeholder="Prompt bahasa Inggris Google Flow untuk Row 2..."
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs font-mono leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="gc-r3" className="text-xs font-bold">
                Prompt Video Google Flow — Row 3 (00:20–00:30)
              </Label>
              <textarea
                id="gc-r3"
                rows={4}
                value={form.row3VideoPrompt}
                onChange={(e) =>
                  setForm((f) => ({ ...f, row3VideoPrompt: e.target.value }))
                }
                placeholder="Prompt bahasa Inggris Google Flow untuk Row 3..."
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs font-mono leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="gc-cap" className="text-xs font-bold">
                Caption Publik
              </Label>
              <textarea
                id="gc-cap"
                rows={4}
                value={form.caption}
                onChange={(e) =>
                  setForm((f) => ({ ...f, caption: e.target.value }))
                }
                placeholder="Caption publik lengkap dengan semboyan & hashtag..."
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="gc-notes" className="text-xs font-bold">
                Catatan Produksi (Internal)
              </Label>
              <textarea
                id="gc-notes"
                rows={3}
                value={form.internalNotes}
                onChange={(e) =>
                  setForm((f) => ({ ...f, internalNotes: e.target.value }))
                }
                placeholder="Outfit terkunci, catatan editing CapCut, dsb..."
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setFormOpen(false)}
              disabled={isSaving}
            >
              Batal
            </Button>
            <Button type="submit" size="sm" disabled={isSaving}>
              {isSaving ? "Menyimpan..." : "Simpan Paket"}
            </Button>
          </div>
        </form>
      </ResponsiveModal>

      {/* MODAL MODE BACA VOICE OVER (TELEPROMPTER) */}
      <ResponsiveModal
        open={Boolean(readingItem)}
        onClose={() => setReadingItem(null)}
        title={readingItem ? `Mode Baca VO — ${readingItem.title}` : ""}
        subtitle={
          readingItem
            ? `Kategori ${readingItem.roomCategory} · ${readingItem.estimatedDuration} · Narator: ${readingItem.narrator || "Tim"}`
            : undefined
        }
        maxWidthClass="max-w-2xl"
      >
        {readingItem && (
          <div className="space-y-4">
            <div className="rounded-xl border border-border bg-muted/30 p-5 text-base sm:text-lg leading-loose whitespace-pre-wrap font-medium text-foreground">
              {readingItem.voiceoverScript}
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">
                Bacakan santai &amp; jelas dengan jeda napas tipis di tiap pergantian segmen 10 detik.
              </span>
              <Button
                size="sm"
                onClick={() =>
                  triggerCopy(
                    `vo-modal-${readingItem.id}`,
                    readingItem.voiceoverScript
                  )
                }
                className="gap-1.5"
              >
                {copiedKey === `vo-modal-${readingItem.id}` ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedKey === `vo-modal-${readingItem.id}`
                  ? "Tersalin"
                  : "Salin VO"}
              </Button>
            </div>
          </div>
        )}
      </ResponsiveModal>

      {/* MODAL HAPUS */}
      <ResponsiveModal
        open={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        title="Hapus Paket Generate Konten?"
        subtitle="Paket yang dihapus tidak dapat dikembalikan."
        maxWidthClass="max-w-md"
      >
        {deletingItem && (
          <div className="space-y-4">
            <p className="text-xs sm:text-sm text-muted-foreground">
              Apakah kamu yakin ingin menghapus paket{" "}
              <strong className="text-foreground">{deletingItem.title}</strong>?
            </p>
            <div className="flex items-center justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDeletingItem(null)}
                disabled={isDeleting}
              >
                Batal
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
              >
                {isDeleting ? "Menghapus..." : "Ya, Hapus"}
              </Button>
            </div>
          </div>
        )}
      </ResponsiveModal>
    </div>
  );
}
