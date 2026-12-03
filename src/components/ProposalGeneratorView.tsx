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

  return (
    <div className="space-y-5">
      {/* HEADER & ACTION TOOLBAR (TIDAK IKUT TERCETAK) */}
      <div className="space-y-4 no-print">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              Generate Proposal
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Sunting konten proposal di sisi kiri dan pantau hasil tampilan dokumen secara langsung di sisi kanan sebelum mencetak PDF.
            </p>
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
              Cetak / Simpan PDF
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
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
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

        {/* SISI KANAN: LIVE DOCUMENT PREVIEW (SIAP CETAK PDF) */}
        <div
          className={cn(
            "min-w-0 lg:col-span-7 lg:sticky lg:top-20 print:static print:block",
            mobilePane === "editor" ? "hidden lg:block" : "block"
          )}
        >
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground no-print">
            <span className="font-semibold uppercase tracking-wider">
              Live Preview Dokumen Proposal
            </span>
            <span>Pembaruan otomatis saat Anda mengetik</span>
          </div>

          <article className="overflow-hidden rounded-lg border border-border bg-card text-foreground shadow-sm break-words print:border-0 print:shadow-none">
            {/* Document Top Accent Bar */}
            <div className="h-2.5 w-full bg-primary" />

            {/* Document Letterhead */}
            <header className="border-b border-border bg-muted/20 px-5 py-6 sm:px-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 items-start gap-3.5">
                  {tenant.logoUrl ? (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border bg-background p-1.5">
                      <img
                        src={tenant.logoUrl}
                        alt={tenant.name}
                        className="h-9 w-auto object-contain"
                      />
                    </div>
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground font-extrabold text-base shadow-xs">
                      {tenant.initials}
                    </div>
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-lg font-extrabold tracking-tight text-foreground">
                        {tenant.name}
                      </span>
                      <Badge variant="brand" className="text-[10px]">
                        {tenant.badge}
                      </Badge>
                    </div>
                    <p className="mt-1 max-w-md text-xs text-muted-foreground leading-relaxed">
                      {tenant.description}
                    </p>
                  </div>
                </div>

                <div className="text-left sm:text-right text-xs text-muted-foreground space-y-0.5 shrink-0">
                  <p className="font-semibold text-foreground">
                    {formatDateIndo(draft.proposalDate)}
                  </p>
                  {draft.validUntil && (
                    <p>Berlaku s/d {formatDateIndo(draft.validUntil)}</p>
                  )}
                  <p className="pt-1">IG: {tenant.instagramHandle}</p>
                  <p>TikTok: {tenant.tiktokHandle}</p>
                </div>
              </div>
            </header>

            {/* Document Body */}
            <div className="space-y-6 px-5 py-6 sm:px-8 sm:py-7">
              {/* Title & Recipient Block */}
              <div className="space-y-3 border-b border-border/70 pb-5">
                <Badge
                  variant="outline"
                  className="border-primary/30 text-primary text-[11px] font-semibold"
                >
                  {activeTemplateMeta.badge}
                </Badge>
                <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl leading-snug">
                  {draft.title || "Judul Proposal"}
                </h1>

                {(draft.recipientName || draft.recipientRole) && (
                  <div className="rounded-lg border border-border bg-muted/25 px-4 py-3 text-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {activeTemplateMeta.recipientLabel || "Ditujukan Kepada"}
                    </p>
                    <p className="mt-0.5 font-bold text-foreground">
                      {draft.recipientName || "-"}
                    </p>
                    {draft.recipientRole && (
                      <p className="text-xs text-muted-foreground">{draft.recipientRole}</p>
                    )}
                  </div>
                )}
              </div>

              {/* Opening Letter */}
              {draft.openingLetter.trim() && (
                <section className="space-y-2">
                  <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                    {draft.openingLetter}
                  </p>
                </section>
              )}

              {/* Highlights */}
              {cleanHighlightsPreview.length > 0 && (
                <section className="space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-primary">
                    Mengapa Bekerja Sama dengan {tenant.name}?
                  </h3>
                  <ul className="grid grid-cols-1 gap-2">
                    {cleanHighlightsPreview.map((hl, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 rounded-lg border border-border/70 bg-background px-3.5 py-2.5 text-sm leading-relaxed"
                      >
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                        <span className="text-foreground/90">{hl}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Packages */}
              {draft.packages.length > 0 && (
                <section className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-primary">
                    Pilihan Paket &amp; Skema Penawaran
                  </h3>
                  <div className="space-y-2.5">
                    {draft.packages.map((pkg, idx) => (
                      <div
                        key={pkg.id}
                        className="rounded-lg border border-border bg-muted/15 p-4 space-y-1.5 break-inside-avoid"
                      >
                        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                          <h4 className="min-w-0 font-bold text-foreground text-base">
                            {idx + 1}. {pkg.name || "Nama Paket"}
                          </h4>
                          <span className="font-extrabold text-primary text-sm sm:text-base shrink-0">
                            {pkg.priceLabel || "-"}
                          </span>
                        </div>
                        {pkg.description && (
                          <p className="whitespace-pre-line text-xs sm:text-sm leading-relaxed text-muted-foreground">
                            {pkg.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Deliverables & Terms Grid */}
              {(draft.deliverables.trim() || draft.terms.trim()) && (
                <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {draft.deliverables.trim() && (
                    <div className="rounded-lg border border-border bg-background p-4 space-y-2 break-inside-avoid">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-primary">
                        Output yang Diterima
                      </h3>
                      <p className="whitespace-pre-line text-xs sm:text-sm leading-relaxed text-foreground/90">
                        {draft.deliverables}
                      </p>
                    </div>
                  )}
                  {draft.terms.trim() && (
                    <div className="rounded-lg border border-border bg-background p-4 space-y-2 break-inside-avoid">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-primary">
                        Syarat &amp; Ketentuan
                      </h3>
                      <p className="whitespace-pre-line text-xs sm:text-sm leading-relaxed text-foreground/90">
                        {draft.terms}
                      </p>
                    </div>
                  )}
                </section>
              )}

              {/* Closing CTA */}
              {draft.closingCta.trim() && (
                <section className="rounded-lg border border-primary/25 bg-primary/5 px-4 py-4 space-y-1.5 break-inside-avoid">
                  <p className="text-sm font-medium leading-relaxed text-foreground">
                    {draft.closingCta}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Salam hangat, <strong>Tim {tenant.name}</strong> ({tenant.instagramHandle})
                  </p>
                </section>
              )}
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
