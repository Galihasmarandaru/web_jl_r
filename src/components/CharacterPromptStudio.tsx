import * as React from "react";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  Lock,
  Pencil,
  Plus,
  RefreshCw,
  Shirt,
  Sparkles,
  Trash2,
  User,
  UserCheck,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type {
  CharacterGender,
  CharacterProfileItem,
} from "@/types/knowledge";

interface PresetOption {
  label: string;
  shortDesc: string;
  promptDetail: string;
}

const BODY_PRESETS: Record<CharacterGender, PresetOption[]> = {
  Wanita: [
    {
      label: "Ramping / Slim",
      shortDesc: "Postur ramping & ringan",
      promptDetail:
        "petite slim feminine build, slender shoulders and waist, natural light graceful frame, upright relaxed posture",
    },
    {
      label: "Proporsional",
      shortDesc: "Seimbang & natural",
      promptDetail:
        "slim-proportional balanced feminine build, natural healthy Indonesian frame, relaxed upright posture",
    },
    {
      label: "Atletis / Fit",
      shortDesc: "Aktif & bugar",
      promptDetail:
        "toned athletic fit feminine build, healthy active posture, subtly defined shoulders and balanced limbs",
    },
    {
      label: "Sedang / Average",
      shortDesc: "Harian natural",
      promptDetail:
        "natural average Indonesian feminine build, soft realistic everyday proportions, warm approachable posture",
    },
    {
      label: "Berisi / Curvy",
      shortDesc: "Penuh & percaya diri",
      promptDetail:
        "soft curvy fuller feminine build, natural realistic proportions, warm confident relaxed posture",
    },
  ],
  Pria: [
    {
      label: "Ramping / Slim",
      shortDesc: "Ramping & luwes",
      promptDetail:
        "lean slim masculine build, neat narrow-to-medium shoulders, light agile frame, upright posture",
    },
    {
      label: "Proporsional",
      shortDesc: "Seimbang & rapi",
      promptDetail:
        "lean-proportional balanced masculine build, natural healthy shoulders, confident relaxed upright posture",
    },
    {
      label: "Atletis / Tegap",
      shortDesc: "Bahu bidang & bugar",
      promptDetail:
        "broad-shouldered athletic fit masculine build, toned healthy posture, confident balanced stance",
    },
    {
      label: "Sedang / Average",
      shortDesc: "Harian natural",
      promptDetail:
        "natural average Indonesian masculine build, relaxed everyday proportions, approachable upright posture",
    },
    {
      label: "Berisi / Bidang",
      shortDesc: "Kokoh & tegap",
      promptDetail:
        "sturdy broad-chested fuller masculine build, grounded relaxed proportions, warm confident stance",
    },
  ],
};

const HAIR_PRESETS: Record<CharacterGender, PresetOption[]> = {
  Wanita: [
    {
      label: "Sebahu Lurus Rapi",
      shortDesc: "Belah tengah/samping natural",
      promptDetail:
        "neat shoulder-length straight natural black hair with soft middle-side parting, smooth healthy texture falling cleanly around shoulders and back of neck",
    },
    {
      label: "Panjang Bergelombang",
      shortDesc: "Soft waves alami",
      promptDetail:
        "long soft-wavy natural dark-brown-to-black hair falling neatly past the shoulders and upper back, natural soft volume and clean hairline",
    },
    {
      label: "Bob Pendek Rapi",
      shortDesc: "Modern sebahu atas",
      promptDetail:
        "clean chin-to-collarbone neat straight black bob haircut with soft tucked ends, tidy consistent silhouette around neck and back",
    },
    {
      label: "Kuncir Rapi (Low Ponytail)",
      shortDesc: "Simpel & bersih",
      promptDetail:
        "neat natural black hair tied cleanly into a low ponytail at the nape with soft face-framing strands, tidy ear line and smooth crown",
    },
    {
      label: "Hijab Pashmina Rapi",
      shortDesc: "Warna netral krem/oat",
      promptDetail:
        "neatly styled soft warm-beige neutral pashmina hijab wrapped cleanly around the head and neck with smooth modest drape from every angle, no stray hair",
    },
  ],
  Pria: [
    {
      label: "Pendek Tapered Rapi",
      shortDesc: "Belah samping bersih",
      promptDetail:
        "neat short tapered black hair with clean side parting, lightly textured top, tidy tapered sides and clean nape",
    },
    {
      label: "Two-Block Natural",
      shortDesc: "Modern rapi anak muda",
      promptDetail:
        "clean modern Indonesian two-block black hairstyle with soft natural volume on top and neatly trimmed short sides and back",
    },
    {
      label: "Comma Hair Ringan",
      shortDesc: "Belah lembut santai",
      promptDetail:
        "subtle natural comma-parted dark black hair, light airy texture on forehead, neatly tapered around ears and nape",
    },
    {
      label: "Cepak / Buzz Rapi",
      shortDesc: "Sangat bersih & tegas",
      promptDetail:
        "very neat short crew-cut black hair with clean gradual side fade and crisp tidy hairline all around the head",
    },
    {
      label: "Bergelombang Pendek",
      shortDesc: "Natural bertekstur",
      promptDetail:
        "short natural lightly wavy black hair with tidy volume on top and cleanly trimmed sides and back of neck",
    },
  ],
};

const DRESSCODE_PRESETS: Record<CharacterGender, PresetOption[]> = {
  Wanita: [
    {
      label: "Smart Casual",
      shortDesc: "Kardigan krem + khaki",
      promptDetail:
        "lightweight cream knit cardigan worn open over a clean plain white crew-neck cotton t-shirt, neat high-waisted khaki tailored trousers, small tan leather crossbody bag, slim gold wristwatch, and clean white minimalist sneakers",
    },
    {
      label: "Kuliah / Kampus",
      shortDesc: "Kemeja linen + jeans",
      promptDetail:
        "relaxed sage-green long-sleeve linen shirt with neatly rolled cuffs over a white inner top, light-blue straight-cut denim jeans, minimalist canvas tote bag, thin watch, and clean white casual sneakers",
    },
    {
      label: "WFH Santai di Kamar",
      shortDesc: "Knit lembut + kulot",
      promptDetail:
        "soft breathable oatmeal-beige lightweight ribbed knit top, comfortable loose dark-grey cotton culotte pants, slim wristwatch, clean neat indoor home slippers or bare socks",
    },
    {
      label: "Eksekutif Muda",
      shortDesc: "Blazer ringan + celana bahan",
      promptDetail:
        "tailored warm-beige lightweight blazer over a crisp ivory blouse, neat charcoal tailored straight trousers, slim leather watch, subtle stud earrings, and clean beige loafers",
    },
    {
      label: "Hangout / Kafe",
      shortDesc: "Blus earth-tone + rok/celana",
      promptDetail:
        "chic warm terracotta-brown short-sleeve cotton blouse tucked into cream high-waisted wide-leg trousers, minimalist shoulder bag, slim wristwatch, and clean neutral flat sandals",
    },
    {
      label: "Sporty / Aktif",
      shortDesc: "Activewear cerah sopan",
      promptDetail:
        "clean pastel mint-green breathable modest dri-fit athletic tee, dark charcoal athletic joggers, slim sports smartwatch, and clean white running sneakers",
    },
  ],
  Pria: [
    {
      label: "Smart Casual",
      shortDesc: "Kemeja biru muda + chino",
      promptDetail:
        "crisp plain light-blue short-sleeve casual button-up cotton shirt worn neatly untucked, tailored dark-grey chino trousers, classic silver-strap wristwatch, and clean white leather sneakers",
    },
    {
      label: "Kuliah / Kampus",
      shortDesc: "Overshirt olive + jeans",
      promptDetail:
        "clean olive-green cotton overshirt worn open over a plain white crew-neck t-shirt, neat dark-indigo straight jeans, compact dark minimalist backpack, wristwatch, and clean white sneakers",
    },
    {
      label: "WFH Santai di Kamar",
      shortDesc: "Kaus katun + jogger rapi",
      promptDetail:
        "clean heavyweight plain heather-grey cotton crew-neck t-shirt, neat dark-charcoal tapered cotton lounge joggers, minimalist wristwatch, and clean indoor house slippers",
    },
    {
      label: "Eksekutif Muda",
      shortDesc: "Kemeja panjang + celana bahan",
      promptDetail:
        "crisp tailored white long-sleeve dress shirt with sleeves neatly rolled to forearms, dark navy tailored slim-straight trousers, leather belt, classic leather-strap wristwatch, and dark brown loafers",
    },
    {
      label: "Hangout / Kafe",
      shortDesc: "Polo rajut krem + khaki",
      promptDetail:
        "neat warm-cream textured knit polo shirt, tailored khaki chino trousers, minimalist silver wristwatch, and clean off-white suede sneakers",
    },
    {
      label: "Sporty / Aktif",
      shortDesc: "Dry-fit + celana training",
      promptDetail:
        "clean navy-blue breathable athletic dry-fit t-shirt, neat black tapered athletic training pants, black sports smartwatch, and clean white running shoes",
    },
  ],
};

function defaultFaceDescription(gender: CharacterGender, ageLabel: string): string {
  const ageNum = ageLabel.replace(/[^\d]/g, "") || (gender === "Pria" ? "25" : "24");
  if (gender === "Pria") {
    return `${ageNum}-year-old Indonesian young professional man with a clean friendly oval-square face, natural warm-tan clear skin, neatly groomed eyebrows, clean-shaven jaw, calm confident approachable expression`;
  }
  return `${ageNum}-year-old Indonesian young woman with a friendly oval face, natural clear warm-beige skin, soft dark-brown eyes, subtle natural makeup, calm approachable expression`;
}

export function buildCharacterPrompts(params: {
  name: string;
  gender: CharacterGender;
  ageLabel: string;
  heightLabel: string;
  faceDescription: string;
  hairDescription: string;
  bodyDescription: string;
  dresscodeDescription: string;
}): {
  head8AnglePrompt: string;
  bodyDresscodePrompt: string;
  characterLockSnippet: string;
} {
  const ageNum =
    params.ageLabel.replace(/[^\d]/g, "") || (params.gender === "Pria" ? "25" : "24");
  const genderEn = params.gender === "Pria" ? "Indonesian man" : "Indonesian woman";
  const height = params.heightLabel.trim() || (params.gender === "Pria" ? "174 cm" : "163 cm");
  const face = params.faceDescription.trim() || defaultFaceDescription(params.gender, params.ageLabel);
  const hair = params.hairDescription.trim();
  const body = params.bodyDescription.trim();
  const outfit = params.dresscodeDescription.trim();
  const displayName = params.name.trim() || (params.gender === "Pria" ? "Raka" : "Bella");

  const head8AnglePrompt = `Create ONE ultra-sharp photorealistic 8-angle head-and-hair turnaround character reference sheet (horizontal 16:9 layout, clean 4 columns x 2 rows grid, 8 equal frames) on a plain light neutral studio grey background with soft even studio lighting.

CHARACTER IDENTITY (100% IDENTICAL ACROSS ALL 8 FRAMES):
${face}.
Hair condition (must stay 100% consistent in length, parting, volume, and silhouette from every angle): ${hair}.
Wearing only a simple plain white crew-neck top visible at the collarbone so the neck, hairline, and hair silhouette remain completely unobstructed.

EXACT 8 COMPASS ANGLES (360-DEGREE FULL HEAD & HAIR COVERAGE — NO DUPLICATE ANGLES):
Top Row — Row 1 (turning clockwise toward the RIGHT edge of the frame, left to right):
1. Row 1, Col 1 — Front View (0°): Looking straight at the camera, both ears equally visible.
2. Row 1, Col 2 — Front-Right 3/4 View (45°): Head turned 45° toward the RIGHT edge of the frame (nose pointing RIGHT, RIGHT ear clearly visible, left ear mostly hidden).
3. Row 1, Col 3 — Right Side Profile (90°): Pure side profile facing strictly toward the RIGHT edge of the frame (nose pointing RIGHT, ONLY RIGHT ear visible).
4. Row 1, Col 4 — Rear-Right 3/4 View (135°): Head turned away toward the RIGHT edge of the frame (back of head dominant, jawline/cheek receding toward the RIGHT edge, ONLY RIGHT ear visible, left ear completely hidden).

Bottom Row — Row 2 (continuing around the back toward the LEFT edge of the frame, left to right):
5. Row 2, Col 1 — Exact Back View (180°): Full dead-center rear view of the head, crown, and back hairline, both ears barely visible symmetrically, ZERO face visible.
6. Row 2, Col 2 — Rear-Left 3/4 View (225°): STRICTLY the horizontal mirror opposite of Row 1 Col 4! Head turned away toward the LEFT edge of the frame (back-left of head dominant, jawline/cheek receding toward the LEFT edge, ONLY the LEFT ear visible, RIGHT ear completely hidden — DO NOT face right and DO NOT duplicate Row 1 Col 4).
7. Row 2, Col 3 — Left Side Profile (270°): Pure side profile facing strictly toward the LEFT edge of the frame (nose pointing LEFT, ONLY LEFT ear visible).
8. Row 2, Col 4 — Front-Left 3/4 View (315°): Head turned 45° toward the LEFT edge of the frame (nose pointing LEFT, LEFT ear clearly visible, right ear mostly hidden).

STYLE & CONSISTENCY RULES:
Photorealistic 85mm studio portrait photography, consistent camera distance, identical head scale, identical lighting and skin tone across all 8 views, neutral relaxed expression, crisp hair strands, every single one of the 8 frames MUST show a distinct unique angle (strictly verify Row 2 Col 2 faces LEFT showing the LEFT ear, opposite of Row 1 Col 4), no text labels, no watermarks, no extra props.`;

  const bodyDresscodePrompt = `Using the attached 8-angle head-and-hair turnaround image as the STRICT facial and hair identity reference, create ONE ultra-sharp photorealistic full-body 3-view character proportion and outfit reference sheet (horizontal 16:9 layout, 3 equal vertical panels side by side: Front View, Side Profile View, Back View) on a plain light neutral studio grey background with soft even studio lighting.

IDENTITY LOCK:
Keep the EXACT same face, skin tone, and hair (${hair}) from the attached 8-angle head reference sheet without any alteration.

BODY BUILD & POSTURE:
${ageNum}-year-old ${genderEn}, ${body}, height around ${height}, head-to-toe full body visible with feet planted naturally on the studio floor.

EXACT DRESSCODE & OUTFIT (IDENTICAL ACROSS ALL 3 VIEWS):
${outfit}.

STYLE & CONSISTENCY RULES:
Photorealistic studio catalog photography, natural true-to-life fabric folds and proportions, consistent height and clothing details across Front, Side, and Back views, no text, no watermark, no background clutter.`;

  const characterLockSnippet = `${displayName}, a ${ageNum}-year-old ${genderEn} (${face}), hair: ${hair}, body build: ${body} (height ~${height}), wearing: ${outfit}.`;

  return {
    head8AnglePrompt,
    bodyDresscodePrompt,
    characterLockSnippet,
  };
}

async function copyText(text: string): Promise<boolean> {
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
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
  return false;
}

export function CharacterPromptStudio({
  characters,
  activeCharacterId,
  syncError,
  onSelectActiveCharacter,
  onSaveCharacter,
  onLockDefaultCharacter,
  onDeleteCharacter,
  onGoToGenerateTab,
}: {
  characters: CharacterProfileItem[];
  activeCharacterId: string | null;
  syncError: string | null;
  onSelectActiveCharacter: (id: string) => void;
  onSaveCharacter: (
    payload: Omit<CharacterProfileItem, "id" | "tenantSlug" | "createdAt" | "updatedAt"> & {
      id?: string;
    }
  ) => Promise<CharacterProfileItem | null>;
  onLockDefaultCharacter: (id: string) => Promise<void>;
  onDeleteCharacter: (id: string) => Promise<void>;
  onGoToGenerateTab: () => void;
}) {
  const [editingId, setEditingId] = React.useState<string | undefined>(undefined);
  const [gender, setGender] = React.useState<CharacterGender>("Wanita");
  const [name, setName] = React.useState("Bella — Smart Casual");
  const [ageLabel, setAgeLabel] = React.useState("24 tahun");
  const [heightLabel, setHeightLabel] = React.useState("163 cm");
  const [faceDescription, setFaceDescription] = React.useState(() =>
    defaultFaceDescription("Wanita", "24 tahun")
  );
  const [hairPreset, setHairPreset] = React.useState(HAIR_PRESETS.Wanita[0].label);
  const [hairDescription, setHairDescription] = React.useState(
    HAIR_PRESETS.Wanita[0].promptDetail
  );
  const [bodyPreset, setBodyPreset] = React.useState(BODY_PRESETS.Wanita[1].label);
  const [bodyDescription, setBodyDescription] = React.useState(
    BODY_PRESETS.Wanita[1].promptDetail
  );
  const [dresscodePreset, setDresscodePreset] = React.useState(
    DRESSCODE_PRESETS.Wanita[0].label
  );
  const [dresscodeDescription, setDresscodeDescription] = React.useState(
    DRESSCODE_PRESETS.Wanita[0].promptDetail
  );

  const [isSaving, setIsSaving] = React.useState(false);
  const [saveMessage, setSaveMessage] = React.useState<string | null>(null);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  const triggerCopy = async (key: string, text: string) => {
    const ok = await copyText(text);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    }
  };

  const handleGenderSwitch = (nextGender: CharacterGender) => {
    if (nextGender === gender) return;
    setGender(nextGender);
    const nextAge = nextGender === "Pria" ? "25 tahun" : "24 tahun";
    const nextHeight = nextGender === "Pria" ? "174 cm" : "163 cm";
    const nextHair = HAIR_PRESETS[nextGender][0];
    const nextBody = BODY_PRESETS[nextGender][1];
    const nextDress = DRESSCODE_PRESETS[nextGender][0];

    setAgeLabel(nextAge);
    setHeightLabel(nextHeight);
    setFaceDescription(defaultFaceDescription(nextGender, nextAge));
    setHairPreset(nextHair.label);
    setHairDescription(nextHair.promptDetail);
    setBodyPreset(nextBody.label);
    setBodyDescription(nextBody.promptDetail);
    setDresscodePreset(nextDress.label);
    setDresscodeDescription(nextDress.promptDetail);
    if (!editingId) {
      setName(
        nextGender === "Pria"
          ? `Raka — ${nextDress.label}`
          : `Bella — ${nextDress.label}`
      );
    }
  };

  const handlePickBody = (preset: PresetOption) => {
    setBodyPreset(preset.label);
    setBodyDescription(preset.promptDetail);
  };

  const handlePickHair = (preset: PresetOption) => {
    setHairPreset(preset.label);
    setHairDescription(preset.promptDetail);
  };

  const handlePickDresscode = (preset: PresetOption) => {
    setDresscodePreset(preset.label);
    setDresscodeDescription(preset.promptDetail);
    if (!editingId) {
      const baseName = name.split("—")[0]?.trim() || (gender === "Pria" ? "Raka" : "Bella");
      setName(`${baseName} — ${preset.label}`);
    }
  };

  const resetNewForm = () => {
    setEditingId(undefined);
    const nextHair = HAIR_PRESETS[gender][0];
    const nextBody = BODY_PRESETS[gender][1];
    const nextDress = DRESSCODE_PRESETS[gender][0];
    const nextAge = gender === "Pria" ? "25 tahun" : "24 tahun";
    setName(gender === "Pria" ? "Raka — Smart Casual" : "Bella — Smart Casual");
    setAgeLabel(nextAge);
    setHeightLabel(gender === "Pria" ? "174 cm" : "163 cm");
    setFaceDescription(defaultFaceDescription(gender, nextAge));
    setHairPreset(nextHair.label);
    setHairDescription(nextHair.promptDetail);
    setBodyPreset(nextBody.label);
    setBodyDescription(nextBody.promptDetail);
    setDresscodePreset(nextDress.label);
    setDresscodeDescription(nextDress.promptDetail);
    setFormError(null);
    setSaveMessage(null);
  };

  const loadCharacterIntoEditor = (c: CharacterProfileItem) => {
    setEditingId(c.id);
    setGender(c.gender);
    setName(c.name);
    setAgeLabel(c.ageLabel);
    setHeightLabel(c.heightLabel);
    setFaceDescription(c.faceDescription);
    setHairPreset("Kustom");
    setHairDescription(c.hairDescription);
    setBodyPreset(c.bodyPreset);
    setBodyDescription(c.bodyDescription);
    setDresscodePreset(c.dresscodePreset);
    setDresscodeDescription(c.dresscodeDescription);
    setFormError(null);
    setSaveMessage(null);
  };

  const generated = React.useMemo(
    () =>
      buildCharacterPrompts({
        name,
        gender,
        ageLabel,
        heightLabel,
        faceDescription,
        hairDescription,
        bodyDescription,
        dresscodeDescription,
      }),
    [
      name,
      gender,
      ageLabel,
      heightLabel,
      faceDescription,
      hairDescription,
      bodyDescription,
      dresscodeDescription,
    ]
  );

  const handleSaveAndLock = async (lockNow: boolean) => {
    setFormError(null);
    setSaveMessage(null);
    if (!name.trim()) {
      setFormError("Nama karakter wajib diisi.");
      return;
    }

    setIsSaving(true);
    try {
      const saved = await onSaveCharacter({
        id: editingId,
        name: name.trim(),
        gender,
        ageLabel: ageLabel.trim() || "24 tahun",
        heightLabel: heightLabel.trim() || (gender === "Pria" ? "174 cm" : "163 cm"),
        faceDescription: faceDescription.trim(),
        hairDescription: hairDescription.trim(),
        bodyPreset,
        bodyDescription: bodyDescription.trim(),
        dresscodePreset,
        dresscodeDescription: dresscodeDescription.trim(),
        head8AnglePrompt: generated.head8AnglePrompt,
        bodyDresscodePrompt: generated.bodyDresscodePrompt,
        characterLockSnippet: generated.characterLockSnippet,
        isLockedDefault: lockNow,
      });

      if (saved) {
        setEditingId(saved.id);
        onSelectActiveCharacter(saved.id);
        setSaveMessage(
          lockNow
            ? `Karakter "${saved.name}" tersimpan dan otomatis dikunci untuk semua prompt di Generate Konten!`
            : `Karakter "${saved.name}" berhasil disimpan.`
        );
      }
    } finally {
      setIsSaving(false);
    }
  };

  const activeCharacter = React.useMemo(
    () => characters.find((c) => c.id === activeCharacterId) ?? null,
    [characters, activeCharacterId]
  );

  return (
    <div className="space-y-5">
      {/* BANNER ALUR KARAKTER 2-SHEET */}
      <Card className="border-primary/25 bg-card">
        <CardContent className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm sm:text-base font-extrabold text-foreground flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-primary" />
                Studio Prompt Karakter — 8-Sudut Wajah &amp; Rambut + Tubuh &amp; Dresscode
              </h3>
              <Badge variant="outline" className="text-[10px] font-bold">
                Nano Banana 3 · Character Lock
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground max-w-3xl">
              Buat 2 lembar referensi karakter sekali saja: <strong>(1) Sheet 8-Sudut Wajah &amp; Rambut (360° dalam 1 gambar)</strong> dan <strong>(2) Sheet Full-Body Bentuk Tubuh &amp; Dresscode</strong>. Setelah dikunci, wajah, tubuh, &amp; dresscode ini otomatis disuntikkan ke seluruh prompt di tab <strong>Paket Generate Konten</strong>.
            </p>
          </div>

          {activeCharacter && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Badge className="bg-emerald-700 text-white border-emerald-700 text-xs gap-1.5 py-1 px-2.5">
                <Lock className="h-3 w-3" />
                Terkunci: {activeCharacter.name}
              </Badge>
              <Button
                size="sm"
                onClick={onGoToGenerateTab}
                className="h-8 text-xs font-semibold gap-1.5"
              >
                Buka Paket Generate Konten
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {syncError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-xs">{syncError}</AlertDescription>
        </Alert>
      )}

      {/* BUILDER GRID: KIRI KONFIGURASI, KANAN 2 PROMPT SIAP COPY */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* KOLOM KIRI: KONTROL PRESET & FORM */}
        <Card className="xl:col-span-5 border-border bg-card">
          <CardHeader className="p-4 sm:p-5 pb-3 border-b border-border/60 flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle className="text-sm sm:text-base font-extrabold">
                {editingId ? "Edit Profil Karakter" : "Buat Karakter Baru"}
              </CardTitle>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Klik tombol preset Gender, Bentuk Tubuh, Rambut, &amp; Dresscode di bawah.
              </p>
            </div>
            {editingId && (
              <Button
                size="sm"
                variant="outline"
                onClick={resetNewForm}
                className="h-7 text-xs gap-1"
              >
                <Plus className="h-3.5 w-3.5" />
                Baru
              </Button>
            )}
          </CardHeader>

          <CardContent className="p-4 sm:p-5 space-y-4">
            {formError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-xs">{formError}</AlertDescription>
              </Alert>
            )}
            {saveMessage && (
              <Alert className="border-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-100">
                <Check className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                <AlertDescription className="text-xs font-medium">
                  {saveMessage}
                </AlertDescription>
              </Alert>
            )}

            {/* 1. PILIH GENDER */}
            <div className="space-y-1.5">
              <Label className="text-xs font-bold">1. Pilih Gender Karakter</Label>
              <div className="grid grid-cols-2 gap-2">
                {(["Wanita", "Pria"] as const).map((g) => (
                  <Button
                    key={g}
                    type="button"
                    variant={gender === g ? "default" : "outline"}
                    onClick={() => handleGenderSwitch(g)}
                    className="h-10 text-xs sm:text-sm font-bold gap-2"
                  >
                    <User className="h-4 w-4" />
                    {g}
                  </Button>
                ))}
              </div>
            </div>

            {/* IDENTITAS RINGKAS */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="sm:col-span-3 space-y-1">
                <Label htmlFor="char-name" className="text-xs font-bold">
                  Nama Profil Karakter
                </Label>
                <Input
                  id="char-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Bella — Smart Casual Krim"
                  className="h-9 text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="char-age" className="text-xs font-bold">
                  Usia
                </Label>
                <Input
                  id="char-age"
                  value={ageLabel}
                  onChange={(e) => setAgeLabel(e.target.value)}
                  placeholder="24 tahun"
                  className="h-9 text-xs"
                />
              </div>
              <div className="sm:col-span-2 space-y-1">
                <Label htmlFor="char-height" className="text-xs font-bold">
                  Tinggi Badan
                </Label>
                <Input
                  id="char-height"
                  value={heightLabel}
                  onChange={(e) => setHeightLabel(e.target.value)}
                  placeholder={gender === "Pria" ? "174 cm" : "163 cm"}
                  className="h-9 text-xs"
                />
              </div>
            </div>

            {/* 2. PILIH BENTUK TUBUH & PERAWAKAN */}
            <div className="space-y-1.5">
              <Label className="text-xs font-bold">
                2. Bentuk Tubuh &amp; Perawakan ({gender})
              </Label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {BODY_PRESETS[gender].map((preset) => {
                  const active = bodyPreset === preset.label;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => handlePickBody(preset)}
                      className={cn(
                        "rounded-lg border px-2.5 py-2 text-left transition-colors cursor-pointer",
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background hover:bg-muted/60 text-foreground"
                      )}
                    >
                      <div className="text-[11px] font-bold leading-tight">
                        {preset.label}
                      </div>
                      <div
                        className={cn(
                          "text-[10px] mt-0.5 leading-tight",
                          active
                            ? "text-primary-foreground/80"
                            : "text-muted-foreground"
                        )}
                      >
                        {preset.shortDesc}
                      </div>
                    </button>
                  );
                })}
              </div>
              <textarea
                rows={2}
                value={bodyDescription}
                onChange={(e) => setBodyDescription(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-2.5 py-1.5 text-[11px] leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="Detail bentuk tubuh & postur (Bahasa Inggris)..."
              />
            </div>

            {/* 3. KONDISI RAMBUT & WAJAH */}
            <div className="space-y-1.5">
              <Label className="text-xs font-bold">
                3. Gaya &amp; Kondisi Rambut ({gender})
              </Label>
              <div className="flex flex-wrap gap-1.5">
                {HAIR_PRESETS[gender].map((preset) => {
                  const active = hairPreset === preset.label;
                  return (
                    <Button
                      key={preset.label}
                      type="button"
                      size="sm"
                      variant={active ? "default" : "outline"}
                      onClick={() => handlePickHair(preset)}
                      className="h-7 text-[11px] font-semibold px-2.5"
                    >
                      {preset.label}
                    </Button>
                  );
                })}
              </div>
              <textarea
                rows={2}
                value={hairDescription}
                onChange={(e) => setHairDescription(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-2.5 py-1.5 text-[11px] leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="Detail potongan, warna & tekstur rambut..."
              />
              <Label htmlFor="char-face" className="text-[11px] font-semibold text-muted-foreground">
                Detail Wajah &amp; Kulit (bisa disesuaikan)
              </Label>
              <textarea
                id="char-face"
                rows={2}
                value={faceDescription}
                onChange={(e) => setFaceDescription(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-2.5 py-1.5 text-[11px] leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            {/* 4. PILIH DRESSCODE WANITA / PRIA */}
            <div className="space-y-1.5">
              <Label className="text-xs font-bold flex items-center gap-1.5">
                <Shirt className="h-3.5 w-3.5 text-primary" />
                4. Pilih Dresscode {gender}
              </Label>
              <div className="grid grid-cols-2 gap-1.5">
                {DRESSCODE_PRESETS[gender].map((preset) => {
                  const active = dresscodePreset === preset.label;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => handlePickDresscode(preset)}
                      className={cn(
                        "rounded-lg border px-2.5 py-2 text-left transition-colors cursor-pointer",
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background hover:bg-muted/60 text-foreground"
                      )}
                    >
                      <div className="text-[11px] font-bold leading-tight">
                        {preset.label}
                      </div>
                      <div
                        className={cn(
                          "text-[10px] mt-0.5 leading-tight",
                          active
                            ? "text-primary-foreground/80"
                            : "text-muted-foreground"
                        )}
                      >
                        {preset.shortDesc}
                      </div>
                    </button>
                  );
                })}
              </div>
              <textarea
                rows={3}
                value={dresscodeDescription}
                onChange={(e) => setDresscodeDescription(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-2.5 py-1.5 text-[11px] leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="Detail baju, celana/rok, aksesori, & sepatu (bisa diubah warna/modelnya)..."
              />
            </div>

            {/* TOMBOL SIMPAN & KUNCI */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border">
              <Button
                type="button"
                onClick={() => handleSaveAndLock(true)}
                disabled={isSaving}
                className="flex-1 gap-1.5 font-bold text-xs"
              >
                <Lock className="h-3.5 w-3.5" />
                {isSaving
                  ? "Menyimpan..."
                  : "Simpan & Kunci untuk Generate Konten"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleSaveAndLock(false)}
                disabled={isSaving}
                className="text-xs font-semibold"
              >
                Simpan Saja
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* KOLOM KANAN: LIVE 2 PROMPT NANO BANANA 3 */}
        <div className="xl:col-span-7 space-y-4">
          {/* PROMPT 1: 8-SUDUT WAJAH & RAMBUT */}
          <Card className="border-border bg-card">
            <CardHeader className="p-4 pb-3 border-b border-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge className="text-[10px] font-bold">PROMPT 1 · WAJAH &amp; RAMBUT</Badge>
                  <Badge variant="outline" className="text-[10px] font-semibold">
                    8 Sudut Mata Angin (360° · Grid 4×2)
                  </Badge>
                  <Badge className="bg-sky-700 text-white border-sky-700 text-[10px] font-bold">
                    Ratio 16:9 · Min 2K / 4K
                  </Badge>
                </div>
                <CardTitle className="text-sm font-extrabold">
                  Generate 8 Wajah + Kondisi Rambut dalam 1 Gambar (Nano Banana 3)
                </CardTitle>
              </div>
              <Button
                size="sm"
                variant={copiedKey === "preview-head" ? "default" : "outline"}
                onClick={() =>
                  triggerCopy("preview-head", generated.head8AnglePrompt)
                }
                className="h-8 text-xs font-semibold gap-1.5 shrink-0"
              >
                {copiedKey === "preview-head" ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedKey === "preview-head"
                  ? "Prompt 1 Disalin"
                  : "Copy Prompt 1"}
              </Button>
            </CardHeader>
            <CardContent className="p-4 space-y-2">
              <p className="text-[11px] text-muted-foreground">
                Langkah A: Buka <strong>Nano Banana 3</strong>, pilih <strong>Aspect Ratio 16:9 (Landscape) · Resolusi 2K/4K</strong> (tanpa attach gambar) → tempel Prompt 1 → simpan hasilnya sebagai <strong>Sheet 8-Sudut Wajah</strong>. Mencakup 0°, 45°, 90°, 135°, 180°, 225°, 270°, dan 315°.
              </p>
              <pre className="rounded-xl border border-border bg-muted/40 p-3.5 text-[11px] leading-relaxed whitespace-pre-wrap font-mono text-foreground max-h-64 overflow-y-auto">
                {generated.head8AnglePrompt}
              </pre>
            </CardContent>
          </Card>

          {/* PROMPT 2: BENTUK TUBUH, PERAWAKAN & DRESSCODE */}
          <Card className="border-border bg-card">
            <CardHeader className="p-4 pb-3 border-b border-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge className="text-[10px] font-bold">PROMPT 2 · TUBUH &amp; DRESSCODE</Badge>
                  <Badge variant="outline" className="text-[10px] font-semibold">
                    Full-Body 3-View (Depan · Samping · Belakang)
                  </Badge>
                  <Badge className="bg-sky-700 text-white border-sky-700 text-[10px] font-bold">
                    Ratio 16:9 · Min 2K / 4K
                  </Badge>
                </div>
                <CardTitle className="text-sm font-extrabold">
                  Generate Bentuk Tubuh, Perawakan &amp; Pakaian (Attach Hasil Prompt 1)
                </CardTitle>
              </div>
              <Button
                size="sm"
                variant={copiedKey === "preview-body" ? "default" : "outline"}
                onClick={() =>
                  triggerCopy("preview-body", generated.bodyDresscodePrompt)
                }
                className="h-8 text-xs font-semibold gap-1.5 shrink-0"
              >
                {copiedKey === "preview-body" ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedKey === "preview-body"
                  ? "Prompt 2 Disalin"
                  : "Copy Prompt 2"}
              </Button>
            </CardHeader>
            <CardContent className="p-4 space-y-2">
              <p className="text-[11px] text-muted-foreground">
                Langkah B: Di <strong>Nano Banana 3</strong>, pilih <strong>Aspect Ratio 16:9 (Landscape) · Resolusi 2K/4K</strong>, <strong>attach gambar 8-Sudut Wajah (hasil Prompt 1)</strong>, lalu tempel Prompt 2 → simpan hasilnya sebagai <strong>Sheet Tubuh &amp; Dresscode</strong>.
              </p>
              <pre className="rounded-xl border border-border bg-muted/40 p-3.5 text-[11px] leading-relaxed whitespace-pre-wrap font-mono text-foreground max-h-64 overflow-y-auto">
                {generated.bodyDresscodePrompt}
              </pre>
            </CardContent>
          </Card>

          {/* RINGKASAN CHARACTER LOCK YANG TERSUNTIK KE GENERATE KONTEN */}
          <Card className="border-emerald-300/70 bg-emerald-50/40 dark:bg-emerald-950/20 dark:border-emerald-800/60">
            <CardContent className="p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-foreground flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                  Kunci Karakter Otomatis untuk Tab Generate Konten
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 text-xs gap-1"
                  onClick={() =>
                    triggerCopy("preview-lock", generated.characterLockSnippet)
                  }
                >
                  {copiedKey === "preview-lock" ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedKey === "preview-lock" ? "Disalin" : "Salin Snippet"}
                </Button>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {generated.characterLockSnippet}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* DAFTAR KARAKTER TERSIMPAN */}
      <Card className="border-border bg-card">
        <CardHeader className="p-4 sm:p-5 pb-3 border-b border-border/60 flex flex-row items-center justify-between gap-2">
          <div>
            <CardTitle className="text-sm sm:text-base font-extrabold flex items-center gap-2">
              Daftar Karakter Tersimpan
              <Badge variant="secondary" className="text-[11px]">
                {characters.length} Karakter
              </Badge>
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              Pilih satu karakter untuk dikunci — seluruh prompt di tab <strong>Paket Generate Konten</strong> akan langsung memakai wajah, tubuh, &amp; dresscode karakter tersebut.
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={resetNewForm}
            className="h-8 text-xs gap-1.5 shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Reset Form
          </Button>
        </CardHeader>

        <CardContent className="p-4 sm:p-5">
          {characters.length === 0 ? (
            <div className="rounded-xl border border-dashed p-6 text-center text-xs text-muted-foreground">
              Belum ada karakter tersimpan. Atur Gender, Bentuk Tubuh, &amp; Dresscode di atas lalu klik <strong>Simpan &amp; Kunci untuk Generate Konten</strong>.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {characters.map((c) => {
                const isActive = c.id === activeCharacterId;
                return (
                  <div
                    key={c.id}
                    className={cn(
                      "rounded-xl border p-4 space-y-3 transition-colors",
                      isActive
                        ? "border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20"
                        : "border-border bg-muted/20"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge
                            variant={c.gender === "Wanita" ? "default" : "secondary"}
                            className="text-[10px] font-bold"
                          >
                            {c.gender}
                          </Badge>
                          <Badge variant="outline" className="text-[10px]">
                            {c.bodyPreset} · {c.heightLabel}
                          </Badge>
                          <Badge variant="outline" className="text-[10px]">
                            {c.dresscodePreset}
                          </Badge>
                          {isActive && (
                            <Badge className="bg-emerald-700 text-white border-emerald-700 text-[10px] gap-1">
                              <Lock className="h-2.5 w-2.5" />
                              Terkunci Aktif
                            </Badge>
                          )}
                        </div>
                        <h4 className="text-sm font-extrabold text-foreground truncate">
                          {c.name}
                        </h4>
                      </div>
                    </div>

                    <p className="text-[11px] leading-relaxed text-muted-foreground line-clamp-3">
                      {c.characterLockSnippet}
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {!isActive ? (
                        <Button
                          size="sm"
                          onClick={() => onLockDefaultCharacter(c.id)}
                          className="h-7 text-[11px] font-bold gap-1"
                        >
                          <Lock className="h-3 w-3" />
                          Kunci untuk Generate Konten
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={onGoToGenerateTab}
                          className="h-7 text-[11px] font-bold gap-1"
                        >
                          Pakai di Generate Konten
                          <ArrowRight className="h-3 w-3" />
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          triggerCopy(`lib-head-${c.id}`, c.head8AnglePrompt)
                        }
                        className="h-7 text-[11px] gap-1"
                      >
                        {copiedKey === `lib-head-${c.id}` ? (
                          <Check className="h-3 w-3" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        8-Sudut
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          triggerCopy(`lib-body-${c.id}`, c.bodyDresscodePrompt)
                        }
                        className="h-7 text-[11px] gap-1"
                      >
                        {copiedKey === `lib-body-${c.id}` ? (
                          <Check className="h-3 w-3" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        Tubuh
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => loadCharacterIntoEditor(c)}
                        className="h-7 text-[11px] gap-1"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onDeleteCharacter(c.id)}
                        className="h-7 text-[11px] gap-1 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
