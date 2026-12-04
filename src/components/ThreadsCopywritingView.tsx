import * as React from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  FileText,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { SiThreads } from "react-icons/si";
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
import { useTenantCollection } from "@/hooks/useTenantCollection";
import {
  deleteThreadsCopywritingFromSupabase,
  fetchThreadsCopywritingsFromSupabase,
  isSupabaseConfigured,
  upsertThreadsCopywritingToSupabase,
} from "@/lib/supabase";
import { cn } from "@/lib/utils";
import type {
  TenantProfile,
  ThreadsCopywritingItem,
  ThreadsCopywritingStatus,
} from "@/types/knowledge";

const THREADS_CHAR_LIMIT = 500;
const CUSTOM_CATEGORY_VALUE = "__custom_category__";

const DEFAULT_CATEGORIES = [
  "Hook & Opini",
  "Storytelling",
  "Tips & Edukasi",
  "Soft Selling",
  "Interaksi / Tanya Jawab",
  "Behind The Scene",
];

const STATUS_OPTIONS: ThreadsCopywritingStatus[] = [
  "Draft",
  "Siap Post",
  "Sudah Dipost",
];

const STATUS_BADGE_STYLE: Record<ThreadsCopywritingStatus, string> = {
  Draft:
    "bg-zinc-200/90 text-zinc-900 border-zinc-300 dark:bg-zinc-800 dark:text-zinc-100 dark:border-zinc-700",
  "Siap Post": "bg-blue-600 text-white border-blue-600 [&>svg]:text-white",
  "Sudah Dipost": "bg-emerald-700 text-white border-emerald-700 [&>svg]:text-white",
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

export function ThreadsCopywritingView({ tenant }: { tenant: TenantProfile }) {
  const {
    items,
    updateItems,
    syncError,
    setSyncError,
  } = useTenantCollection<ThreadsCopywritingItem>(
    tenant.slug,
    "portal_threads_copywritings",
    fetchThreadsCopywritingsFromSupabase
  );

  const [selectedStatus, setSelectedStatus] = React.useState<"Semua" | ThreadsCopywritingStatus>(
    "Semua"
  );
  const [selectedCategory, setSelectedCategory] = React.useState<string>("Semua");
  const [search, setSearch] = React.useState("");
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<ThreadsCopywritingItem | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  // Modal Tambah / Edit
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editingItem, setEditingItem] = React.useState<ThreadsCopywritingItem | null>(null);
  const [title, setTitle] = React.useState("");
  const [categorySelect, setCategorySelect] = React.useState<string>(DEFAULT_CATEGORIES[0]);
  const [customCategory, setCustomCategory] = React.useState("");
  const [status, setStatus] = React.useState<ThreadsCopywritingStatus>("Draft");
  const [posts, setPosts] = React.useState<string[]>([""]);
  const [notes, setNotes] = React.useState("");
  const [formError, setFormError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  const copyTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    setSelectedStatus("Semua");
    setSelectedCategory("Semua");
    setSearch("");
    setModalOpen(false);
    setEditingItem(null);
    setDeleteTarget(null);
  }, [tenant.slug]);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const allCategories = React.useMemo(() => {
    const set = new Set<string>(DEFAULT_CATEGORIES);
    for (const item of items) {
      if (item.category.trim()) set.add(item.category.trim());
    }
    return Array.from(set);
  }, [items]);

  const statusCounts = React.useMemo(() => {
    const counts: Record<"Semua" | ThreadsCopywritingStatus, number> = {
      Semua: items.length,
      Draft: 0,
      "Siap Post": 0,
      "Sudah Dipost": 0,
    };
    for (const item of items) {
      counts[item.status] = (counts[item.status] ?? 0) + 1;
    }
    return counts;
  }, [items]);

  const filteredItems = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedStatus !== "Semua" && item.status !== selectedStatus) {
        return false;
      }
      if (selectedCategory !== "Semua" && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q) ||
        item.posts.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [items, selectedStatus, selectedCategory, search]);

  const triggerCopyFeedback = async (key: string, text: string) => {
    const ok = await copyTextToClipboard(text);
    if (!ok) {
      setSyncError("Gagal menyalin teks ke clipboard. Coba salin secara manual.");
      return;
    }
    setCopiedKey(key);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  const handleCopySinglePost = (itemId: string, index: number, text: string) => {
    void triggerCopyFeedback(`${itemId}-part-${index}`, text);
  };

  const handleCopyAllThread = (item: ThreadsCopywritingItem) => {
    const combined =
      item.posts.length === 1
        ? item.posts[0]
        : item.posts
            .map((part, idx) => `[${idx + 1}/${item.posts.length}]\n${part}`)
            .join("\n\n---\n\n");
    void triggerCopyFeedback(`${item.id}-all`, combined);
  };

  const openCreateModal = () => {
    setEditingItem(null);
    setTitle("");
    setCategorySelect(
      selectedCategory !== "Semua" ? selectedCategory : DEFAULT_CATEGORIES[0]
    );
    setCustomCategory("");
    setStatus("Draft");
    setPosts([""]);
    setNotes("");
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (item: ThreadsCopywritingItem) => {
    setEditingItem(item);
    setTitle(item.title);
    if (allCategories.includes(item.category)) {
      setCategorySelect(item.category);
      setCustomCategory("");
    } else {
      setCategorySelect(CUSTOM_CATEGORY_VALUE);
      setCustomCategory(item.category);
    }
    setStatus(item.status);
    setPosts(item.posts.length > 0 ? [...item.posts] : [""]);
    setNotes(item.notes || "");
    setFormError(null);
    setModalOpen(true);
  };

  const handlePostChange = (index: number, value: string) => {
    setPosts((prev) => prev.map((p, idx) => (idx === index ? value : p)));
  };

  const handleAddThreadPart = () => {
    setPosts((prev) => [...prev, ""]);
  };

  const handleRemoveThreadPart = (index: number) => {
    setPosts((prev) => (prev.length <= 1 ? prev : prev.filter((_, idx) => idx !== index)));
  };

  const handleMoveThreadPart = (index: number, direction: -1 | 1) => {
    setPosts((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedCategory =
      categorySelect === CUSTOM_CATEGORY_VALUE
        ? customCategory.trim()
        : categorySelect.trim();
    const trimmedTitle = title.trim();
    const cleanedPosts = posts.map((p) => p.trim()).filter((p) => p.length > 0);
    const trimmedNotes = notes.trim();

    if (!trimmedTitle) {
      setFormError("Judul atau topik copywriting wajib diisi.");
      return;
    }
    if (!resolvedCategory) {
      setFormError("Kategori/topik wajib diisi.");
      return;
    }
    if (cleanedPosts.length === 0) {
      setFormError("Minimal isi 1 teks post copywriting.");
      return;
    }

    setSaving(true);
    setFormError(null);
    setSyncError(null);

    try {
      const saved = await upsertThreadsCopywritingToSupabase(tenant.slug, {
        id: editingItem?.id,
        title: trimmedTitle,
        category: resolvedCategory,
        status,
        posts: cleanedPosts,
        notes: trimmedNotes,
      });

      const nowIso = new Date().toISOString();
      const nextItem: ThreadsCopywritingItem = saved ?? {
        id: editingItem?.id ?? `local-threads-${Date.now()}`,
        tenantSlug: tenant.slug,
        title: trimmedTitle,
        category: resolvedCategory,
        status,
        posts: cleanedPosts,
        notes: trimmedNotes,
        createdAt: editingItem?.createdAt ?? nowIso,
        updatedAt: nowIso,
      };

      if (!saved) {
        setSyncError(
          "Disimpan sementara di browser lokal. Pastikan migrasi tabel threads_copywritings sudah dijalankan di Supabase."
        );
      }

      updateItems((prev) => {
        if (editingItem) {
          return prev.map((it) => (it.id === editingItem.id ? nextItem : it));
        }
        return [nextItem, ...prev];
      });

      setModalOpen(false);
      setEditingItem(null);
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatusChange = async (
    item: ThreadsCopywritingItem,
    nextStatus: ThreadsCopywritingStatus
  ) => {
    if (item.status === nextStatus) return;
    setSyncError(null);

    const optimistic: ThreadsCopywritingItem = {
      ...item,
      status: nextStatus,
      updatedAt: new Date().toISOString(),
    };

    updateItems((prev) => prev.map((it) => (it.id === item.id ? optimistic : it)));

    const saved = await upsertThreadsCopywritingToSupabase(tenant.slug, {
      id: item.id,
      title: item.title,
      category: item.category,
      status: nextStatus,
      posts: item.posts,
      notes: item.notes,
    });

    if (saved) {
      updateItems((prev) => prev.map((it) => (it.id === item.id ? saved : it)));
    } else {
      setSyncError(
        "Status diperbarui di penyimpanan lokal. Sinkronisasi Supabase menunggu tabel tersedia."
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setSyncError(null);
    const target = deleteTarget;

    try {
      const ok = await deleteThreadsCopywritingFromSupabase(tenant.slug, target.id);
      if (!ok && !target.id.startsWith("local-")) {
        setSyncError(
          "Dihapus dari tampilan lokal. Pastikan koneksi & tabel Supabase tersedia untuk sinkronisasi."
        );
      }
      updateItems((prev) => prev.filter((it) => it.id !== target.id));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* HERO / ACTION HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card border border-border rounded-2xl p-4 sm:p-5 shadow-2xs">
        <div className="flex items-start gap-3 min-w-0">
          <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0">
            <SiThreads className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-foreground">
              Copywriting Threads
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Tulis single post maupun utas berantai (maks 500 karakter/post) yang siap salin 1 klik ke Threads.
            </p>
          </div>
        </div>
        <Button
          type="button"
          onClick={openCreateModal}
          className="h-9 px-3.5 text-xs font-bold gap-1.5 cursor-pointer shrink-0 self-start sm:self-center"
        >
          <Plus className="h-4 w-4" />
          <span>Buat Copywriting</span>
        </Button>
      </div>

      {/* ENV NOT CONFIGURED NOTICE (HANYA MUNCUL JIKA DEPLOYMENT BELUM PUNYA ENV SUPABASE) */}
      {!isSupabaseConfigured() && (
        <Alert className="rounded-xl border-blue-300 bg-blue-50 text-blue-950">
          <AlertCircle className="h-4 w-4 text-blue-700" />
          <AlertDescription className="text-xs">
            Koneksi database belum aktif pada deployment ini (menampilkan data lokal browser).
            Pastikan <code className="font-mono font-semibold">VITE_SUPABASE_URL</code> dan{" "}
            <code className="font-mono font-semibold">VITE_SUPABASE_PUBLISHABLE_KEY</code> sudah
            diatur pada Environment Variables hosting lalu lakukan redeploy.
          </AlertDescription>
        </Alert>
      )}

      {/* SYNC ERROR NOTICE */}
      {syncError && (
        <Alert variant="destructive" className="rounded-xl">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-xs">{syncError}</AlertDescription>
        </Alert>
      )}

      {/* FILTER BAR: STATUS, CATEGORY & SEARCH */}
      <div className="bg-card border border-border rounded-2xl p-3.5 sm:p-4 space-y-3 shadow-2xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["Semua", ...STATUS_OPTIONS] as const).map((st) => {
            const active = selectedStatus === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setSelectedStatus(st)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer",
                  active
                    ? "bg-primary text-primary-foreground border-primary shadow-2xs"
                    : "bg-background text-muted-foreground border-border hover:bg-muted/70 hover:text-foreground"
                )}
              >
                <span>{st}</span>
                <span
                  className={cn(
                    "text-[10px] px-1.5 py-0.2 rounded-full font-bold",
                    active
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {statusCounts[st]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul, kategori, isi copywriting, atau catatan..."
              className="pl-8.5 h-9 text-xs"
            />
          </div>
          <div className="w-full sm:w-52 shrink-0">
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="h-9 text-xs cursor-pointer">
                <SelectValue placeholder="Semua Kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Semua" className="text-xs cursor-pointer">
                  Semua Kategori
                </SelectItem>
                {allCategories.map((cat) => (
                  <SelectItem key={cat} value={cat} className="text-xs cursor-pointer">
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* CONTENT LIST */}
      {filteredItems.length === 0 ? (
        <div className="bg-card border border-dashed border-border rounded-2xl p-8 sm:p-12 text-center space-y-3">
          <div className="h-12 w-12 rounded-2xl bg-muted/70 text-muted-foreground flex items-center justify-center mx-auto">
            <SiThreads className="h-6 w-6" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="text-sm font-extrabold text-foreground">
              {items.length === 0
                ? "Belum ada copywriting Threads"
                : "Tidak ada copywriting yang cocok"}
            </h3>
            <p className="text-xs text-muted-foreground">
              {items.length === 0
                ? "Mulai tulis stok single post atau utas berantai agar tinggal salin dan tempel saat jam posting."
                : "Coba ubah filter status, kategori, atau kata kunci pencarian."}
            </p>
          </div>
          {items.length === 0 && (
            <Button
              type="button"
              onClick={openCreateModal}
              size="sm"
              className="text-xs font-bold gap-1.5 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Buat Copywriting Pertama</span>
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredItems.map((item) => {
            const isThread = item.posts.length > 1;
            const allCopied = copiedKey === `${item.id}-all`;
            const updatedLabel = formatUpdatedDate(item.updatedAt || item.createdAt);

            return (
              <Card
                key={item.id}
                className="flex flex-col border-border bg-card shadow-2xs rounded-2xl overflow-hidden"
              >
                <CardHeader className="p-4 pb-3 space-y-2.5 border-b border-border/60">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge
                          variant="outline"
                          className="text-[10px] font-semibold px-2 py-0 bg-muted/40"
                        >
                          {item.category}
                        </Badge>
                        <Badge
                          variant="outline"
                          className="text-[10px] font-semibold px-2 py-0 border-primary/25 text-primary bg-primary/5"
                        >
                          {isThread ? `Utas ${item.posts.length} Bagian` : "Single Post"}
                        </Badge>
                      </div>
                      <CardTitle className="text-sm sm:text-base font-extrabold text-foreground leading-snug">
                        {item.title}
                      </CardTitle>
                    </div>

                    {/* QUICK STATUS SELECT */}
                    <div className="shrink-0">
                      <Select
                        value={item.status}
                        onValueChange={(val) =>
                          void handleQuickStatusChange(
                            item,
                            val as ThreadsCopywritingStatus
                          )
                        }
                      >
                        <SelectTrigger
                          className={cn(
                            "h-7 px-2.5 text-[11px] font-bold rounded-full border gap-1 cursor-pointer w-auto",
                            STATUS_BADGE_STYLE[item.status]
                          )}
                          aria-label={`Ubah status ${item.title}`}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent align="end">
                          {STATUS_OPTIONS.map((st) => (
                            <SelectItem
                              key={st}
                              value={st}
                              className="text-xs cursor-pointer"
                            >
                              {st}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-4 flex-1 space-y-3">
                  {/* THREADS PREVIEW LIST */}
                  <div className="space-y-2.5">
                    {item.posts.map((postText, idx) => {
                      const charCount = postText.length;
                      const isOverLimit = charCount > THREADS_CHAR_LIMIT;
                      const partCopied = copiedKey === `${item.id}-part-${idx}`;

                      return (
                        <div key={idx} className="relative flex gap-2.5">
                          {isThread && (
                            <div className="flex flex-col items-center shrink-0 pt-1">
                              <div className="h-6 w-6 rounded-full bg-primary/10 border border-primary/25 text-primary text-[10px] font-extrabold flex items-center justify-center">
                                {idx + 1}
                              </div>
                              {idx < item.posts.length - 1 && (
                                <div className="w-0.5 flex-1 bg-border mt-1 rounded-full min-h-4" />
                              )}
                            </div>
                          )}

                          <div className="flex-1 min-w-0 rounded-xl border border-border/80 bg-muted/25 p-3 space-y-2">
                            <p className="text-xs sm:text-[13px] text-foreground whitespace-pre-wrap break-words leading-relaxed">
                              {postText}
                            </p>

                            <div className="flex items-center justify-between gap-2 pt-1 border-t border-border/50">
                              <span
                                className={cn(
                                  "text-[10px] font-semibold",
                                  isOverLimit
                                    ? "text-destructive"
                                    : charCount >= 450
                                    ? "text-amber-600 dark:text-amber-400"
                                    : "text-muted-foreground"
                                )}
                              >
                                {charCount}/{THREADS_CHAR_LIMIT} karakter
                                {isOverLimit ? " (melebihi batas Threads)" : ""}
                              </span>

                              {isThread && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() =>
                                    handleCopySinglePost(item.id, idx, postText)
                                  }
                                  className="h-6 px-2 text-[11px] font-semibold gap-1 cursor-pointer"
                                >
                                  {partCopied ? (
                                    <>
                                      <Check className="h-3 w-3 text-emerald-600" />
                                      <span className="text-emerald-600">Tersalin</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="h-3 w-3" />
                                      <span>Salin #{idx + 1}</span>
                                    </>
                                  )}
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {item.notes && (
                    <div className="flex items-start gap-2 rounded-lg bg-muted/40 px-2.5 py-2 text-[11px] text-muted-foreground">
                      <FileText className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      <span className="whitespace-pre-wrap break-words">{item.notes}</span>
                    </div>
                  )}
                </CardContent>

                <CardFooter className="p-3.5 pt-3 border-t border-border/60 bg-muted/15 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handleCopyAllThread(item)}
                      className="h-8 px-3 text-xs font-bold gap-1.5 cursor-pointer"
                    >
                      {allCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Tersalin!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>{isThread ? "Salin Semua Utas" : "Salin ke Threads"}</span>
                        </>
                      )}
                    </Button>
                    {updatedLabel && (
                      <span className="text-[10px] text-muted-foreground hidden sm:inline">
                        · {updatedLabel}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openEditModal(item)}
                      className="h-8 px-2.5 text-xs font-semibold gap-1 cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setDeleteTarget(item)}
                      className="h-8 px-2.5 text-xs font-semibold gap-1 text-destructive hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Hapus</span>
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      {/* MODAL TAMBAH / EDIT COPYWRITING */}
      <ResponsiveModal
        open={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={editingItem ? "Edit Copywriting Threads" : "Buat Copywriting Threads"}
        subtitle="Tulis 1 bagian untuk Single Post, atau tambahkan lanjutan untuk membuat Utas Berantai."
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <Alert variant="destructive" className="rounded-xl">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-xs">{formError}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="threads-title" className="text-xs font-bold">
              Judul / Topik <span className="text-destructive">*</span>
            </Label>
            <Input
              id="threads-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Kenapa konten santai sering lebih ramai di Threads?"
              className="h-9 text-xs"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold">
                Kategori / Topik <span className="text-destructive">*</span>
              </Label>
              <Select value={categorySelect} onValueChange={setCategorySelect}>
                <SelectTrigger className="h-9 text-xs cursor-pointer">
                  <SelectValue placeholder="Pilih kategori" />
                </SelectTrigger>
                <SelectContent>
                  {allCategories.map((cat) => (
                    <SelectItem key={cat} value={cat} className="text-xs cursor-pointer">
                      {cat}
                    </SelectItem>
                  ))}
                  <SelectItem
                    value={CUSTOM_CATEGORY_VALUE}
                    className="text-xs font-semibold text-primary cursor-pointer"
                  >
                    + Kategori Baru...
                  </SelectItem>
                </SelectContent>
              </Select>
              {categorySelect === CUSTOM_CATEGORY_VALUE && (
                <Input
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="Tulis nama kategori baru..."
                  className="h-9 text-xs mt-1.5"
                  required
                />
              )}
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold">Status</Label>
              <Select
                value={status}
                onValueChange={(v) => setStatus(v as ThreadsCopywritingStatus)}
              >
                <SelectTrigger className="h-9 text-xs cursor-pointer">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((st) => (
                    <SelectItem key={st} value={st} className="text-xs cursor-pointer">
                      {st}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* EDITOR SINGLE POST / UTAS BERANTAI */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <Label className="text-xs font-bold flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                <span>
                  Isi Copywriting ({posts.length === 1 ? "Single Post" : `Utas ${posts.length} Bagian`})
                </span>
              </Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddThreadPart}
                className="h-7 px-2.5 text-[11px] font-bold gap-1 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Lanjutan Utas</span>
              </Button>
            </div>

            <div className="space-y-3">
              {posts.map((postVal, idx) => {
                const count = postVal.length;
                const over = count > THREADS_CHAR_LIMIT;
                const near = !over && count >= 450;

                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-border bg-muted/20 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-foreground">
                        {posts.length === 1
                          ? "Teks Postingan"
                          : `Bagian ${idx + 1} dari ${posts.length}${idx === 0 ? " (Hook Utama)" : ""}`}
                      </span>
                      <div className="flex items-center gap-1">
                        {posts.length > 1 && (
                          <>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              disabled={idx === 0}
                              onClick={() => handleMoveThreadPart(idx, -1)}
                              className="h-6 w-6 cursor-pointer"
                              title="Geser ke atas"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              disabled={idx === posts.length - 1}
                              onClick={() => handleMoveThreadPart(idx, 1)}
                              className="h-6 w-6 cursor-pointer"
                              title="Geser ke bawah"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRemoveThreadPart(idx)}
                              className="h-6 w-6 text-destructive hover:text-destructive cursor-pointer"
                              title="Hapus bagian ini"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </>
                        )}
                      </div>
                    </div>

                    <textarea
                      value={postVal}
                      onChange={(e) => handlePostChange(idx, e.target.value)}
                      rows={4}
                      placeholder={
                        idx === 0
                          ? "Tulis hook pembuka atau isi copywriting siap copy ke Threads..."
                          : `Tulis lanjutan utas bagian ${idx + 1}...`
                      }
                      className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs leading-relaxed text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-y"
                    />

                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-muted-foreground">
                        {over
                          ? "Saran: pecah ke bagian lanjutan agar muat di 1 post Threads."
                          : "Siap copy-paste langsung ke Threads."}
                      </span>
                      <span
                        className={cn(
                          "font-bold tabular-nums",
                          over
                            ? "text-destructive"
                            : near
                            ? "text-amber-600 dark:text-amber-400"
                            : "text-muted-foreground"
                        )}
                      >
                        {count}/{THREADS_CHAR_LIMIT}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="threads-notes" className="text-xs font-bold">
              Catatan (Opsional)
            </Label>
            <Input
              id="threads-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Post jam 19.30 WIB, lampirkan foto behind the scene"
              className="h-9 text-xs"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
              disabled={saving}
              className="h-9 text-xs font-semibold cursor-pointer"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={saving}
              className="h-9 text-xs font-bold cursor-pointer"
            >
              {saving
                ? "Menyimpan..."
                : editingItem
                ? "Simpan Perubahan"
                : "Simpan Copywriting"}
            </Button>
          </div>
        </form>
      </ResponsiveModal>

      {/* MODAL KONFIRMASI HAPUS */}
      <ResponsiveModal
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Hapus Copywriting Threads?"
        subtitle="Konten yang dihapus tidak dapat dikembalikan."
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          {deleteTarget && (
            <div className="rounded-xl border border-border bg-muted/30 p-3 space-y-1">
              <div className="text-xs font-extrabold text-foreground">
                {deleteTarget.title}
              </div>
              <div className="text-[11px] text-muted-foreground">
                {deleteTarget.category} ·{" "}
                {deleteTarget.posts.length > 1
                  ? `Utas ${deleteTarget.posts.length} Bagian`
                  : "Single Post"}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
              className="h-9 text-xs font-semibold cursor-pointer"
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={deleting}
              className="h-9 text-xs font-bold cursor-pointer"
            >
              {deleting ? "Menghapus..." : "Ya, Hapus"}
            </Button>
          </div>
        </div>
      </ResponsiveModal>
    </div>
  );
}
