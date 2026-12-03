import * as React from "react";
import { AlertCircle, BookMarked, Compass, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { useTenantCollection } from "@/hooks/useTenantCollection";
import {
  deletePlaybookItemFromSupabase,
  fetchPlaybookItemsFromSupabase,
  upsertPlaybookItemToSupabase,
} from "@/lib/supabase";
import type {
  PlaybookItem,
  TenantOperationsConfig,
  TenantProfile,
} from "@/types/knowledge";

function parseTagList(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of raw.split(",")) {
    const clean = part.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
  }
  return result;
}

export function FieldPlaybookView({
  tenant,
  operationsConfig,
}: {
  tenant: TenantProfile;
  operationsConfig?: TenantOperationsConfig;
}) {
  const categories = operationsConfig?.playbookCategories ?? ["SOP Lapangan"];
  const placeholders = operationsConfig?.placeholders;

  const defaultItems: PlaybookItem[] = React.useMemo(
    () =>
      (operationsConfig?.defaultPlaybookItems ?? []).map((item) => ({
        ...item,
        isDefault: true,
      })),
    [operationsConfig]
  );

  const {
    items: customItems,
    updateItems: updateCustomItems,
    syncError,
    setSyncError,
  } = useTenantCollection<PlaybookItem>(
    tenant.slug,
    "portal_field_playbook",
    fetchPlaybookItemsFromSupabase
  );

  const [selectedCategory, setSelectedCategory] = React.useState<string>("Semua");
  const [search, setSearch] = React.useState("");

  // Modal Tambah / Edit
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [category, setCategory] = React.useState<string>(categories[0] ?? "SOP Lapangan");
  const [title, setTitle] = React.useState("");
  const [content, setContent] = React.useState("");
  const [tags, setTags] = React.useState("");
  const [formError, setFormError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    setSelectedCategory("Semua");
    setSearch("");
    setModalOpen(false);
    setEditingId(null);
    setFormError(null);
    setCategory(categories[0] ?? "SOP Lapangan");
  }, [tenant.slug, categories]);

  const allItems = React.useMemo(
    () => [...customItems, ...defaultItems],
    [customItems, defaultItems]
  );

  const filteredItems = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return allItems.filter((item) => {
      if (selectedCategory !== "Semua" && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q) ||
        item.tags.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [allItems, selectedCategory, search]);

  const openCreateModal = () => {
    setEditingId(null);
    setCategory(categories[0] ?? "SOP Lapangan");
    setTitle("");
    setContent("");
    setTags("");
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (item: PlaybookItem) => {
    if (item.isDefault) return;
    setEditingId(item.id);
    setCategory(item.category);
    setTitle(item.title);
    setContent(item.content);
    setTags(item.tags);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanContent = content.trim();
    if (!cleanTitle || !cleanContent) {
      setFormError("Judul dan isi panduan wajib diisi.");
      return;
    }

    setFormError(null);
    setSyncError(null);
    setSaving(true);

    const payload = {
      id: editingId ?? undefined,
      category,
      title: cleanTitle,
      content: cleanContent,
      tags: tags.trim(),
    };

    try {
      const targetId = editingId ?? `local-${Date.now()}`;
      const localItem: PlaybookItem = {
        ...payload,
        id: targetId,
        tenantSlug: tenant.slug,
        isDefault: false,
      };

      if (editingId) {
        updateCustomItems((prev) =>
          prev.map((item) => (item.id === editingId ? localItem : item))
        );
      } else {
        updateCustomItems((prev) => [localItem, ...prev]);
      }

      const saved = await upsertPlaybookItemToSupabase(tenant.slug, payload);
      if (saved) {
        updateCustomItems((prev) =>
          prev.map((item) => (item.id === targetId ? saved : item))
        );
      } else {
        setSyncError("Panduan disimpan lokal, namun gagal sinkron ke database.");
      }

      setModalOpen(false);
    } catch {
      setSyncError("Terjadi kesalahan saat menyimpan panduan ke database.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCustom = async (id: string) => {
    setSyncError(null);
    updateCustomItems((prev) => prev.filter((item) => item.id !== id));
    const ok = await deletePlaybookItemFromSupabase(tenant.slug, id);
    if (!ok) {
      setSyncError("Panduan dihapus lokal. Penghapusan di database tidak terkonfirmasi.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Panduan Lapangan & Referensi Operasional
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Buku saku kru di lapangan berisi SOP, daftar referensi, dan catatan taktis yang dapat ditambah atau diubah.
          </p>
        </div>
        <Button onClick={openCreateModal} className="w-full gap-2 sm:w-auto">
          <Plus className="h-4 w-4" />
          Tambah Panduan / Catatan
        </Button>
      </div>

      {syncError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{syncError}</AlertDescription>
        </Alert>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari judul, kata kunci, atau lokasi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Button
            type="button"
            variant={selectedCategory === "Semua" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory("Semua")}
          >
            Semua ({allItems.length})
          </Button>
          {categories.map((cat) => (
            <Button
              key={cat}
              type="button"
              variant={selectedCategory === cat ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </Button>
          ))}
        </div>
      </div>

      {/* Grid Cards */}
      {filteredItems.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            Tidak ada panduan yang cocok dengan pencarian Anda.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredItems.map((item) => {
            const parsedTags = parseTagList(item.tags);
            return (
              <Card key={item.id} className="flex flex-col justify-between">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="outline" className="gap-1 border-primary/30 text-primary">
                        <Compass className="h-3 w-3" />
                        {item.category}
                      </Badge>
                      {item.isDefault ? (
                        <Badge variant="secondary" className="text-[10px]">
                          Standar Tim
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-[10px]">
                          Catatan Kustom
                        </Badge>
                      )}
                    </div>
                    {!item.isDefault && (
                      <div className="flex shrink-0 items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          onClick={() => openEditModal(item)}
                          aria-label={`Edit panduan ${item.title}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-red-600"
                          onClick={() => void handleDeleteCustom(item.id)}
                          aria-label={`Hapus panduan ${item.title}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                  <CardTitle className="mt-2 flex items-start gap-2 text-base">
                    <BookMarked className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{item.title}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 pt-0">
                  <CardDescription className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                    {item.content}
                  </CardDescription>
                  {parsedTags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {parsedTags.map((tag, idx) => (
                        <span
                          key={`${tag}-${idx}`}
                          className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Modal Tambah / Edit Panduan */}
      <ResponsiveModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Panduan / Referensi" : "Tambah Panduan / Catatan Baru"}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSaveItem} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Kategori</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pb-title">Judul Panduan / Referensi *</Label>
            <Input
              id="pb-title"
              placeholder={placeholders?.playbookTitle ?? "Contoh: Judul SOP atau Referensi"}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (formError) setFormError(null);
              }}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pb-content">Isi Panduan / Detail Taktis *</Label>
            <textarea
              id="pb-content"
              rows={4}
              placeholder={
                placeholders?.playbookContent ??
                "Tulis langkah penting, ketentuan lapangan, atau catatan tim..."
              }
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                if (formError) setFormError(null);
              }}
              className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pb-tags">Tag (pisahkan dengan koma)</Label>
            <Input
              id="pb-tags"
              placeholder={placeholders?.playbookTags ?? "Contoh: SOP, Checklist, Referensi"}
              value={tags}
              onChange={(e) => setTags(e.target.value)}
            />
          </div>

          {formError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          )}

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Simpan ke Buku Saku"}
            </Button>
          </div>
        </form>
      </ResponsiveModal>
    </div>
  );
}
