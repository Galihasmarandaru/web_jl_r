import * as React from "react";
import { Loader2 } from "lucide-react";
import {
  DEFAULT_STYLE,
  DEFAULT_VIEWPORT,
  TOOLS,
} from "@/components/diagram/sketchboard/engine/constants.js";
import {
  cleanupSingletonGroups,
  duplicateElements,
  getRequiredTextBoxHeight,
  getSelectionBounds,
  groupElements,
  isShapeWithLabel,
  reorderElements,
  syncBoundArrows,
  ungroupElements,
} from "@/components/diagram/sketchboard/engine/elements.js";
import {
  buildSelectionFilename,
  copyElementsAsPng,
  downloadElementsAsPng,
} from "@/components/diagram/sketchboard/engine/export.js";
import { generateFlowElements } from "@/components/diagram/sketchboard/engine/flowFromJson.js";
import { buildDiagramBlock } from "@/components/diagram/sketchboard/engine/diagramBlocks.js";
import {
  canRedo,
  canUndo,
  createHistory,
  pushHistory,
  redoHistory,
  undoHistory,
} from "@/components/diagram/sketchboard/engine/history.js";
import { Toolbar } from "@/components/diagram/sketchboard/components/Toolbar.jsx";
import { Inspector } from "@/components/diagram/sketchboard/components/Inspector.jsx";
import { CanvasStage } from "@/components/diagram/sketchboard/components/CanvasStage.jsx";
import { FlowJsonDialog } from "@/components/diagram/sketchboard/components/FlowJsonDialog.jsx";
import {
  fetchTenantDiagramFromSupabase,
  isSupabaseConfigured,
  saveTenantDiagramToSupabase,
} from "@/lib/supabase";
import type {
  TenantDiagramPrefs,
  TenantDiagramViewport,
  TenantProfile,
} from "@/types/knowledge";

type DiagramStyle = typeof DEFAULT_STYLE;

type DiagramElement = Record<string, unknown> & {
  id: string;
  type: string;
  height?: number;
  text?: string;
};

interface DiagramHistoryState {
  past: DiagramElement[][];
  present: DiagramElement[];
  future: DiagramElement[][];
}

interface LocalDiagramCache {
  title: string;
  elements: DiagramElement[];
  viewport: TenantDiagramViewport;
  prefs: TenantDiagramPrefs;
  updatedAt: string;
}

interface DiagramViewProps {
  tenant: TenantProfile;
}

const LOCAL_STORAGE_PREFIX = "portal_diagram_canvas_v1_";

function readLocalDiagram(tenantSlug: string): LocalDiagramCache | null {
  try {
    const raw = window.localStorage.getItem(`${LOCAL_STORAGE_PREFIX}${tenantSlug}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LocalDiagramCache>;
    if (!parsed || typeof parsed !== "object") return null;
    return {
      title: typeof parsed.title === "string" && parsed.title.trim() ? parsed.title : "Diagram",
      elements: Array.isArray(parsed.elements) ? (parsed.elements as DiagramElement[]) : [],
      viewport:
        parsed.viewport && typeof parsed.viewport === "object"
          ? {
              x: typeof parsed.viewport.x === "number" ? parsed.viewport.x : 0,
              y: typeof parsed.viewport.y === "number" ? parsed.viewport.y : 0,
              zoom: typeof parsed.viewport.zoom === "number" ? parsed.viewport.zoom : 1,
            }
          : { ...(DEFAULT_VIEWPORT as TenantDiagramViewport) },
      prefs:
        parsed.prefs && typeof parsed.prefs === "object"
          ? {
              dark: Boolean(parsed.prefs.dark),
              showGrid:
                parsed.prefs.showGrid !== undefined ? Boolean(parsed.prefs.showGrid) : true,
            }
          : { dark: false, showGrid: true },
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : "",
    };
  } catch {
    return null;
  }
}

function writeLocalDiagram(tenantSlug: string, data: LocalDiagramCache): void {
  try {
    window.localStorage.setItem(
      `${LOCAL_STORAGE_PREFIX}${tenantSlug}`,
      JSON.stringify(data)
    );
  } catch {
    // Abaikan jika kuota localStorage penuh
  }
}

export function DiagramView({ tenant }: DiagramViewProps) {
  const [ready, setReady] = React.useState(false);
  const [history, setHistory] = React.useState<DiagramHistoryState>(() =>
    createHistory([]) as DiagramHistoryState
  );
  const [draftElements, setDraftElements] = React.useState<DiagramElement[] | null>(null);
  const [viewport, setViewport] = React.useState<TenantDiagramViewport>(
    DEFAULT_VIEWPORT as TenantDiagramViewport
  );
  const [tool, setTool] = React.useState<string>("select");
  const [style, setStyle] = React.useState<DiagramStyle>(DEFAULT_STYLE);
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(() => new Set());
  const [dark, setDark] = React.useState<boolean>(false);
  const [showGrid, setShowGrid] = React.useState<boolean>(true);
  const [focusMode, setFocusMode] = React.useState<boolean>(false);
  const [flowDialogOpen, setFlowDialogOpen] = React.useState<boolean>(false);
  const [clearConfirmOpen, setClearConfirmOpen] = React.useState<boolean>(false);
  const [fitRequest, setFitRequest] = React.useState<number>(0);
  const [notice, setNotice] = React.useState<string>("");
  const [toast, setToast] = React.useState<string>("");
  const [syncState, setSyncState] = React.useState<"idle" | "saving" | "saved" | "local">("idle");

  const draftRef = React.useRef<DiagramElement[] | null>(draftElements);
  draftRef.current = draftElements;

  const clipboardRef = React.useRef<DiagramElement[]>([]);
  const saveTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasHydratedRef = React.useRef<boolean>(false);
  const lastSavedSignatureRef = React.useRef<string>("");

  const elements: DiagramElement[] = draftElements ?? history.present;

  const selectedElements = React.useMemo(
    () => elements.filter((el) => selectedIds.has(el.id)),
    [elements, selectedIds]
  );

  const designMeta = React.useMemo(
    () => ({
      id: `diagram-${tenant.slug}`,
      name: `${tenant.shortName} Diagram`,
    }),
    [tenant.slug, tenant.shortName]
  );

  const latestPayloadRef = React.useRef<{
    elements: DiagramElement[];
    viewport: TenantDiagramViewport;
    prefs: TenantDiagramPrefs;
  }>({
    elements: history.present,
    viewport,
    prefs: { dark, showGrid },
  });

  latestPayloadRef.current = {
    elements: history.present,
    viewport,
    prefs: { dark, showGrid },
  };

  const showToast = React.useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(""), 2400);
  }, []);

  React.useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Muat kanvas dari Supabase (dengan fallback localStorage per tenant)
  React.useEffect(() => {
    let cancelled = false;
    hasHydratedRef.current = false;
    setReady(false);

    async function hydrate() {
      const localData = readLocalDiagram(tenant.slug);
      let resolvedElements: DiagramElement[] = localData?.elements ?? [];
      let resolvedViewport: TenantDiagramViewport =
        localData?.viewport ?? { ...(DEFAULT_VIEWPORT as TenantDiagramViewport) };
      let resolvedPrefs: TenantDiagramPrefs = localData?.prefs ?? {
        dark: false,
        showGrid: true,
      };
      let loadedFromRemote = false;

      try {
        const remote = await fetchTenantDiagramFromSupabase(tenant.slug);
        if (!cancelled && remote) {
          resolvedElements = remote.elements as DiagramElement[];
          resolvedViewport = remote.viewport;
          resolvedPrefs = remote.prefs;
          loadedFromRemote = true;
          writeLocalDiagram(tenant.slug, {
            title: remote.title,
            elements: resolvedElements,
            viewport: resolvedViewport,
            prefs: resolvedPrefs,
            updatedAt: remote.updatedAt ?? new Date().toISOString(),
          });
        }
      } catch {
        // Fallback otomatis ke data lokal
      }

      if (cancelled) return;

      const elementsSignature = JSON.stringify(resolvedElements);
      // Jika remote kosong tapi ada elemen lokal & Supabase aktif, biarkan signature kosong
      // agar autosave langsung menyinkronkan data lokal ke database.
      const shouldPushLocalToRemote =
        !loadedFromRemote && isSupabaseConfigured() && resolvedElements.length > 0;
      lastSavedSignatureRef.current = shouldPushLocalToRemote ? "" : elementsSignature;

      setDraftElements(null);
      setHistory(createHistory(resolvedElements) as DiagramHistoryState);
      setViewport(resolvedViewport);
      setDark(resolvedPrefs.dark);
      setShowGrid(resolvedPrefs.showGrid);
      setSelectedIds(new Set());
      setSyncState(loadedFromRemote ? "saved" : isSupabaseConfigured() ? "idle" : "local");
      hasHydratedRef.current = true;
      setReady(true);
    }

    void hydrate();
    return () => {
      cancelled = true;
    };
  }, [tenant.slug]);

  const flushActiveScene = React.useCallback(async () => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    if (!hasHydratedRef.current) return;

    const { elements: currentElements, viewport: currentViewport, prefs } =
      latestPayloadRef.current;

    const elementsSignature = JSON.stringify(currentElements);
    if (elementsSignature === lastSavedSignatureRef.current) return;

    // Simpan lokal segera agar tidak pernah hilang saat refresh/offline
    writeLocalDiagram(tenant.slug, {
      title: designMeta.name,
      elements: currentElements,
      viewport: currentViewport,
      prefs,
      updatedAt: new Date().toISOString(),
    });

    if (!isSupabaseConfigured()) {
      lastSavedSignatureRef.current = elementsSignature;
      setSyncState("local");
      return;
    }

    setSyncState("saving");
    try {
      const saved = await saveTenantDiagramToSupabase(tenant.slug, {
        title: designMeta.name,
        elements: currentElements,
        viewport: currentViewport,
        prefs,
      });
      if (saved) {
        lastSavedSignatureRef.current = elementsSignature;
        setSyncState("saved");
      } else {
        setSyncState("local");
      }
    } catch {
      setSyncState("local");
    }
  }, [tenant.slug, designMeta.name]);

  // Debounced autosave HANYA saat committed elements berubah (tambah shape/9 panel, edit teks, geser/ubah/hapus shape)
  // Tidak dipicu oleh pergerakan pan/scroll/zoom canvas (viewport) maupun toggle tampilan
  React.useEffect(() => {
    if (!ready) return;
    const currentSignature = JSON.stringify(history.present);
    if (currentSignature === lastSavedSignatureRef.current) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      void flushActiveScene();
    }, 450);
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [ready, history.present, flushActiveScene]);

  // Flush saat pindah tab / koneksi kembali online / tutup halaman / unmount
  React.useEffect(() => {
    const onHidden = () => {
      if (document.hidden) void flushActiveScene();
    };
    const onPageHide = () => {
      void flushActiveScene();
    };
    const onOnline = () => {
      void flushActiveScene();
    };
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("online", onOnline);
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("online", onOnline);
      document.removeEventListener("visibilitychange", onHidden);
      void flushActiveScene();
    };
  }, [flushActiveScene]);

  const handleElementsLiveChange = React.useCallback((nextElements: DiagramElement[]) => {
    setDraftElements(nextElements);
  }, []);

  const handleCancelLive = React.useCallback(() => {
    setDraftElements(null);
  }, []);

  const handleCommitElements = React.useCallback((nextElements: DiagramElement[]) => {
    setDraftElements(null);
    setHistory((prev) => pushHistory(prev, nextElements) as DiagramHistoryState);
  }, []);

  const handleUndo = React.useCallback(() => {
    setDraftElements(null);
    setHistory((prev) => undoHistory(prev) as DiagramHistoryState);
    setSelectedIds(new Set());
  }, []);

  const handleRedo = React.useCallback(() => {
    setDraftElements(null);
    setHistory((prev) => redoHistory(prev) as DiagramHistoryState);
    setSelectedIds(new Set());
  }, []);

  const applyStylePatch = React.useCallback(
    (sourceElements: DiagramElement[], patch: Partial<DiagramStyle>) =>
      syncBoundArrows(
        sourceElements.map((el) => {
          if (!selectedIds.has(el.id)) return el;
          const updated = { ...el, ...patch } as DiagramElement;
          if (
            (updated.type === "text" || isShapeWithLabel(updated.type)) &&
            typeof updated.text === "string" &&
            updated.text.trim() &&
            (patch.fontSize !== undefined || patch.fontFamily !== undefined)
          ) {
            updated.height = Math.max(
              Number(updated.height ?? 0),
              Number(getRequiredTextBoxHeight(updated))
            );
          }
          return updated;
        })
      ) as DiagramElement[],
    [selectedIds]
  );

  const handleChangeStyle = React.useCallback(
    (patch: Partial<DiagramStyle>) => {
      setStyle((prev) => ({ ...prev, ...patch }));
      if (selectedIds.size === 0) return;
      handleCommitElements(applyStylePatch(elements, patch));
    },
    [elements, selectedIds.size, applyStylePatch, handleCommitElements]
  );

  const handlePreviewStyle = React.useCallback(
    (patch: Partial<DiagramStyle>) => {
      setStyle((prev) => ({ ...prev, ...patch }));
      if (selectedIds.size === 0) return;
      setDraftElements(applyStylePatch(draftRef.current ?? history.present, patch));
    },
    [selectedIds.size, applyStylePatch, history.present]
  );

  const handleCommitPreview = React.useCallback(() => {
    if (draftRef.current) {
      handleCommitElements(draftRef.current);
    }
  }, [handleCommitElements]);

  const handleReorder = React.useCallback(
    (action: string) => {
      if (selectedIds.size === 0) return;
      handleCommitElements(reorderElements(elements, selectedIds, action) as DiagramElement[]);
    },
    [elements, selectedIds, handleCommitElements]
  );

  const handleDuplicateSelected = React.useCallback(() => {
    if (selectedIds.size === 0) return;
    const clones = duplicateElements(elements, selectedIds, 24) as DiagramElement[];
    if (clones.length === 0) return;
    handleCommitElements([...elements, ...clones]);
    setSelectedIds(new Set(clones.map((el) => el.id)));
  }, [elements, selectedIds, handleCommitElements]);

  const handleDeleteSelected = React.useCallback(() => {
    if (selectedIds.size === 0) return;
    handleCommitElements(
      cleanupSingletonGroups(
        syncBoundArrows(elements.filter((el) => !selectedIds.has(el.id)))
      ) as DiagramElement[]
    );
    setSelectedIds(new Set());
  }, [elements, selectedIds, handleCommitElements]);

  const handleGroupSelected = React.useCallback(() => {
    const next = groupElements(elements, selectedIds) as DiagramElement[];
    if (next === elements) return;
    handleCommitElements(next);
    showToast("Objek dikelompokkan");
  }, [elements, selectedIds, handleCommitElements, showToast]);

  const handleUngroupSelected = React.useCallback(() => {
    const next = ungroupElements(elements, selectedIds) as DiagramElement[];
    if (next === elements) return;
    handleCommitElements(next);
    showToast("Grup dilepaskan");
  }, [elements, selectedIds, handleCommitElements, showToast]);

  const handleCopySelectedImage = React.useCallback(async () => {
    if (selectedElements.length === 0) return;
    try {
      await copyElementsAsPng(selectedElements, {
        dark: false,
        withBackground: true,
        scale: 2,
      });
      showToast(
        selectedElements.length > 1
          ? `${selectedElements.length} objek disalin sebagai PNG`
          : "Gambar disalin sebagai PNG"
      );
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Gagal menyalin PNG ke clipboard.";
      setNotice(msg);
    }
  }, [selectedElements, showToast]);

  const handleSaveSelectedPng = React.useCallback(async () => {
    if (selectedElements.length === 0) return;
    try {
      const filename = buildSelectionFilename(designMeta.name, selectedElements);
      await downloadElementsAsPng(selectedElements, filename, {
        dark: false,
        withBackground: true,
        scale: 2,
      });
      showToast(`Tersimpan ${filename}`);
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Gagal menyimpan PNG.";
      setNotice(msg);
    }
  }, [selectedElements, designMeta.name, showToast]);

  const handleClearCanvas = React.useCallback(() => {
    if (elements.length === 0) return;
    setClearConfirmOpen(true);
  }, [elements.length]);

  const handleConfirmClearCanvas = React.useCallback(() => {
    handleCommitElements([]);
    setSelectedIds(new Set());
    setClearConfirmOpen(false);
    showToast("Kanvas dibersihkan");
  }, [handleCommitElements, showToast]);

  const handleGenerateFlow = React.useCallback(
    (
      spec: Record<string, unknown>,
      options: { direction?: string; replaceCanvas?: boolean } = {}
    ) => {
      const existing = options.replaceCanvas ? [] : elements;
      const existingBounds = getSelectionBounds(existing);
      const originX = existingBounds ? Math.round(existingBounds.maxX + 120) : 80;
      const originY = existingBounds ? Math.round(existingBounds.minY) : 80;
      const generated = generateFlowElements(spec, {
        direction: options.direction ?? spec.direction,
        originX,
        originY,
        style,
      }) as DiagramElement[];
      handleCommitElements([...existing, ...generated]);
      setSelectedIds(new Set(generated.map((el) => el.id)));
      setTool("select");
      setFitRequest((v) => v + 1);
    },
    [elements, style, handleCommitElements]
  );

  const handleInsertBlock = React.useCallback(
    (blockId: string, center: { x: number; y: number }) => {
      const created = buildDiagramBlock(blockId, center, style) as DiagramElement[];
      if (created.length === 0) return;
      handleCommitElements([...elements, ...created]);
      setSelectedIds(new Set(created.map((el) => el.id)));
      setTool("select");
    },
    [elements, style, handleCommitElements]
  );

  // Keyboard shortcuts kanvas (hanya aktif saat DiagramView terpasang & tidak fokus di input)
  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (flowDialogOpen || clearConfirmOpen) return;

      const mod = event.metaKey || event.ctrlKey;
      const key = event.key.toLowerCase();

      if (mod && key === "z") {
        event.preventDefault();
        if (event.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if (mod && key === "y") {
        event.preventDefault();
        handleRedo();
        return;
      }
      if (mod && key === "a") {
        event.preventDefault();
        setSelectedIds(new Set(elements.map((el) => el.id)));
        return;
      }
      if (mod && key === "d") {
        event.preventDefault();
        handleDuplicateSelected();
        return;
      }
      if (mod && key === "g") {
        event.preventDefault();
        if (event.shiftKey) handleUngroupSelected();
        else handleGroupSelected();
        return;
      }
      if (mod && event.shiftKey && key === "c") {
        if (selectedIds.size > 0) {
          event.preventDefault();
          void handleCopySelectedImage();
        }
        return;
      }
      if (mod && key === "c") {
        if (selectedIds.size > 0) {
          clipboardRef.current = elements.filter((el) => selectedIds.has(el.id));
        }
        return;
      }
      if (mod && key === "v") {
        if (clipboardRef.current.length > 0) {
          event.preventDefault();
          const sourceIds = new Set(clipboardRef.current.map((el) => el.id));
          const pasted = duplicateElements(
            clipboardRef.current,
            sourceIds,
            28
          ) as DiagramElement[];
          clipboardRef.current = pasted;
          handleCommitElements([...elements, ...pasted]);
          setSelectedIds(new Set(pasted.map((el) => el.id)));
        }
        return;
      }
      if (event.key === "Backspace" || event.key === "Delete") {
        if (selectedIds.size > 0) {
          event.preventDefault();
          handleDeleteSelected();
        }
        return;
      }
      if (event.key === "Escape") {
        setSelectedIds(new Set());
        setTool("select");
        return;
      }
      if (!mod && !event.altKey) {
        if (key === "f") {
          event.preventDefault();
          setFocusMode((prev) => !prev);
          return;
        }
        const matched = (
          TOOLS as Array<{ id: string; shortcut: string; digit?: string }>
        ).find(
          (t) =>
            t.shortcut.toLowerCase() === key || (t.digit && t.digit === key)
        );
        if (matched) setTool(matched.id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    elements,
    selectedIds,
    flowDialogOpen,
    clearConfirmOpen,
    handleUndo,
    handleRedo,
    handleDuplicateSelected,
    handleDeleteSelected,
    handleGroupSelected,
    handleUngroupSelected,
    handleCopySelectedImage,
    handleCommitElements,
  ]);

  if (!ready) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-background text-muted-foreground">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span>Memuat kanvas diagram...</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative flex h-full w-full overflow-hidden select-none ${
        dark ? "bg-[#121216] text-[#f1f3f5]" : "bg-white text-[#1e1e1e]"
      }`}
    >
      <div className="relative flex h-full min-w-0 flex-1">
        {!focusMode && (
          <Toolbar
            tool={tool}
            dark={dark}
            showGrid={showGrid}
            onSelectTool={setTool}
            onToggleGrid={() => setShowGrid((prev) => !prev)}
            onToggleDark={() => setDark((prev) => !prev)}
            onOpenFlowJson={() => setFlowDialogOpen(true)}
            onClearCanvas={handleClearCanvas}
          />
        )}

        {!focusMode && (
          <Inspector
            tool={tool}
            style={style}
            selectedElements={selectedElements}
            dark={dark}
            onChangeStyle={handleChangeStyle}
            onPreviewStyle={handlePreviewStyle}
            onCommitPreview={handleCommitPreview}
          />
        )}

        <CanvasStage
          key={designMeta.id}
          elements={elements}
          viewport={viewport}
          tool={tool}
          style={style}
          selectedIds={selectedIds}
          dark={dark}
          showGrid={showGrid}
          accentColor={tenant.theme.chartPrimary}
          focusMode={focusMode}
          fitRequest={fitRequest}
          canUndo={canUndo(history)}
          canRedo={canRedo(history)}
          onElementsLiveChange={handleElementsLiveChange}
          onCancelLive={handleCancelLive}
          onCommitElements={handleCommitElements}
          onViewportChange={setViewport}
          onSelectedIdsChange={setSelectedIds}
          onToolChange={setTool}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onReorder={handleReorder}
          onDuplicate={handleDuplicateSelected}
          onDelete={handleDeleteSelected}
          onGroup={handleGroupSelected}
          onUngroup={handleUngroupSelected}
          onCopyImage={handleCopySelectedImage}
          onSavePng={handleSaveSelectedPng}
          onInsertBlock={handleInsertBlock}
          onInsertTemplate={(spec: Record<string, unknown>) =>
            handleGenerateFlow(spec, { replaceCanvas: false })
          }
        />

        {/* Indikator status auto-save kecil di pojok kanan atas bawah toolbar */}
        {!focusMode && syncState !== "idle" && (
          <div
            className={`pointer-events-none absolute top-16 right-3 z-10 rounded-lg border px-2 py-0.5 text-[10px] font-medium backdrop-blur ${
              dark
                ? "border-[#32323e] bg-[#1e1e26]/85 text-[#9ca3af]"
                : "border-[#e5e7eb] bg-white/85 text-[#6b7280]"
            }`}
          >
            {syncState === "saving"
              ? "Menyimpan..."
              : syncState === "saved"
              ? "Tersimpan otomatis"
              : "Tersimpan lokal"}
          </div>
        )}
      </div>

      {flowDialogOpen && (
        <FlowJsonDialog
          open
          dark={dark}
          hasExistingElements={elements.length > 0}
          initialFile={null}
          onGenerate={handleGenerateFlow}
          onClose={() => setFlowDialogOpen(false)}
        />
      )}

      {clearConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Konfirmasi bersihkan kanvas"
          onClick={() => setClearConfirmOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className={`w-full max-w-sm rounded-2xl border p-5 shadow-2xl ${
              dark
                ? "border-[#32323e] bg-[#1e1e26] text-[#f1f3f5]"
                : "border-[#e5e7eb] bg-white text-[#1e1e1e]"
            }`}
          >
            <h3 className="m-0 text-base font-semibold">Bersihkan Kanvas?</h3>
            <p
              className={`mt-1.5 mb-5 text-xs leading-relaxed ${
                dark ? "text-[#9ca3af]" : "text-[#6b7280]"
              }`}
            >
              Semua {elements.length} elemen di kanvas saat ini akan dihapus. Anda masih bisa
              mengembalikannya dengan Undo (Ctrl/Cmd+Z).
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setClearConfirmOpen(false)}
                className="h-8 cursor-pointer rounded-lg border border-current/20 bg-transparent px-3 text-xs font-medium text-inherit hover:bg-current/5"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmClearCanvas}
                className="h-8 cursor-pointer rounded-lg border-0 bg-red-600 px-3.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                Bersihkan
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && !notice && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-lg border px-3.5 py-2 text-xs font-medium shadow-lg backdrop-blur ${
            dark
              ? "border-[#32323e] bg-[#1e1e26]/95 text-[#f1f3f5]"
              : "border-[#e5e7eb] bg-[#1e1e26]/92 text-white"
          }`}
        >
          {toast}
        </div>
      )}

      {notice && (
        <div
          role="alert"
          className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-lg bg-amber-100 px-4 py-2 text-xs font-medium text-amber-950 shadow-lg"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            className="cursor-pointer border-0 bg-transparent p-0 text-sm text-amber-950"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
