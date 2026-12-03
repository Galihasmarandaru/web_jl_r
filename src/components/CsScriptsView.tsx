import * as React from "react";
import {
  AlertCircle,
  Check,
  Copy,
  MessageSquareText,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ResponsiveModal } from "@/components/ui/ResponsiveModal";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTenantCollection } from "@/hooks/useTenantCollection";
import {
  deleteCsReplyScriptFromSupabase,
  fetchCsReplyScriptsFromSupabase,
  upsertCsReplyScriptToSupabase,
} from "@/lib/supabase";
import { cn } from "@/lib/utils";
import type {
  CsReplyScriptItem,
  CsReplyScriptsConfig,
  TenantProfile,
} from "@/types/knowledge";

const CUSTOM_CATEGORY_VALUE = "__custom_category__";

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

export function CsScriptsView({
  tenant,
  csReplyConfig,
}: {
  tenant: TenantProfile;
  csReplyConfig?: CsReplyScriptsConfig;
}) {
  const defaultScripts = React.useMemo(
    () => csReplyConfig?.defaultScripts ?? [],
    [csReplyConfig]
  );

  const defaultCategories = React.useMemo(
    () => csReplyConfig?.categories ?? ["Info Dasar"],
    [csReplyConfig]
  );

  const {
    items: storedRecords,
    updateItems: updateStoredRecords,
    syncError,
    setSyncError,
  } = useTenantCollection<CsReplyScriptItem>(
    tenant.slug,
    "portal_cs_reply_scripts",
    fetchCsReplyScriptsFromSupabase
  );

  const [selectedCategory, setSelectedCategory] = React.useState<string>("Semua");
  const [search, setSearch] = React.useState("");
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = React.useState<string | null>(null);

  // Modal Tambah / Edit
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editingItem, setEditingItem] = React.useState<CsReplyScriptItem | null>(null);
  const [categorySelect, setCategorySelect] = React.useState<string>(
    defaultCategories[0] ?? "Info Dasar"
  );
  const [customCategory, setCustomCategory] = React.useState("");
  const [title, setTitle] = React.useState("");
  const [body, setBody] = React.useState("");
  const [formError, setFormError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  const copyTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    setSelectedCategory("Semua");
    setSearch("");
    setModalOpen(false);
    setEditingItem(null);
    setDeleteConfirmId(null);
    setFormError(null);
    setCategorySelect(defaultCategories[0] ?? "Info Dasar");
    setCustomCategory("");
  }, [tenant.slug, defaultCategories]);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  // Gabungkan template bawaan (dengan override dari DB/lokal) + script kustom
  const allScripts = React.useMemo<CsReplyScriptItem[]>(() => {
    const overrideByTemplateKey = new Map<string, CsReplyScriptItem>();
    const customItems: CsReplyScriptItem[] = [];

    for (const record of storedRecords) {
      if (record.templateKey) {
        overrideByTemplateKey.set(record.templateKey, record);
      } else if (!record.isDeleted) {
        customItems.push({
          ...record,
          isDefault: false,
          isEditedDefault: false,
        });
      }
    }

    const mergedDefaults: CsReplyScriptItem[] = [];
    for (const def of defaultScripts) {
      const override = overrideByTemplateKey.get(def.templateKey);
      if (override) {
        if (override.isDeleted) continue;
        mergedDefaults.push({
          ...override,
          isDefault: true,
          isEditedDefault: true,
        });
      } else {
        mergedDefaults.push({
          id: `default:${def.templateKey}`,
          tenantSlug: tenant.slug,
          templateKey: def.templateKey,
          category: def.category,
          title: def.title,
          body: def.body,
          sortOrder: def.sortOrder,
          isDefault: true,
          isEditedDefault: false,
          isDeleted: false,
        });
      }
    }

    return [...mergedDefaults, ...customItems].sort((a, b) => {
      if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
      return (a.createdAt ?? "").localeCompare(b.createdAt ?? "");
    });
  }, [defaultScripts, storedRecords, tenant.slug]);

  // Urutan kategori aktif (kategori bawaan + kategori baru jika user membuat)
  const categories = React.useMemo(() => {
    const result: string[] = [];
    const seen = new Set<string>();

    for (const cat of defaultCategories) {
      const clean = cat.trim();
      if (!clean || seen.has(clean)) continue;
      seen.add(clean);
      result.push(clean);
    }
    for (const script of allScripts) {
      const clean = script.category.trim();
      if (!clean || seen.has(clean)) continue;
      seen.add(clean);
      result.push(clean);
    }
    return result;
  }, [defaultCategories, allScripts]);

  const categoryCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    for (const script of allScripts) {
      counts[script.category] = (counts[script.category] ?? 0) + 1;
    }
    return counts;
  }, [allScripts]);

  const filteredScripts = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return allScripts.filter((item) => {
      if (selectedCategory !== "Semua" && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.body.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [allScripts, selectedCategory, search]);

  const groupedByCategory = React.useMemo(() => {
    return categories
      .map((cat) => ({
        category: cat,
        items: filteredScripts.filter((item) => item.category === cat),
      }))
      .filter((group) => group.items.length > 0);
  }, [categories, filteredScripts]);

  const isGroupedView = selectedCategory === "Semua" && search.trim() === "";

  const handleCopy = async (item: CsReplyScriptItem) => {
    const ok = await copyTextToClipboard(item.body);
    if (!ok) {
      setSyncError("Gagal menyalin teks ke clipboard browser.");
      return;
    }
    setCopiedId(item.id);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedId((current) => (current === item.id ? null : current));
    }, 2000);
  };

  const openCreateModal = () => {
    setEditingItem(null);
    const initialCat =
      selectedCategory !== "Semua"
        ? selectedCategory
        : (categories[0] ?? "Info Dasar");
    setCategorySelect(initialCat);
    setCustomCategory("");
    setTitle("");
    setBody("");
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (item: CsReplyScriptItem) => {
    setEditingItem(item);
    if (categories.includes(item.category)) {
      setCategorySelect(item.category);
      setCustomCategory("");
    } else {
      setCategorySelect(CUSTOM_CATEGORY_VALUE);
      setCustomCategory(item.category);
    }
    setTitle(item.title);
    setBody(item.body);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedCategory =
      categorySelect === CUSTOM_CATEGORY_VALUE
        ? customCategory.trim()
        : categorySelect.trim();
    const cleanTitle = title.trim();
    const cleanBody = body.trim();

    if (!resolvedCategory) {
      setFormError("Nama kategori wajib diisi.");
      return;
    }
    if (!cleanTitle) {
      setFormError("Judul script wajib diisi.");
      return;
    }
    if (!cleanBody) {
      setFormError("Isi teks balasan wajib diisi.");
      return;
    }

    setFormError(null);
    setSyncError(null);
    setSaving(true);

    const isEditingDefault = Boolean(editingItem?.templateKey);
    const nextSortOrder =
      editingItem?.sortOrder ??
      (allScripts.reduce((max, s) => Math.max(max, s.sortOrder), 100) + 10);

    const existingId =
      editingItem && !editingItem.id.startsWith("default:")
        ? editingItem.id
        : undefined;
    const localTempId = existingId ?? `local-${Date.now()}`;

    const optimisticRecord: CsReplyScriptItem = {
      id: localTempId,
      tenantSlug: tenant.slug,
      templateKey: isEditingDefault ? editingItem?.templateKey ?? null : null,
      category: resolvedCategory,
      title: cleanTitle,
      body: cleanBody,
      sortOrder: nextSortOrder,
      isDeleted: false,
    };

    try {
      updateStoredRecords((prev) => {
        if (optimisticRecord.templateKey) {
          const exists = prev.some(
            (r) => r.templateKey === optimisticRecord.templateKey
          );
          return exists
            ? prev.map((r) =>
                r.templateKey === optimisticRecord.templateKey
                  ? optimisticRecord
                  : r
              )
            : [...prev, optimisticRecord];
        }
        if (existingId) {
          return prev.map((r) => (r.id === existingId ? optimisticRecord : r));
        }
        return [...prev, optimisticRecord];
      });

      const saved = await upsertCsReplyScriptToSupabase(tenant.slug, {
        id: existingId,
        templateKey: optimisticRecord.templateKey,
        category: resolvedCategory,
        title: cleanTitle,
        body: cleanBody,
        sortOrder: nextSortOrder,
        isDeleted: false,
      });

      if (saved) {
        updateStoredRecords((prev) =>
          prev.map((r) => {
            if (saved.templateKey && r.templateKey === saved.templateKey) {
              return saved;
            }
            return r.id === localTempId ? saved : r;
          })
        );
      } else {
        setSyncError(
          "Perubahan script disimpan secara lokal, namun gagal sinkron ke database."
        );
      }

      setModalOpen(false);
    } catch {
      setSyncError("Terjadi kesalahan saat menyimpan script ke database.");
    } finally {
      setSaving(false);
    }
  };

  const handleRestoreDefault = async () => {
    if (!editingItem?.templateKey) return;
    const templateKey = editingItem.templateKey;
    const existingRecord = storedRecords.find((r) => r.templateKey === templateKey);

    setSyncError(null);
    setSaving(true);
    try {
      updateStoredRecords((prev) =>
        prev.filter((r) => r.templateKey !== templateKey)
      );

      if (existingRecord && !existingRecord.id.startsWith("local-")) {
        const ok = await deleteCsReplyScriptFromSupabase(
          tenant.slug,
          existingRecord.id
        );
        if (!ok) {
          setSyncError(
            "Teks dipulihkan secara lokal, namun sinkronisasi ke database belum terkonfirmasi."
          );
        }
      }

      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteScript = async (item: CsReplyScriptItem) => {
    setDeleteConfirmId(null);
    setSyncError(null);

    if (item.templateKey) {
      const existingRecord = storedRecords.find(
        (r) => r.templateKey === item.templateKey
      );
      const localId = existingRecord?.id ?? `local-del-${Date.now()}`;
      const tombstone: CsReplyScriptItem = {
        id: localId,
        tenantSlug: tenant.slug,
        templateKey: item.templateKey,
        category: item.category,
        title: item.title,
        body: item.body,
        sortOrder: item.sortOrder,
        isDeleted: true,
      };

      updateStoredRecords((prev) => {
        const exists = prev.some((r) => r.templateKey === item.templateKey);
        return exists
          ? prev.map((r) => (r.templateKey === item.templateKey ? tombstone : r))
          : [...prev, tombstone];
      });

      const saved = await upsertCsReplyScriptToSupabase(tenant.slug, {
        id: existingRecord && !existingRecord.id.startsWith("local-") ? existingRecord.id : undefined,
        templateKey: item.templateKey,
        category: item.category,
        title: item.title,
        body: item.body,
        sortOrder: item.sortOrder,
        isDeleted: true,
      });

      if (saved) {
        updateStoredRecords((prev) =>
          prev.map((r) => (r.templateKey === saved.templateKey ? saved : r))
        );
      } else {
        setSyncError(
          "Script dihapus secara lokal, namun penghapusan di database belum terkonfirmasi."
        );
      }
      return;
    }

    updateStoredRecords((prev) => prev.filter((r) => r.id !== item.id));
    if (!item.id.startsWith("local-")) {
      const ok = await deleteCsReplyScriptFromSupabase(tenant.slug, item.id);
      if (!ok) {
        setSyncError(
          "Script dihapus secara lokal, namun penghapusan di database belum terkonfirmasi."
        );
      }
    }
  };

  const renderScriptCard = (item: CsReplyScriptItem) => {
    const isCopied = copiedId === item.id;
    const isDeleteOpen = deleteConfirmId === item.id;

    return (
      <Card
        key={item.id}
        className="flex flex-col justify-between border-border/80 transition-colors hover:border-primary/40"
      >
        <CardHeader className="pb-3 space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge
                variant="outline"
                className="gap-1 border-primary/30 text-primary text-[11px] font-semibold"
              >
                <MessageSquareText className="h-3 w-3" />
                {item.category}
              </Badge>
              {item.isDefault ? (
                item.isEditedDefault ? (
                  <Badge variant="secondary" className="text-[10px]">
                    Diedit
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="text-[10px]">
                    Template
                  </Badge>
                )
              ) : (
                <Badge variant="outline" className="text-[10px]">
                  Kustom
                </Badge>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-foreground cursor-pointer"
                onClick={() => openEditModal(item)}
                aria-label={`Edit script ${item.title}`}
                title="Edit teks balasan"
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>

              <Popover
                open={isDeleteOpen}
                onOpenChange={(open) =>
                  setDeleteConfirmId(open ? item.id : null)
                }
              >
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-red-600 cursor-pointer"
                    aria-label={`Hapus script ${item.title}`}
                    title="Hapus script"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-64 p-3">
                  <div className="text-xs font-bold text-foreground mb-1">
                    Hapus script ini?
                  </div>
                  <p className="text-[11px] text-muted-foreground mb-3 leading-relaxed">
                    Script <span className="font-semibold text-foreground">{item.title}</span> akan dihapus dari daftar balasan.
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
                      onClick={() => void handleDeleteScript(item)}
                    >
                      Hapus
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <CardTitle className="text-base font-bold leading-snug text-foreground">
            {item.title}
          </CardTitle>
        </CardHeader>

        <CardContent className="pt-0 pb-3 flex-1">
          <div className="rounded-lg border border-border/70 bg-muted/35 p-3.5 text-sm leading-relaxed text-foreground/90 whitespace-pre-line max-h-64 overflow-y-auto select-text">
            {item.body}
          </div>
        </CardContent>

        <CardFooter className="pt-2 pb-4 flex items-center justify-between gap-2 border-t border-border/50">
          <span className="text-[11px] text-muted-foreground">
            {item.body.length} karakter
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 text-xs gap-1.5 cursor-pointer"
              onClick={() => openEditModal(item)}
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </Button>
            <Button
              type="button"
              size="sm"
              className={cn(
                "h-8 text-xs gap-1.5 font-semibold cursor-pointer min-w-[108px] transition-colors",
                isCopied &&
                  "bg-emerald-600 hover:bg-emerald-600 text-white border-emerald-600"
              )}
              onClick={() => void handleCopy(item)}
            >
              {isCopied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Tersalin!
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Salin Teks
                </>
              )}
            </Button>
          </div>
        </CardFooter>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Script Balasan CS
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Panduan template balasan cepat siap copy-paste untuk WhatsApp dan DM. Klik <span className="font-semibold text-foreground">Salin Teks</span> untuk menyalin atau <span className="font-semibold text-foreground">Edit</span> untuk menyesuaikan isi.
          </p>
        </div>
        <Button
          type="button"
          onClick={openCreateModal}
          className="w-full gap-2 sm:w-auto cursor-pointer font-semibold"
        >
          <Plus className="h-4 w-4" />
          Tambah Script
        </Button>
      </div>

      {syncError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{syncError}</AlertDescription>
        </Alert>
      )}

      {/* SEARCH & CATEGORY FILTER */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari judul, kategori, atau isi teks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-card"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <Button
            type="button"
            variant={selectedCategory === "Semua" ? "default" : "outline"}
            size="sm"
            className="cursor-pointer text-xs"
            onClick={() => setSelectedCategory("Semua")}
          >
            Semua ({allScripts.length})
          </Button>
          {categories.map((cat) => (
            <Button
              key={cat}
              type="button"
              variant={selectedCategory === cat ? "default" : "outline"}
              size="sm"
              className="cursor-pointer text-xs"
              onClick={() => setSelectedCategory(cat)}
            >
              {cat} ({categoryCounts[cat] ?? 0})
            </Button>
          ))}
        </div>
      </div>

      {/* CONTENT AREA */}
      {filteredScripts.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            Tidak ada script balasan yang cocok dengan filter atau pencarian Anda.
          </CardContent>
        </Card>
      ) : isGroupedView ? (
        <div className="space-y-8">
          {groupedByCategory.map((group, idx) => (
            <section key={group.category} className="space-y-3.5">
              <div className="flex items-center justify-between border-b border-border/80 pb-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
                    {idx + 1}
                  </span>
                  <h3 className="text-base font-bold tracking-tight text-foreground">
                    {group.category}
                  </h3>
                  <Badge variant="secondary" className="text-[11px] font-semibold">
                    {group.items.length} script
                  </Badge>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {group.items.map(renderScriptCard)}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredScripts.map(renderScriptCard)}
        </div>
      )}

      {/* MODAL TAMBAH / EDIT SCRIPT */}
      <ResponsiveModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? "Edit Script Balasan CS" : "Tambah Script Balasan Baru"}
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="cs-script-category">Kategori</Label>
            <Select value={categorySelect} onValueChange={setCategorySelect}>
              <SelectTrigger id="cs-script-category" className="bg-card">
                <SelectValue placeholder="Pilih kategori" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
                <SelectItem value={CUSTOM_CATEGORY_VALUE}>
                  + Buat Kategori Baru...
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {categorySelect === CUSTOM_CATEGORY_VALUE && (
            <div className="space-y-1.5">
              <Label htmlFor="cs-script-custom-category">Nama Kategori Baru</Label>
              <Input
                id="cs-script-custom-category"
                placeholder="Contoh: Follow Up / Komplain"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
              />
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="cs-script-title">Judul Script</Label>
            <Input
              id="cs-script-title"
              placeholder="Contoh: Rate 3,5 Jt & Include"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="cs-script-body">Isi Teks Balasan</Label>
              <span className="text-[11px] text-muted-foreground">
                Gunakan tanda [seperti ini] untuk bagian yang perlu diisi manual
              </span>
            </div>
            <textarea
              id="cs-script-body"
              rows={10}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Tulis teks balasan yang siap di-copy paste..."
              className="flex w-full rounded-md border border-input bg-card px-3 py-2 text-sm leading-relaxed ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              {editingItem?.isEditedDefault && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={saving}
                  onClick={() => void handleRestoreDefault()}
                  className="gap-1.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Pulihkan Teks Bawaan
                </Button>
              )}
            </div>

            <div className="flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={() => setModalOpen(false)}
                className="cursor-pointer"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="font-semibold cursor-pointer"
              >
                {saving
                  ? "Menyimpan..."
                  : editingItem
                    ? "Simpan Perubahan"
                    : "Simpan Script"}
              </Button>
            </div>
          </div>
        </form>
      </ResponsiveModal>
    </div>
  );
}
