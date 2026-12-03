import type {
  TenantKnowledgeBundle,
  TenantSlug,
  TenantThemeTokens,
} from "@/types/knowledge";

/**
 * Menentukan direktori /knowledge/<slug> berdasarkan username atau email yang digunakan saat login.
 */
export function resolveTenantSlugFromIdentifier(identifier: string): TenantSlug | null {
  const clean = identifier.trim().toLowerCase();
  if (!clean) return null;

  if (
    clean === "bella" ||
    clean === "bella-rhema-agnesia" ||
    clean === "bellarhemaagnesia" ||
    clean.includes("@bellasocial") ||
    clean.includes("@bellarhemaagnesia") ||
    clean.startsWith("bella@")
  ) {
    return "bella-rhema-agnesia";
  }

  if (
    clean === "bingkairasa" ||
    clean === "bingkai-rasa" ||
    clean === "bingkai_rasa" ||
    clean.includes("@bingkairasa") ||
    clean.startsWith("bingkai")
  ) {
    return "bingkai-rasa";
  }

  if (
    clean === "jogjalodge" ||
    clean === "jogja-lodge" ||
    clean === "jogja_lodge" ||
    clean === "admin" ||
    clean.includes("@jogjalodge")
  ) {
    return "jogja-lodge";
  }

  return null;
}

/**
 * Memuat bundle data (profile, reportData, contentIdeas, defaultScheduleMap, CONTEXT.md)
 * secara dinamis dari direktori /knowledge/<slug> saat user sudah login.
 */
export async function loadTenantKnowledge(
  slug: TenantSlug
): Promise<TenantKnowledgeBundle> {
  switch (slug) {
    case "jogja-lodge": {
      const mod = await import("@knowledge/jogja-lodge/index");
      return mod.KNOWLEDGE_BUNDLE as unknown as TenantKnowledgeBundle;
    }
    case "bella-rhema-agnesia": {
      const mod = await import("@knowledge/bella-rhema-agnesia/index");
      return mod.KNOWLEDGE_BUNDLE as unknown as TenantKnowledgeBundle;
    }
    case "bingkai-rasa": {
      const mod = await import("@knowledge/bingkai-rasa/index");
      return mod.KNOWLEDGE_BUNDLE as unknown as TenantKnowledgeBundle;
    }
  }
}

const WHITE_LABEL_THEME: TenantThemeTokens = {
  background: "240 10% 98%",
  foreground: "240 10% 3.9%",
  card: "0 0% 100%",
  cardForeground: "240 10% 3.9%",
  popover: "0 0% 100%",
  popoverForeground: "240 10% 3.9%",
  primary: "240 5.9% 10%",
  primaryForeground: "0 0% 98%",
  secondary: "240 4.8% 95.9%",
  secondaryForeground: "240 5.9% 10%",
  muted: "240 4.8% 95.9%",
  mutedForeground: "240 3.8% 44%",
  accent: "240 4.8% 95.9%",
  accentForeground: "240 5.9% 10%",
  border: "240 5.9% 90%",
  input: "240 5.9% 90%",
  ring: "240 5.9% 10%",
  chartPrimary: "#18181b",
  chartSecondary: "#71717a",
  chartTertiary: "#a1a1aa",
};

export function applyThemeTokens(theme: TenantThemeTokens): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.style.setProperty("--background", theme.background);
  root.style.setProperty("--foreground", theme.foreground);
  root.style.setProperty("--card", theme.card);
  root.style.setProperty("--card-foreground", theme.cardForeground);
  root.style.setProperty("--popover", theme.popover);
  root.style.setProperty("--popover-foreground", theme.popoverForeground);
  root.style.setProperty("--primary", theme.primary);
  root.style.setProperty("--primary-foreground", theme.primaryForeground);
  root.style.setProperty("--secondary", theme.secondary);
  root.style.setProperty("--secondary-foreground", theme.secondaryForeground);
  root.style.setProperty("--button-primary", theme.buttonPrimary ?? theme.primary);
  root.style.setProperty(
    "--button-primary-foreground",
    theme.buttonPrimaryForeground ?? theme.primaryForeground
  );
  root.style.setProperty("--button-secondary", theme.buttonSecondary ?? theme.secondary);
  root.style.setProperty(
    "--button-secondary-foreground",
    theme.buttonSecondaryForeground ?? theme.secondaryForeground
  );
  root.style.setProperty("--muted", theme.muted);
  root.style.setProperty("--muted-foreground", theme.mutedForeground);
  root.style.setProperty("--accent", theme.accent);
  root.style.setProperty("--accent-foreground", theme.accentForeground);
  root.style.setProperty("--border", theme.border);
  root.style.setProperty("--input", theme.input);
  root.style.setProperty("--ring", theme.ring);
  root.style.setProperty("--chart-primary", theme.chartPrimary);
  root.style.setProperty("--chart-secondary", theme.chartSecondary);
  root.style.setProperty("--chart-tertiary", theme.chartTertiary);
}

export function resetWhiteLabelTheme(): void {
  applyThemeTokens(WHITE_LABEL_THEME);
  if (typeof document !== "undefined") {
    document.title = "Social Media Portal — Laporan Performa & Jadwal Konten Social Media";
  }
}

export function getScheduleStorageKey(slug: TenantSlug): string {
  return `portal_schedule_${slug}_v2`;
}

export function loadTenantSchedule(
  slug: TenantSlug,
  defaultMap: Record<string, number>
): Record<string, number | null> {
  try {
    const raw = localStorage.getItem(getScheduleStorageKey(slug));
    if (!raw) return { ...defaultMap };
    const parsed = JSON.parse(raw) as Record<string, number | null>;
    return { ...defaultMap, ...parsed };
  } catch {
    return { ...defaultMap };
  }
}

export function saveTenantSchedule(
  slug: TenantSlug,
  schedule: Record<string, number | null>
): void {
  try {
    localStorage.setItem(getScheduleStorageKey(slug), JSON.stringify(schedule));
  } catch {
    /* ignore quota errors */
  }
}
