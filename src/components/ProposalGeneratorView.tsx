import * as React from "react";
import {
  AlertCircle,
  Building2,
  Calculator,
  Check,
  Copy,
  FilePlus2,
  FileText,
  FolderOpen,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTenantCollection } from "@/hooks/useTenantCollection";
import {
  deleteProposalFromSupabase,
  fetchB2BPartnersFromSupabase,
  fetchPricingPackagesFromSupabase,
  fetchProposalsFromSupabase,
  upsertProposalToSupabase,
} from "@/lib/supabase";
import { cn } from "@/lib/utils";
import type {
  B2BPartnerItem,
  PricingPackageItem,
  ProposalItem,
  ProposalPackageRow,
  ProposalTemplateConfig,
  TenantOperationsConfig,
  TenantProfile,
} from "@/types/knowledge";

function fmtIDR(val: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(val);
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatDateIndo(iso: string | null): string {
  if (!iso) return "-";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const months = [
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
  return `${d} ${months[m - 1] ?? m} ${y}`;
}

const FALLBACK_TEMPLATES: ProposalTemplateConfig[] = [
  {
    key: "client-offer",
    label: "Proposal Penawaran Klien",
    badge: "Penawaran Layanan",
    defaultTitle: "Proposal Penawaran Layanan",
    recipientLabel: "Kepada Yth.",
    recipientRolePlaceholder: "Acara / Kebutuhan Layanan",
    openingLetter:
      "Halo! Terima kasih telah menghubungi kami. Berikut rincian penawaran layanan yang telah kami siapkan sesuai kebutuhan acara dan target konten Anda.",
    highlights: [
      "Eksekusi tim profesional dengan alur koordinasi rapi sebelum hari-H.",
      "Pengiriman materi cepat dan terstruktur sesuai standar kualitas tim.",
    ],
    packages: [
      {
        id: "pkg-default-1",
        name: "Paket Standar",
        priceLabel: "Sesuai Kesepakatan",
        description: "Cakupan layanan inti beserta pendampingan di lapangan.",
      },
    ],
    deliverables: "• Materi siap pakai sesuai cakupan paket\n• Pengiriman file terstruktur",
    terms: "• DP untuk penguncian jadwal\n• Ketentuan revisi sesuai kesepakatan awal",
    closingCta: "Silakan hubungi kami kembali untuk diskusi lanjutan dan penguncian tanggal.",
  },
];

const PROPOSAL_STATUS_OPTIONS: ProposalItem["status"][] = [
  "Draft",
  "Terkirim",
  "Disetujui",
  "Arsip",
];

const PROPOSAL_STATUS_CLASS: Record<ProposalItem["status"], string> = {
  Draft: "border-slate-200 bg-slate-100 text-slate-700",
  Terkirim: "border-blue-200 bg-blue-50 text-blue-700",
  Disetujui: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Arsip: "border-amber-200 bg-amber-50 text-amber-800",
};

interface ProposalEditorState {
  editingId: string | null;
  title: string;
  templateKey: string;
  recipientName: string;
  recipientRole: string;
  proposalDate: string;
  validUntil: string;
  openingLetter: string;
  highlights: string[];
  packages: ProposalPackageRow[];
  deliverables: string;
  terms: string;
  closingCta: string;
  status: ProposalItem["status"];
}

function buildStateFromTemplate(template: ProposalTemplateConfig): ProposalEditorState {
  return {
    editingId: null,
    title: template.defaultTitle,
    templateKey: template.key,
    recipientName: "",
    recipientRole: "",
    proposalDate: getTodayIso(),
    validUntil: "",
    openingLetter: template.openingLetter,
    highlights: [...template.highlights],
    packages: template.packages.map((p, idx) => ({
      ...p,
      id: `${p.id}-${Date.now()}-${idx}`,
    })),
    deliverables: template.deliverables,
    terms: template.terms,
    closingCta: template.closingCta,
    status: "Draft",
  };
}

function parseBulletLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*[•\-*]\s*/, "").trim())
    .filter(Boolean);
}

function splitHighlight(text: string): { lead?: string; rest: string } {
  const idx = text.indexOf(":");
  if (idx > 0 && idx <= 40) {
    const lead = text.slice(0, idx).trim();
    const rest = text.slice(idx + 1).trim();
    if (lead && rest) {
      return { lead, rest };
    }
  }
  return { rest: text };
}

function chunkArray<T>(items: T[], size: number): T[][] {
  if (size <= 0 || items.length === 0) return [];
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

function buildPlainTextProposal(draft: ProposalEditorState, tenant: TenantProfile): string {
  const lines: string[] = [
    `*${draft.title.toUpperCase()}*`,
    `${tenant.name} — ${tenant.badge}`,
    `Tanggal: ${formatDateIndo(draft.proposalDate)}${
      draft.validUntil ? ` (Berlaku s/d ${formatDateIndo(draft.validUntil)})` : ""
    }`,
    "",
  ];

  if (draft.recipientName || draft.recipientRole) {
    lines.push(
      `Kepada Yth: ${draft.recipientName || "-"}${
        draft.recipientRole ? ` (${draft.recipientRole})` : ""
      }`,
      ""
    );
  }

  if (draft.openingLetter.trim()) {
    lines.push(draft.openingLetter.trim(), "");
  }

  const cleanHighlights = draft.highlights.map((h) => h.trim()).filter(Boolean);
  if (cleanHighlights.length > 0) {
    lines.push("*NILAI TAMBAH & KEUNGGULAN:*");
    cleanHighlights.forEach((h) => lines.push(`• ${h}`));
    lines.push("");
  }

  if (draft.packages.length > 0) {
    lines.push("*PILIHAN PAKET & SKEMA PENAWARAN:*");
    draft.packages.forEach((p, idx) => {
      lines.push(
        `${idx + 1}. *${p.name || "Paket"}* — ${p.priceLabel || "-"}`,
        `   ${p.description || ""}`
      );
    });
    lines.push("");
  }

  if (draft.deliverables.trim()) {
    lines.push("*OUTPUT YANG DITERIMA:*", draft.deliverables.trim(), "");
  }

  if (draft.terms.trim()) {
    lines.push("*SYARAT & KETENTUAN:*", draft.terms.trim(), "");
  }

  if (draft.closingCta.trim()) {
    lines.push(draft.closingCta.trim(), "");
  }

  lines.push(`Instagram: ${tenant.instagramHandle} | TikTok: ${tenant.tiktokHandle}`);
  return lines.join("\n");
}

export function ProposalGeneratorView({
  tenant,
  operationsConfig,
}: {
  tenant: TenantProfile;
  operationsConfig?: TenantOperationsConfig;
}) {
  const templates = React.useMemo(
    () =>
      operationsConfig?.proposalTemplates && operationsConfig.proposalTemplates.length > 0
        ? operationsConfig.proposalTemplates
        : FALLBACK_TEMPLATES,
    [operationsConfig]
  );
  const placeholders = operationsConfig?.placeholders;

  const {
    items: savedProposals,
    updateItems: updateSavedProposals,
    syncError,
    setSyncError,
  } = useTenantCollection<ProposalItem>(
    tenant.slug,
    "portal_proposals",
    fetchProposalsFromSupabase
  );

  const { items: savedPackages } = useTenantCollection<PricingPackageItem>(
    tenant.slug,
    "portal_pricing_packages",
    fetchPricingPackagesFromSupabase
  );

  const { items: savedPartners } = useTenantCollection<B2BPartnerItem>(
    tenant.slug,
    "portal_b2b_partners",
    fetchB2BPartnersFromSupabase
  );

  const [draft, setDraft] = React.useState<ProposalEditorState>(() =>
    buildStateFromTemplate(templates[0])
  );
  const [mobilePane, setMobilePane] = React.useState<"editor" | "preview">("editor");
  const [formError, setFormError] = React.useState<string | null>(null);
  const [saveMessage, setSaveMessage] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    setDraft(buildStateFromTemplate(templates[0]));
    setMobilePane("editor");
    setFormError(null);
    setSaveMessage(null);
  }, [tenant.slug, templates]);

  // Aktifkan ukuran cetak A5 Landscape khusus saat halaman Proposal terbuka
  React.useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.classList.add("proposal-print-a5-landscape");

    const styleId = "proposal-a5-landscape-page-rule";
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = styleId;
      styleEl.textContent = `
        @media print {
          @page {
            size: A5 landscape;
            margin: 0;
          }
        }
      `;
      document.head.appendChild(styleEl);
    }

    return () => {
      document.body.classList.remove("proposal-print-a5-landscape");
      const existing = document.getElementById(styleId);
      if (existing) existing.remove();
    };
  }, []);

  const activeTemplateMeta = React.useMemo(
    () => templates.find((t) => t.key === draft.templateKey) ?? templates[0],
    [templates, draft.templateKey]
  );

  const handleApplyTemplate = (templateKey: string) => {
    const found = templates.find((t) => t.key === templateKey);
    if (!found) return;
    setFormError(null);
    setSaveMessage(null);
    setDraft((prev) => ({
      ...buildStateFromTemplate(found),
      editingId: prev.editingId,
      recipientName: prev.recipientName,
      recipientRole: prev.recipientRole,
    }));
  };

  const handleResetToNew = () => {
    setFormError(null);
    setSaveMessage(null);
    setDraft(buildStateFromTemplate(activeTemplateMeta));
  };

  const handleLoadSavedProposal = (item: ProposalItem) => {
    setFormError(null);
    setSaveMessage(null);
    setDraft({
      editingId: item.id,
      title: item.title,
      templateKey: item.templateKey,
      recipientName: item.recipientName,
      recipientRole: item.recipientRole,
      proposalDate: item.proposalDate || getTodayIso(),
      validUntil: item.validUntil ?? "",
      openingLetter: item.openingLetter,
      highlights: item.highlights.length > 0 ? item.highlights : [""],
      packages: item.packages,
      deliverables: item.deliverables,
      terms: item.terms,
      closingCta: item.closingCta,
      status: item.status,
    });
  };

  const handleImportPartner = (partnerId: string) => {
    const partner = savedPartners.find((p) => p.id === partnerId);
    if (!partner) return;
    setDraft((prev) => ({
      ...prev,
      recipientName: partner.contactPerson || partner.partnerName,
      recipientRole: `${partner.partnerName} (${partner.category})`,
    }));
  };

  const handleImportPricingPackage = (pkgId: string) => {
    const pkg = savedPackages.find((p) => p.id === pkgId);
    if (!pkg) return;
    const importedRow: ProposalPackageRow = {
      id: `imp-${pkg.id}-${Date.now()}`,
      name: pkg.packageName,
      priceLabel: fmtIDR(pkg.recommendedPrice),
      description: [
        `${pkg.serviceType} · Durasi ${pkg.durationHours} Jam · ${pkg.crewCount} Kru`,
        pkg.notes,
      ]
        .filter(Boolean)
        .join(" — "),
    };
    setDraft((prev) => ({
      ...prev,
      packages: [...prev.packages, importedRow],
    }));
  };

  const handleAddHighlight = () => {
    setDraft((prev) => ({
      ...prev,
      highlights: [...prev.highlights, ""],
    }));
  };

  const handleUpdateHighlight = (index: number, value: string) => {
    setDraft((prev) => ({
      ...prev,
      highlights: prev.highlights.map((item, idx) => (idx === index ? value : item)),
    }));
  };

  const handleRemoveHighlight = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      highlights: prev.highlights.filter((_, idx) => idx !== index),
    }));
  };

  const handleAddPackageRow = () => {
    setDraft((prev) => ({
      ...prev,
      packages: [
        ...prev.packages,
        {
          id: `custom-${Date.now()}`,
          name: "",
          priceLabel: "",
          description: "",
        },
      ],
    }));
  };

  const handleUpdatePackageRow = (
    id: string,
    field: keyof Omit<ProposalPackageRow, "id">,
    value: string
  ) => {
    setDraft((prev) => ({
      ...prev,
      packages: prev.packages.map((row) =>
        row.id === id ? { ...row, [field]: value } : row
      ),
    }));
  };

  const handleRemovePackageRow = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      packages: prev.packages.filter((row) => row.id !== id),
    }));
  };

  const handleSaveDraft = async () => {
    const cleanTitle = draft.title.trim();
    if (!cleanTitle) {
      setFormError("Judul proposal wajib diisi sebelum menyimpan draf.");
      return;
    }
    if (draft.validUntil && draft.validUntil < draft.proposalDate) {
      setFormError("Tanggal berlaku hingga tidak boleh lebih awal dari tanggal proposal.");
      return;
    }

    setFormError(null);
    setSyncError(null);
    setSaveMessage(null);
    setSaving(true);

    const payload: Omit<ProposalItem, "id" | "createdAt" | "updatedAt"> & { id?: string } = {
      id: draft.editingId ?? undefined,
      tenantSlug: tenant.slug,
      title: cleanTitle,
      templateKey: draft.templateKey,
      recipientName: draft.recipientName.trim(),
      recipientRole: draft.recipientRole.trim(),
      proposalDate: draft.proposalDate || getTodayIso(),
      validUntil: draft.validUntil || null,
      openingLetter: draft.openingLetter.trim(),
      highlights: draft.highlights.map((h) => h.trim()).filter(Boolean),
      packages: draft.packages
        .map((p) => ({
          id: p.id,
          name: p.name.trim(),
          priceLabel: p.priceLabel.trim(),
          description: p.description.trim(),
        }))
        .filter((p) => p.name || p.priceLabel || p.description),
      deliverables: draft.deliverables.trim(),
      terms: draft.terms.trim(),
      closingCta: draft.closingCta.trim(),
      status: draft.status,
    };

    try {
      const targetId = draft.editingId ?? `local-${Date.now()}`;
      const localItem: ProposalItem = {
        ...payload,
        id: targetId,
        updatedAt: new Date().toISOString(),
      };

      if (draft.editingId) {
        updateSavedProposals((prev) =>
          prev.map((p) => (p.id === draft.editingId ? localItem : p))
        );
      } else {
        updateSavedProposals((prev) => [localItem, ...prev]);
        setDraft((prev) => ({ ...prev, editingId: targetId }));
      }

      const saved = await upsertProposalToSupabase(payload);
      if (saved) {
        updateSavedProposals((prev) =>
          prev.map((p) => (p.id === targetId ? saved : p))
        );
        setDraft((prev) => ({ ...prev, editingId: saved.id }));
        setSaveMessage("Draf proposal berhasil disimpan ke database.");
      } else {
        setSyncError("Draf disimpan lokal, namun gagal sinkron ke database.");
      }
    } catch {
      setSyncError("Terjadi kesalahan saat menyimpan draf proposal.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSavedProposal = async (id: string) => {
    setSyncError(null);
    updateSavedProposals((prev) => prev.filter((p) => p.id !== id));
    if (draft.editingId === id) {
      setDraft((prev) => ({ ...prev, editingId: null }));
    }
    const ok = await deleteProposalFromSupabase(tenant.slug, id);
    if (!ok) {
      setSyncError("Draf dihapus lokal. Penghapusan di database tidak terkonfirmasi.");
    }
  };

  const handleCopyPlainText = async () => {
    try {
      await navigator.clipboard.writeText(buildPlainTextProposal(draft, tenant));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setFormError("Gagal menyalin teks ke clipboard browser.");
    }
  };

  const cleanHighlightsPreview = React.useMemo(
    () => draft.highlights.map((h) => h.trim()).filter(Boolean),
    [draft.highlights]
  );

  const cleanDeliverablesLines = React.useMemo(
    () => parseBulletLines(draft.deliverables),
    [draft.deliverables]
  );

  const cleanTermsLines = React.useMemo(
    () => parseBulletLines(draft.terms),
    [draft.terms]
  );

  const proposalSheets = React.useMemo(() => {
    type SheetDef =
      | {
          key: string;
          label: string;
          kind: "cover";
          highlights: string[];
        }
      | {
          key: string;
          label: string;
          kind: "extra-highlights";
          highlights: string[];
          startIndex: number;
        }
      | {
          key: string;
          label: string;
          kind: "packages";
          packages: ProposalPackageRow[];
          startIndex: number;
          chunkIndex: number;
          chunkTotal: number;
        }
      | {
          key: string;
          label: string;
          kind: "details-closing";
        };

    const sheets: SheetDef[] = [];

    // Halaman 1: Sampul, Penerima, Surat Pembuka & maks 4 Keunggulan Utama
    const primaryHighlights = cleanHighlightsPreview.slice(0, 4);
    sheets.push({
      key: "sheet-cover",
      label: "Sampul, Pembuka & Keunggulan",
      kind: "cover",
      highlights: primaryHighlights,
    });

    // Halaman lanjutan keunggulan (hanya jika > 4 item)
    const remainingHighlights = cleanHighlightsPreview.slice(4);
    if (remainingHighlights.length > 0) {
      const extraChunks = chunkArray(remainingHighlights, 6);
      extraChunks.forEach((chunk, idx) => {
        sheets.push({
          key: `sheet-highlights-${idx}`,
          label: `Keunggulan Tambahan${extraChunks.length > 1 ? ` (${idx + 1}/${extraChunks.length})` : ""}`,
          kind: "extra-highlights",
          highlights: chunk,
          startIndex: 4 + idx * 6,
        });
      });
    }

    // Halaman Paket Harga (otomatis pecah per 4 paket agar tidak pernah terpotong)
    const validPackages = draft.packages.filter(
      (p) => p.name.trim() || p.priceLabel.trim() || p.description.trim()
    );
    if (validPackages.length > 0) {
      const pkgChunks = chunkArray(validPackages, 4);
      pkgChunks.forEach((chunk, idx) => {
        sheets.push({
          key: `sheet-packages-${idx}`,
          label: `Pilihan Paket & Harga${pkgChunks.length > 1 ? ` (${idx + 1}/${pkgChunks.length})` : ""}`,
          kind: "packages",
          packages: chunk,
          startIndex: idx * 4,
          chunkIndex: idx,
          chunkTotal: pkgChunks.length,
        });
      });
    }

    // Halaman Output, Syarat & Ketentuan + CTA Penutup
    if (
      cleanDeliverablesLines.length > 0 ||
      cleanTermsLines.length > 0 ||
      draft.closingCta.trim().length > 0
    ) {
      sheets.push({
        key: "sheet-details-closing",
        label: "Output, Ketentuan & Penutup",
        kind: "details-closing",
      });
    }

    return sheets;
  }, [
    cleanHighlightsPreview,
    draft.packages,
    cleanDeliverablesLines,
    cleanTermsLines,
    draft.closingCta,
  ]);

  return (
    <div className="space-y-5 print:space-y-0">
      {/* HEADER & ACTION TOOLBAR (TIDAK IKUT TERCETAK) */}
      <div className="space-y-4 no-print">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              Generate Proposal
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleResetToNew}
              className="gap-1.5 text-xs sm:text-sm"
            >
              <FilePlus2 className="h-4 w-4" />
              Proposal Baru
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => void handleCopyPlainText()}
              className="gap-1.5 text-xs sm:text-sm"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              {copied ? "Tersalin!" : "Salin Teks WA"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => void handleSaveDraft()}
              disabled={saving}
              className="gap-1.5 text-xs sm:text-sm"
            >
              <Save className="h-4 w-4" />
              {saving ? "Menyimpan..." : draft.editingId ? "Update Draf" : "Simpan Draf"}
            </Button>
            <Button
              type="button"
              onClick={() => window.print()}
              className="gap-1.5 text-xs sm:text-sm"
            >
              <Printer className="h-4 w-4" />
              Export PDF (A5 Landscape)
            </Button>
          </div>
        </div>

        {syncError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{syncError}</AlertDescription>
          </Alert>
        )}

        {formError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        )}

        {saveMessage && (
          <Alert className="border-emerald-200 bg-emerald-50 text-emerald-900">
            <Check className="h-4 w-4 text-emerald-700" />
            <AlertDescription>{saveMessage}</AlertDescription>
          </Alert>
        )}

        {/* MOBILE & PORTRAIT TABLET VIEW SWITCHER */}
        <div className="lg:hidden">
          <Tabs
            value={mobilePane}
            onValueChange={(v) => setMobilePane(v as "editor" | "preview")}
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="editor" className="gap-1.5">
                <FileText className="h-4 w-4" />
                Editor (Kiri)
              </TabsTrigger>
              <TabsTrigger value="preview" className="gap-1.5">
                <Sparkles className="h-4 w-4" />
                Live Preview (Kanan)
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* SPLIT WORKSPACE: KIRI = EDITOR, KANAN = LIVE PREVIEW */}
      <div className="proposal-print-root grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* SISI KIRI: PANEL EDITOR */}
        <div
          className={cn(
            "min-w-0 space-y-4 lg:col-span-5 no-print",
            mobilePane === "preview" ? "hidden lg:block" : "block"
          )}
        >
          {/* Card 1: Template & Impor Cepat */}
          <Card className="overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <CardTitle className="text-base">Template &amp; Impor Cepat</CardTitle>
                  <CardDescription className="mt-1">
                    Pilih kerangka awal atau muat data dari Mitra B2B &amp; Kalkulator HPP.
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleApplyTemplate(draft.templateKey)}
                  className="h-8 shrink-0 gap-1.5 text-xs"
                  title="Muat ulang teks bawaan template"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Template
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3.5">
              <div className="space-y-1.5">
                <Label>Jenis Template Proposal</Label>
                <Select value={draft.templateKey} onValueChange={handleApplyTemplate}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {templates.map((tpl) => (
                      <SelectItem key={tpl.key} value={tpl.key}>
                        {tpl.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {savedPartners.length > 0 && (
                <div className="space-y-1.5">
                  <Label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Building2 className="h-3.5 w-3.5 shrink-0" />
                    <span>Isi Penerima dari Mitra B2B</span>
                  </Label>
                  <Select value="" onValueChange={handleImportPartner}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih mitra tersimpan..." />
                    </SelectTrigger>
                    <SelectContent>
                      {savedPartners.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.partnerName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {savedPackages.length > 0 && (
                <div className="space-y-1.5">
                  <Label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Calculator className="h-3.5 w-3.5 shrink-0" />
                    <span>Tambah dari Paket Harga</span>
                  </Label>
                  <Select value="" onValueChange={handleImportPricingPackage}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih paket kalkulator..." />
                    </SelectTrigger>
                    <SelectContent>
                      {savedPackages.map((pkg) => (
                        <SelectItem key={pkg.id} value={pkg.id}>
                          {pkg.packageName} ({fmtIDR(pkg.recommendedPrice)})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Card 2: Identitas & Penerima */}
          <Card className="overflow-hidden">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">1. Identitas &amp; Tujuan Proposal</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="prop-title">Judul Dokumen Proposal *</Label>
                <Input
                  id="prop-title"
                  placeholder={placeholders?.proposalTitle ?? "Contoh: Proposal Penawaran Layanan"}
                  value={draft.title}
                  onChange={(e) => {
                    setDraft((prev) => ({ ...prev, title: e.target.value }));
                    if (formError) setFormError(null);
                  }}
                />
              </div>

              <div className="grid grid-cols-1 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="prop-recipient">
                    {activeTemplateMeta.recipientLabel || "Kepada Yth."}
                  </Label>
                  <Input
                    id="prop-recipient"
                    placeholder={placeholders?.proposalRecipient ?? "Nama penerima / PIC"}
                    value={draft.recipientName}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, recipientName: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Status Dokumen</Label>
                  <Select
                    value={draft.status}
                    onValueChange={(v) =>
                      setDraft((prev) => ({ ...prev, status: v as ProposalItem["status"] }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PROPOSAL_STATUS_OPTIONS.map((st) => (
                        <SelectItem key={st} value={st}>
                          {st}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prop-role">Instansi / Acara / Konteks</Label>
                <Input
                  id="prop-role"
                  placeholder={
                    placeholders?.proposalRecipientRole ??
                    activeTemplateMeta.recipientRolePlaceholder
                  }
                  value={draft.recipientRole}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, recipientRole: e.target.value }))
                  }
                />
              </div>

              <div className="grid grid-cols-1 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="prop-date">Tanggal Proposal</Label>
                  <DatePicker
                    id="prop-date"
                    value={draft.proposalDate}
                    onChange={(nextDate) =>
                      setDraft((prev) => ({ ...prev, proposalDate: nextDate }))
                    }
                    placeholder="Pilih tanggal proposal..."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="prop-valid">Berlaku Hingga (Opsional)</Label>
                  <DatePicker
                    id="prop-valid"
                    min={draft.proposalDate || undefined}
                    value={draft.validUntil}
                    clearable
                    onChange={(nextDate) =>
                      setDraft((prev) => ({ ...prev, validUntil: nextDate }))
                    }
                    placeholder="Pilih batas berlaku..."
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card 3: Pembuka & Nilai Tambah */}
          <Card className="overflow-hidden">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">2. Pengantar &amp; Keunggulan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="prop-opening">Paragraf Pembuka</Label>
                <textarea
                  id="prop-opening"
                  rows={4}
                  value={draft.openingLetter}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, openingLetter: e.target.value }))
                  }
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Label>Poin Keunggulan / Nilai Pembeda</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleAddHighlight}
                    className="h-7 gap-1 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah Poin
                  </Button>
                </div>
                <div className="space-y-2">
                  {draft.highlights.map((hl, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                      <Input
                        value={hl}
                        placeholder={`Poin keunggulan #${idx + 1}`}
                        onChange={(e) => handleUpdateHighlight(idx, e.target.value)}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 shrink-0 text-muted-foreground hover:text-red-600"
                        onClick={() => handleRemoveHighlight(idx)}
                        aria-label={`Hapus poin ${idx + 1}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card 4: Rincian Paket / Skema Penawaran */}
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-2 pb-3">
              <div className="min-w-0">
                <CardTitle className="text-base">3. Pilihan Paket &amp; Investasi</CardTitle>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleAddPackageRow}
                className="h-8 gap-1 text-xs shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Paket
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {draft.packages.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border py-6 text-center text-xs text-muted-foreground">
                  Belum ada baris paket. Klik <strong>Tambah Paket</strong> atau impor dari Kalkulator HPP.
                </div>
              ) : (
                draft.packages.map((pkg, idx) => (
                  <div
                    key={pkg.id}
                    className="rounded-lg border border-border bg-muted/20 p-3 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-muted-foreground">
                        Paket #{idx + 1}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-red-600"
                        onClick={() => handleRemovePackageRow(pkg.id)}
                        aria-label={`Hapus paket ${idx + 1}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      <Input
                        placeholder="Nama paket / skema"
                        value={pkg.name}
                        onChange={(e) =>
                          handleUpdatePackageRow(pkg.id, "name", e.target.value)
                        }
                      />
                      <Input
                        placeholder="Harga / label penawaran"
                        value={pkg.priceLabel}
                        onChange={(e) =>
                          handleUpdatePackageRow(pkg.id, "priceLabel", e.target.value)
                        }
                      />
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Rincian fasilitas, durasi, jumlah kreator..."
                      value={pkg.description}
                      onChange={(e) =>
                        handleUpdatePackageRow(pkg.id, "description", e.target.value)
                      }
                      className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-xs ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Card 5: Output, Syarat & Penutup */}
          <Card className="overflow-hidden">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">4. Output, Syarat &amp; Penutup</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="prop-deliverables">Hasil yang Didapatkan (Deliverables)</Label>
                <textarea
                  id="prop-deliverables"
                  rows={3}
                  value={draft.deliverables}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, deliverables: e.target.value }))
                  }
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prop-terms">Syarat &amp; Ketentuan Kerja Sama</Label>
                <textarea
                  id="prop-terms"
                  rows={3}
                  value={draft.terms}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, terms: e.target.value }))
                  }
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prop-closing">Ajakan Penutup &amp; Kontak</Label>
                <textarea
                  id="prop-closing"
                  rows={2}
                  value={draft.closingCta}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, closingCta: e.target.value }))
                  }
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </CardContent>
          </Card>

          {/* Card 6: Riwayat Draf Tersimpan */}
          <Card className="overflow-hidden">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between text-base">
                <span className="flex items-center gap-2">
                  <FolderOpen className="h-4 w-4 text-primary" />
                  Riwayat Proposal Tersimpan
                </span>
                <Badge variant="secondary">{savedProposals.length}</Badge>
              </CardTitle>
              <CardDescription>
                Klik salah satu draf untuk memuat ulang ke editor dan preview.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {savedProposals.length === 0 ? (
                <p className="py-4 text-center text-xs text-muted-foreground">
                  Belum ada proposal tersimpan di database.
                </p>
              ) : (
                savedProposals.map((item) => {
                  const isCurrent = draft.editingId === item.id;
                  return (
                    <div
                      key={item.id}
                      className={cn(
                        "flex items-start justify-between gap-2 rounded-lg border p-3 transition-colors",
                        isCurrent
                          ? "border-primary bg-primary/5"
                          : "border-border bg-card hover:bg-muted/30"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => handleLoadSavedProposal(item)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="truncate text-sm font-semibold text-foreground">
                            {item.title}
                          </span>
                          <Badge
                            variant="outline"
                            className={cn("text-[10px]", PROPOSAL_STATUS_CLASS[item.status])}
                          >
                            {item.status}
                          </Badge>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {item.recipientName || "Tanpa nama penerima"} ·{" "}
                          {formatDateIndo(item.proposalDate)}
                        </p>
                      </button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 shrink-0 text-muted-foreground hover:text-red-600"
                        onClick={() => void handleDeleteSavedProposal(item.id)}
                        aria-label={`Hapus draf ${item.title}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>

        {/* SISI KANAN: LIVE DOCUMENT PREVIEW (A5 LANDSCAPE MULTI-HALAMAN SIAP EXPORT PDF) */}
        <div
          className={cn(
            "min-w-0 lg:col-span-7 lg:sticky lg:top-20 print:static print:block print:w-full",
            mobilePane === "editor" ? "hidden lg:block" : "block"
          )}
        >
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground no-print">
            <div className="flex items-center gap-2">
              <span className="font-semibold uppercase tracking-wider">
                Live Preview Proposal
              </span>
              <Badge
                variant="outline"
                className="border-primary/30 bg-primary/5 text-primary text-[10px] font-bold"
              >
                A5 Landscape · {proposalSheets.length} Halaman
              </Badge>
            </div>
            <span>Proporsi 210 × 148 mm siap Export PDF</span>
          </div>

          <div className="proposal-sheet-stack space-y-5">
            {proposalSheets.map((sheet, sheetIdx) => {
              const pageNumber = sheetIdx + 1;
              const totalPages = proposalSheets.length;

              const renderContinuationHeader = (sectionTitle: string) => (
                <header className="flex items-center justify-between gap-3 border-b border-border/80 bg-muted/25 px-5 py-2.5 print:px-[9mm] print:py-[3.5mm]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {tenant.logoUrl ? (
                      <div
                        className={cn(
                          "h-7 w-7 shrink-0 rounded-lg overflow-hidden flex items-center justify-center shadow-2xs",
                          !tenant.logoIsSolid && "border border-border bg-background p-1"
                        )}
                      >
                        <img
                          src={tenant.logoUrl}
                          alt={tenant.name}
                          className={cn(
                            "h-full w-full [print-color-adjust:exact]",
                            tenant.logoIsSolid ? "object-cover" : "object-contain"
                          )}
                        />
                      </div>
                    ) : (
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground text-[10px] font-extrabold">
                        {tenant.initials}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-primary leading-tight">
                        {sectionTitle}
                      </p>
                      <p className="text-xs font-extrabold text-foreground truncate leading-tight">
                        {draft.title || "Judul Proposal"}
                      </p>
                    </div>
                  </div>
                  <div className="text-right text-[10px] text-muted-foreground shrink-0 leading-tight">
                    <p className="font-semibold text-foreground">{tenant.name}</p>
                    <p>{formatDateIndo(draft.proposalDate)}</p>
                  </div>
                </header>
              );

              const renderSheetFooter = () => (
                <footer className="mt-auto flex items-center justify-between gap-2 border-t border-border/70 bg-muted/20 px-5 py-2 text-[10px] text-muted-foreground print:px-[9mm] print:py-[2.5mm]">
                  <div className="flex items-center gap-1.5 min-w-0 truncate">
                    <span className="font-bold text-foreground">{tenant.name}</span>
                    <span>·</span>
                    <span className="truncate">
                      IG {tenant.instagramHandle} · TikTok {tenant.tiktokHandle}
                    </span>
                  </div>
                  <span className="shrink-0 font-bold text-foreground tabular-nums">
                    Hal {pageNumber} / {totalPages}
                  </span>
                </footer>
              );

              return (
                <div key={sheet.key} className="proposal-sheet-wrapper space-y-1.5">
                  <div className="flex items-center justify-between px-1 text-[11px] text-muted-foreground no-print">
                    <span className="font-semibold">
                      Halaman {pageNumber} — {sheet.label}
                    </span>
                    <span className="text-[10px]">210 × 148 mm</span>
                  </div>

                  <article className="proposal-a5-sheet flex flex-col overflow-hidden rounded-xl border border-border bg-card text-foreground shadow-sm break-words sm:aspect-[210/148]">
                    {/* Top Brand Accent Bar */}
                    <div className="h-1.5 w-full shrink-0 bg-primary [print-color-adjust:exact]" />

                    {sheet.kind === "cover" && (
                      <>
                        {/* Compact Letterhead */}
                        <header className="flex items-center justify-between gap-3 border-b border-border/80 bg-muted/25 px-5 py-3 print:px-[9mm] print:py-[4mm]">
                          {tenant.logoFullUrl ? (
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={tenant.logoFullUrl}
                                alt={tenant.name}
                                className="h-10 sm:h-11 print:h-[11.5mm] w-auto rounded-lg shadow-2xs object-contain shrink-0 [print-color-adjust:exact]"
                              />
                              <div className="min-w-0">
                                <Badge variant="brand" className="text-[9px] px-1.5 py-0">
                                  {tenant.badge}
                                </Badge>
                                <p className="mt-0.5 text-[10px] text-muted-foreground leading-snug line-clamp-2 max-w-[260px]">
                                  {tenant.description}
                                </p>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2.5 min-w-0">
                              {tenant.logoUrl ? (
                                <div
                                  className={cn(
                                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg overflow-hidden",
                                    !tenant.logoIsSolid && "border border-border bg-background p-1"
                                  )}
                                >
                                  <img
                                    src={tenant.logoUrl}
                                    alt={tenant.name}
                                    className={cn(
                                      "h-full w-full",
                                      tenant.logoIsSolid ? "object-cover" : "object-contain"
                                    )}
                                  />
                                </div>
                              ) : (
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground font-extrabold text-sm">
                                  {tenant.initials}
                                </div>
                              )}
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-sm font-extrabold text-foreground truncate">
                                    {tenant.name}
                                  </span>
                                  <Badge variant="brand" className="text-[9px] px-1.5 py-0">
                                    {tenant.badge}
                                  </Badge>
                                </div>
                                <p className="text-[10px] text-muted-foreground line-clamp-1">
                                  {tenant.description}
                                </p>
                              </div>
                            </div>
                          )}

                          <div className="text-right text-[10px] text-muted-foreground space-y-0.5 shrink-0 leading-tight">
                            <p className="font-bold text-foreground">
                              {formatDateIndo(draft.proposalDate)}
                            </p>
                            {draft.validUntil && (
                              <p>Berlaku s/d {formatDateIndo(draft.validUntil)}</p>
                            )}
                            <p className="pt-0.5 font-medium text-foreground/80">
                              {tenant.instagramHandle}
                            </p>
                          </div>
                        </header>

                        {/* Body Slide 1: Title + Recipient (2 cols) -> Opening -> Highlights 2x2 */}
                        <div className="flex flex-1 flex-col justify-between gap-3 px-5 py-3.5 print:px-[9mm] print:py-[4.5mm]">
                          <div className="grid grid-cols-1 sm:grid-cols-12 print:grid-cols-12 gap-3 items-start border-b border-border/60 pb-2.5">
                            <div
                              className={cn(
                                "space-y-1",
                                draft.recipientName || draft.recipientRole
                                  ? "sm:col-span-7 print:col-span-7"
                                  : "sm:col-span-12 print:col-span-12"
                              )}
                            >
                              <Badge
                                variant="outline"
                                className="border-primary/35 text-primary text-[9px] font-bold px-2 py-0"
                              >
                                {activeTemplateMeta.badge}
                              </Badge>
                              <h1 className="text-base sm:text-lg print:text-[14pt] font-extrabold tracking-tight text-foreground leading-snug">
                                {draft.title || "Judul Proposal"}
                              </h1>
                            </div>

                            {(draft.recipientName || draft.recipientRole) && (
                              <div className="sm:col-span-5 print:col-span-5 rounded-lg border border-border bg-muted/30 px-3 py-2 text-[11px] leading-snug">
                                <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                                  {activeTemplateMeta.recipientLabel || "Ditujukan Kepada"}
                                </p>
                                <p className="mt-0.5 font-extrabold text-foreground truncate">
                                  {draft.recipientName || "-"}
                                </p>
                                {draft.recipientRole && (
                                  <p className="text-[10px] text-muted-foreground line-clamp-2">
                                    {draft.recipientRole}
                                  </p>
                                )}
                              </div>
                            )}
                          </div>

                          {draft.openingLetter.trim() && (
                            <p className="whitespace-pre-line text-[11px] sm:text-xs print:text-[8.8pt] leading-relaxed text-foreground/90">
                              {draft.openingLetter}
                            </p>
                          )}

                          {sheet.highlights.length > 0 && (
                            <section className="space-y-1.5">
                              <h3 className="text-[10px] font-extrabold uppercase tracking-wider text-primary">
                                Keunggulan Utama {tenant.name}
                              </h3>
                              <ul className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2">
                                {sheet.highlights.map((hl, idx) => {
                                  const parsed = splitHighlight(hl);
                                  return (
                                    <li
                                      key={idx}
                                      className="flex items-start gap-2 rounded-lg border border-border/75 bg-background/80 px-2.5 py-2 text-[10.5px] print:text-[8.2pt] leading-snug"
                                    >
                                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary [print-color-adjust:exact]" />
                                      <span className="text-foreground/90">
                                        {parsed.lead && (
                                          <strong className="font-bold text-foreground">
                                            {parsed.lead}:{" "}
                                          </strong>
                                        )}
                                        {parsed.rest}
                                      </span>
                                    </li>
                                  );
                                })}
                              </ul>
                            </section>
                          )}
                        </div>

                        {renderSheetFooter()}
                      </>
                    )}

                    {sheet.kind === "extra-highlights" && (
                      <>
                        {renderContinuationHeader("Keunggulan & Nilai Tambah")}
                        <div className="flex-1 px-5 py-4 print:px-[9mm] print:py-[5mm]">
                          <ul className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-2.5">
                            {sheet.highlights.map((hl, idx) => {
                              const parsed = splitHighlight(hl);
                              return (
                                <li
                                  key={idx}
                                  className="flex items-start gap-2 rounded-lg border border-border/80 bg-background/85 px-3 py-2.5 text-[11px] print:text-[8.6pt] leading-snug"
                                >
                                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[9px] font-extrabold text-primary">
                                    {sheet.startIndex + idx + 1}
                                  </span>
                                  <span className="text-foreground/90">
                                    {parsed.lead && (
                                      <strong className="font-bold text-foreground">
                                        {parsed.lead}:{" "}
                                      </strong>
                                    )}
                                    {parsed.rest}
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                        {renderSheetFooter()}
                      </>
                    )}

                    {sheet.kind === "packages" && (
                      <>
                        {renderContinuationHeader(
                          `Pilihan Paket & Skema Penawaran${
                            sheet.chunkTotal > 1
                              ? ` (${sheet.chunkIndex + 1}/${sheet.chunkTotal})`
                              : ""
                          }`
                        )}

                        <div className="flex flex-1 flex-col justify-center px-5 py-3.5 print:px-[9mm] print:py-[5mm]">
                          <div
                            className={cn(
                              "grid gap-3",
                              sheet.packages.length === 1
                                ? "grid-cols-1"
                                : "grid-cols-1 sm:grid-cols-2 print:grid-cols-2"
                            )}
                          >
                            {sheet.packages.map((pkg, idx) => {
                              const descLines = parseBulletLines(pkg.description || "");
                              return (
                                <div
                                  key={pkg.id}
                                  className="flex flex-col rounded-xl border border-border bg-background/85 p-3.5 print:p-[4mm] space-y-2 shadow-2xs"
                                >
                                  <div className="flex items-start justify-between gap-2 border-b border-border/60 pb-2">
                                    <div className="min-w-0">
                                      <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                                        Opsi {sheet.startIndex + idx + 1}
                                      </span>
                                      <h4 className="font-extrabold text-foreground text-xs sm:text-sm print:text-[10pt] leading-snug">
                                        {pkg.name || "Nama Paket"}
                                      </h4>
                                    </div>
                                    <span className="shrink-0 rounded-md bg-primary/10 px-2 py-1 text-[11px] print:text-[9pt] font-extrabold text-primary [print-color-adjust:exact]">
                                      {pkg.priceLabel || "-"}
                                    </span>
                                  </div>

                                  {descLines.length > 0 && (
                                    <ul className="space-y-1">
                                      {descLines.map((line, lineIdx) => (
                                        <li
                                          key={lineIdx}
                                          className="flex items-start gap-1.5 text-[10.5px] print:text-[8.4pt] leading-snug text-foreground/85"
                                        >
                                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/80 [print-color-adjust:exact]" />
                                          <span>{line}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {renderSheetFooter()}
                      </>
                    )}

                    {sheet.kind === "details-closing" && (
                      <>
                        {renderContinuationHeader("Output, Ketentuan & Langkah Selanjutnya")}

                        <div className="flex flex-1 flex-col justify-between gap-3 px-5 py-3.5 print:px-[9mm] print:py-[4.5mm]">
                          {(cleanDeliverablesLines.length > 0 || cleanTermsLines.length > 0) && (
                            <div
                              className={cn(
                                "grid gap-3",
                                cleanDeliverablesLines.length > 0 && cleanTermsLines.length > 0
                                  ? "grid-cols-1 sm:grid-cols-2 print:grid-cols-2"
                                  : "grid-cols-1"
                              )}
                            >
                              {cleanDeliverablesLines.length > 0 && (
                                <div className="rounded-xl border border-border bg-background/85 p-3.5 print:p-[4mm] space-y-2">
                                  <h3 className="text-[10px] font-extrabold uppercase tracking-wider text-primary border-b border-border/60 pb-1.5">
                                    Output yang Diterima
                                  </h3>
                                  <ul className="space-y-1.5">
                                    {cleanDeliverablesLines.map((line, i) => (
                                      <li
                                        key={i}
                                        className="flex items-start gap-2 text-[10.5px] print:text-[8.4pt] leading-snug text-foreground/90"
                                      >
                                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary [print-color-adjust:exact]" />
                                        <span>{line}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {cleanTermsLines.length > 0 && (
                                <div className="rounded-xl border border-border bg-background/85 p-3.5 print:p-[4mm] space-y-2">
                                  <h3 className="text-[10px] font-extrabold uppercase tracking-wider text-primary border-b border-border/60 pb-1.5">
                                    Syarat &amp; Ketentuan
                                  </h3>
                                  <ul className="space-y-1.5">
                                    {cleanTermsLines.map((line, i) => (
                                      <li
                                        key={i}
                                        className="flex items-start gap-2 text-[10.5px] print:text-[8.4pt] leading-snug text-foreground/90"
                                      >
                                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary [print-color-adjust:exact]" />
                                        <span>{line}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          )}

                          {draft.closingCta.trim() && (
                            <section className="rounded-xl border border-primary/30 bg-primary/8 px-4 py-3 print:px-[4.5mm] print:py-[3.5mm] flex flex-col sm:flex-row print:flex-row sm:items-center print:items-center justify-between gap-3 [print-color-adjust:exact]">
                              <div className="flex items-center gap-3 min-w-0">
                                {tenant.logoUrl && (
                                  <img
                                    src={tenant.logoUrl}
                                    alt={tenant.name}
                                    className={cn(
                                      "h-9 w-9 shrink-0 rounded-lg shadow-2xs [print-color-adjust:exact]",
                                      tenant.logoIsSolid ? "object-cover" : "object-contain"
                                    )}
                                  />
                                )}
                                <div className="min-w-0 space-y-0.5">
                                  <p className="text-xs print:text-[9pt] font-semibold leading-snug text-foreground">
                                    {draft.closingCta}
                                  </p>
                                  <p className="text-[10px] text-muted-foreground">
                                    Salam hangat,{" "}
                                    <strong className="text-foreground">Tim {tenant.name}</strong>
                                  </p>
                                </div>
                              </div>

                              <div className="shrink-0 text-left sm:text-right print:text-right text-[10px] leading-snug text-foreground/85 border-t sm:border-t-0 sm:border-l print:border-t-0 print:border-l border-primary/20 pt-2 sm:pt-0 sm:pl-3 print:pt-0 print:pl-3">
                                <p className="font-bold text-primary">Kontak &amp; Portofolio</p>
                                <p>IG: {tenant.instagramHandle}</p>
                                <p>TikTok: {tenant.tiktokHandle}</p>
                              </div>
                            </section>
                          )}
                        </div>

                        {renderSheetFooter()}
                      </>
                    )}
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
