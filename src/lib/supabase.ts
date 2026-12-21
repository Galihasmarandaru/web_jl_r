import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { resolveTenantSlugFromIdentifier } from "@/lib/knowledgeLoader";
import type {
  B2BPartnerItem,
  CharacterGender,
  CharacterProfileItem,
  ClientBriefItem,
  CsReplyScriptItem,
  GeneratedContentItem,
  GeneratedProductionStatus,
  GeneratedRoomCategory,
  HealthyContentItem,
  ManualContentIdeaItem,
  MomentChecklistItem,
  PlaybookItem,
  PortalFeatureKey,
  PricingPackageItem,
  ProposalItem,
  ProposalPackageRow,
  RentalStoreCatalogItem,
  RentalStoreItem,
  SpiritualContentItem,
  SpiritualProductionStatus,
  SpiritualStoryStatus,
  TalentCreatorItem,
  TenantAssetItem,
  TenantDiagramData,
  TenantDiagramPrefs,
  TenantDiagramViewport,
  TenantSlug,
  ThreadsCopywritingItem,
  ThreadsCopywritingStatus,
  WorkScheduleItem,
} from "@/types/knowledge";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined;

export const isSupabaseConfigured = (): boolean => {
  if (!supabaseUrl || !supabaseAnonKey) return false;
  if (
    supabaseUrl.includes("your-project") ||
    supabaseAnonKey.includes("your-anon-key") ||
    supabaseAnonKey.includes("placeholder")
  ) {
    return false;
  }
  try {
    const url = new URL(supabaseUrl);
    return Boolean(url.protocol && url.host && !url.host.includes("placeholder"));
  } catch {
    return false;
  }
};

const dummyUrl = "https://placeholder-project.supabase.co";
const dummyKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.e30.placeholder";

export const supabase: SupabaseClient = createClient(
  isSupabaseConfigured() ? (supabaseUrl as string) : dummyUrl,
  isSupabaseConfigured() ? (supabaseAnonKey as string) : dummyKey,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);

export type AccountRole = "standard" | "master";

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  tenantSlug: TenantSlug;
  accountRole?: AccountRole;
  extraFeatures?: PortalFeatureKey[];
  isLocalFallback?: boolean;
}

const LOCAL_SESSION_KEY = "white_label_portal_session_v2";

interface SpecialAccountConfig {
  email: string;
  username: string;
  tenantSlug: TenantSlug;
  accountRole: AccountRole;
  extraFeatures: PortalFeatureKey[];
  localFallbackPassword: string;
}

const SPECIAL_ACCOUNTS: Record<string, SpecialAccountConfig> = {
  master_jogjalodge: {
    email: "master_jogjalodge@jogjalodge.local",
    username: "master_jogjalodge",
    tenantSlug: "jogja-lodge",
    accountRole: "master",
    extraFeatures: ["generate-content"],
    localFallbackPassword: "Admin123!",
  },
};

function resolveSpecialAccount(identifier: string): SpecialAccountConfig | null {
  const clean = identifier.trim().toLowerCase();
  if (
    clean === "master_jogjalodge" ||
    clean === "master-jogjalodge" ||
    clean === "masterjogjalodge" ||
    clean === "master_jogjalodge@jogjalodge.local"
  ) {
    return SPECIAL_ACCOUNTS.master_jogjalodge;
  }
  return null;
}

function parseAccountRole(val: unknown): AccountRole {
  return val === "master" ? "master" : "standard";
}

function parseExtraFeatures(val: unknown): PortalFeatureKey[] {
  if (!Array.isArray(val)) return [];
  return val.filter((item): item is PortalFeatureKey => typeof item === "string");
}

const TENANT_DEFAULT_EMAIL: Record<TenantSlug, string> = {
  "jogja-lodge": "jogjalodge@jogjalodge.local",
  "bella-rhema-agnesia": "admin@bellasocial.local",
  "rona-bingkai": "admin@ronabingkai.local",
  mbakb: "admin@mbakb.local",
  "bella-galih": "admin@bellagalih.local",
};

const TENANT_LOCAL_FALLBACK_PASSWORD: Record<TenantSlug, string> = {
  "jogja-lodge": "admin123!",
  "bella-rhema-agnesia": "admin123",
  "rona-bingkai": "admin123",
  mbakb: "admin123",
  "bella-galih": "admin123",
};

const TENANT_DEFAULT_USERNAME: Record<TenantSlug, string> = {
  "jogja-lodge": "jogjalodge",
  "bella-rhema-agnesia": "bella",
  "rona-bingkai": "ronabingkai",
  mbakb: "mbakb",
  "bella-galih": "bellagalih",
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isUuid(id: string): boolean {
  return UUID_REGEX.test(id);
}

export function normalizeLoginIdentifier(
  identifier: string,
  tenantSlug: TenantSlug
): string {
  const trimmed = identifier.trim();
  const special = resolveSpecialAccount(trimmed);
  if (special) {
    return special.email;
  }
  if (!trimmed.includes("@")) {
    return TENANT_DEFAULT_EMAIL[tenantSlug];
  }
  return trimmed;
}

function isValidTenantSlug(val: unknown): val is TenantSlug {
  return (
    val === "jogja-lodge" ||
    val === "bella-rhema-agnesia" ||
    val === "rona-bingkai" ||
    val === "mbakb" ||
    val === "bella-galih"
  );
}

export async function loginWithCredentials(
  identifier: string,
  password: string
): Promise<{
  success: boolean;
  error?: string;
  user?: AuthUser;
  isLocalFallback?: boolean;
}> {
  const trimmedIdentifier = identifier.trim();
  const specialAccount = resolveSpecialAccount(trimmedIdentifier);
  const resolvedSlug =
    specialAccount?.tenantSlug ??
    resolveTenantSlugFromIdentifier(trimmedIdentifier);

  if (!resolvedSlug) {
    return {
      success: false,
      error: "Username atau kata sandi tidak valid.",
    };
  }

  const email = normalizeLoginIdentifier(trimmedIdentifier, resolvedSlug);

  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { success: false, error: error.message };
      }

      if (data?.user) {
        const appMetaSlug = data.user.app_metadata?.tenant_slug;
        const tenantSlug: TenantSlug = isValidTenantSlug(appMetaSlug)
          ? appMetaSlug
          : resolvedSlug;
        const userMetaUsername = data.user.user_metadata?.username;
        const username =
          typeof userMetaUsername === "string" && userMetaUsername
            ? userMetaUsername
            : specialAccount?.username ?? TENANT_DEFAULT_USERNAME[tenantSlug];
        const accountRole = parseAccountRole(data.user.app_metadata?.account_role);
        const extraFeatures = parseExtraFeatures(
          data.user.app_metadata?.extra_features
        );

        const authUser: AuthUser = {
          id: data.user.id,
          email: data.user.email ?? email,
          username,
          tenantSlug,
          accountRole,
          extraFeatures,
          isLocalFallback: false,
        };
        localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(authUser));
        return { success: true, user: authUser, isLocalFallback: false };
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal terhubung ke Supabase Auth";
      return { success: false, error: message };
    }
  }

  if (specialAccount) {
    if (password === specialAccount.localFallbackPassword) {
      const localUser: AuthUser = {
        id: `local-${specialAccount.username}-uid`,
        email: specialAccount.email,
        username: specialAccount.username,
        tenantSlug: specialAccount.tenantSlug,
        accountRole: specialAccount.accountRole,
        extraFeatures: specialAccount.extraFeatures,
        isLocalFallback: true,
      };
      localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(localUser));
      return { success: true, user: localUser, isLocalFallback: true };
    }
    return {
      success: false,
      error: "Username atau kata sandi tidak valid.",
    };
  }

  if (password === TENANT_LOCAL_FALLBACK_PASSWORD[resolvedSlug]) {
    const localUser: AuthUser = {
      id: `local-${resolvedSlug}-uid`,
      email,
      username: TENANT_DEFAULT_USERNAME[resolvedSlug],
      tenantSlug: resolvedSlug,
      accountRole: "standard",
      extraFeatures: [],
      isLocalFallback: true,
    };
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(localUser));
    return { success: true, user: localUser, isLocalFallback: true };
  }

  return {
    success: false,
    error: "Username atau kata sandi tidak valid.",
  };
}

export async function getActiveSession(): Promise<AuthUser | null> {
  if (isSupabaseConfigured()) {
    try {
      const { data } = await supabase.auth.getSession();
      if (!data?.session?.user) {
        localStorage.removeItem(LOCAL_SESSION_KEY);
        return null;
      }

      const u = data.session.user;
      const email = u.email ?? "";
      const appMetaSlug = u.app_metadata?.tenant_slug;
      const resolved = isValidTenantSlug(appMetaSlug)
        ? appMetaSlug
        : resolveTenantSlugFromIdentifier(email);

      if (!resolved) {
        localStorage.removeItem(LOCAL_SESSION_KEY);
        return null;
      }

      const userMetaUsername = u.user_metadata?.username;
      const username =
        typeof userMetaUsername === "string" && userMetaUsername
          ? userMetaUsername
          : TENANT_DEFAULT_USERNAME[resolved];
      const accountRole = parseAccountRole(u.app_metadata?.account_role);
      const extraFeatures = parseExtraFeatures(u.app_metadata?.extra_features);

      const authUser: AuthUser = {
        id: u.id,
        email,
        username,
        tenantSlug: resolved,
        accountRole,
        extraFeatures,
        isLocalFallback: false,
      };
      localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(authUser));
      return authUser;
    } catch {
      return null;
    }
  }

  const raw = localStorage.getItem(LOCAL_SESSION_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as AuthUser;
      if (parsed && isValidTenantSlug(parsed.tenantSlug)) {
        return parsed;
      }
    } catch {
      localStorage.removeItem(LOCAL_SESSION_KEY);
    }
  }

  return null;
}

export async function logoutUser(): Promise<void> {
  localStorage.removeItem(LOCAL_SESSION_KEY);
  if (isSupabaseConfigured()) {
    try {
      await supabase.auth.signOut();
    } catch {
      /* ignore offline signout */
    }
  }
}

export async function fetchEnabledFeaturesFromSupabase(
  tenantSlug: TenantSlug
): Promise<PortalFeatureKey[] | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const { data, error } = await supabase
      .from("brand_profiles")
      .select("enabled_features")
      .eq("slug", tenantSlug)
      .single();

    if (error || !data || !Array.isArray(data.enabled_features)) return null;
    return data.enabled_features as PortalFeatureKey[];
  } catch {
    return null;
  }
}

/* ============================================================================
 * SHARED CRUD HELPERS
 * ========================================================================== */

async function fetchTenantRows(
  table: string,
  tenantSlug: TenantSlug,
  orderBy: { column: string; ascending: boolean }[]
): Promise<Record<string, unknown>[] | null> {
  if (!isSupabaseConfigured()) return null;
  let q = supabase.from(table).select("*").eq("tenant_slug", tenantSlug);
  for (const o of orderBy) {
    q = q.order(o.column, { ascending: o.ascending });
  }
  const { data, error } = await q;
  if (error || !data) {
    throw new Error(error?.message || `Gagal membaca ${table}`);
  }
  return data as Record<string, unknown>[];
}

async function deleteTenantRow(
  table: string,
  tenantSlug: TenantSlug,
  id: string
): Promise<boolean> {
  if (!isSupabaseConfigured()) return true;
  if (!isUuid(id)) return true;
  const { error } = await supabase
    .from(table)
    .delete()
    .eq("id", id)
    .eq("tenant_slug", tenantSlug);
  return !error;
}

/* ============================================================================
 * CONTENT SCHEDULES
 * ========================================================================== */

export async function fetchContentSchedulesFromSupabase(
  tenantSlug: TenantSlug
): Promise<Record<string, number | null> | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const { data, error } = await supabase
      .from("content_schedules")
      .select("publish_date, idea_id")
      .eq("tenant_slug", tenantSlug);

    if (error || !data) return null;

    const map: Record<string, number | null> = {};
    for (const row of data) {
      if (row.publish_date) {
        map[row.publish_date] = row.idea_id ?? null;
      }
    }
    return map;
  } catch {
    return null;
  }
}

export async function upsertContentScheduleToSupabase(
  tenantSlug: TenantSlug,
  publishDate: string,
  ideaId: number | null
): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  try {
    const { error } = await supabase.from("content_schedules").upsert(
      {
        tenant_slug: tenantSlug,
        publish_date: publishDate,
        idea_id: ideaId,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "tenant_slug,publish_date" }
    );
    return !error;
  } catch {
    return false;
  }
}

export async function swapContentSchedulesInSupabase(
  tenantSlug: TenantSlug,
  dateA: string,
  ideaIdA: number | null,
  dateB: string,
  ideaIdB: number | null
): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  try {
    const rows = [
      {
        tenant_slug: tenantSlug,
        publish_date: dateA,
        idea_id: ideaIdA,
        updated_at: new Date().toISOString(),
      },
      {
        tenant_slug: tenantSlug,
        publish_date: dateB,
        idea_id: ideaIdB,
        updated_at: new Date().toISOString(),
      },
    ];
    const { error } = await supabase.from("content_schedules").upsert(rows, {
      onConflict: "tenant_slug,publish_date",
    });
    return !error;
  } catch {
    return false;
  }
}

export async function clearIdeaFromContentSchedulesInSupabase(
  tenantSlug: TenantSlug,
  ideaId: number
): Promise<boolean> {
  if (!isSupabaseConfigured()) return true;
  try {
    const { error } = await supabase
      .from("content_schedules")
      .update({ idea_id: null, updated_at: new Date().toISOString() })
      .eq("tenant_slug", tenantSlug)
      .eq("idea_id", ideaId);
    return !error;
  } catch {
    return false;
  }
}

/* ============================================================================
 * CONTENT IDEAS (MANUAL USER-CREATED IDEAS PER TENANT)
 * ========================================================================== */

function mapManualContentIdeaRow(
  row: Record<string, unknown>
): ManualContentIdeaItem {
  return {
    id: String(row.id),
    tenantSlug: row.tenant_slug as TenantSlug,
    ideaNumber: Number(row.idea_number ?? 1001),
    baseIdeaId:
      row.base_idea_id !== null && row.base_idea_id !== undefined
        ? Number(row.base_idea_id)
        : null,
    targetMonth: row.target_month ? String(row.target_month) : "",
    isDeleted: Boolean(row.is_deleted ?? false),
    title: String(row.title ?? ""),
    platform: row.platform === "tiktok" ? "tiktok" : "instagram",
    format: String(row.format ?? ""),
    pilar: String(row.pilar ?? "Umum"),
    time: String(row.publish_time ?? "19:00 WIB"),
    weekGroup: String(row.week_group ?? "Ide Manual"),
    hook: String(row.hook ?? ""),
    alur: String(row.alur ?? ""),
    cta: String(row.cta ?? ""),
    caption: row.caption ? String(row.caption) : "",
    dasarReport: String(row.dasar_report ?? ""),
    catatan: String(row.catatan ?? ""),
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export async function fetchManualContentIdeasFromSupabase(
  tenantSlug: TenantSlug
): Promise<ManualContentIdeaItem[] | null> {
  const rows = await fetchTenantRows("content_ideas", tenantSlug, [
    { column: "idea_number", ascending: true },
  ]);
  return rows ? rows.map(mapManualContentIdeaRow) : null;
}

export async function upsertManualContentIdeaToSupabase(
  idea: Omit<
    ManualContentIdeaItem,
    "id" | "ideaNumber" | "createdAt" | "updatedAt"
  > & {
    id?: string;
    ideaNumber?: number;
  }
): Promise<ManualContentIdeaItem | null> {
  if (!isSupabaseConfigured()) return null;
  const basePayload = {
    tenant_slug: idea.tenantSlug,
    base_idea_id: idea.baseIdeaId ?? null,
    target_month: (idea.targetMonth ?? "").trim(),
    is_deleted: Boolean(idea.isDeleted ?? false),
    title: idea.title.trim(),
    platform: idea.platform,
    format: idea.format.trim(),
    pilar: idea.pilar.trim() || "Umum",
    publish_time: idea.time.trim() || "19:00 WIB",
    week_group: idea.weekGroup.trim() || "Ide Manual",
    hook: idea.hook.trim(),
    alur: idea.alur.trim(),
    cta: idea.cta.trim(),
    caption: (idea.caption ?? "").trim(),
    dasar_report: idea.dasarReport.trim(),
    catatan: idea.catatan.trim(),
  };

  const runMutation = async (payload: Record<string, unknown>) => {
    const insertPayload: Record<string, unknown> = {
      ...payload,
      ...(idea.ideaNumber !== undefined ? { idea_number: idea.ideaNumber } : {}),
    };

    if (idea.id && isUuid(idea.id)) {
      return supabase
        .from("content_ideas")
        .update(payload)
        .eq("id", idea.id)
        .eq("tenant_slug", idea.tenantSlug)
        .select("*")
        .single();
    }
    if (payload.base_idea_id !== null) {
      return supabase
        .from("content_ideas")
        .upsert(insertPayload, { onConflict: "tenant_slug,base_idea_id" })
        .select("*")
        .single();
    }
    return supabase.from("content_ideas").insert(insertPayload).select("*").single();
  };

  let { data, error } = await runMutation(basePayload);
  if (error && (error.code === "42703" || error.message?.includes("caption"))) {
    const { caption: _ignored, ...legacyPayload } = basePayload;
    void _ignored;
    ({ data, error } = await runMutation(legacyPayload));
  }
  if (error || !data) return null;
  return mapManualContentIdeaRow(data as Record<string, unknown>);
}

export async function deleteManualContentIdeaFromSupabase(
  tenantSlug: TenantSlug,
  id: string
): Promise<boolean> {
  return deleteTenantRow("content_ideas", tenantSlug, id);
}

/* ============================================================================
 * WORK SCHEDULES (Aktivitas & PIC)
 * ========================================================================== */

function mapWorkScheduleRow(row: Record<string, unknown>): WorkScheduleItem {
  return {
    id: String(row.id),
    tenantSlug: row.tenant_slug as TenantSlug,
    workDate: String(row.work_date),
    activity: String(row.activity),
    pic: String(row.pic),
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export async function fetchWorkSchedulesFromSupabase(
  tenantSlug: TenantSlug
): Promise<WorkScheduleItem[] | null> {
  const rows = await fetchTenantRows("work_schedules", tenantSlug, [
    { column: "work_date", ascending: true },
    { column: "created_at", ascending: true },
  ]);
  return rows ? rows.map(mapWorkScheduleRow) : null;
}

export async function insertWorkScheduleToSupabase(
  tenantSlug: TenantSlug,
  workDate: string,
  activity: string,
  pic: string
): Promise<WorkScheduleItem | null> {
  if (!isSupabaseConfigured()) return null;
  const { data, error } = await supabase
    .from("work_schedules")
    .insert({
      tenant_slug: tenantSlug,
      work_date: workDate,
      activity: activity.trim(),
      pic: pic.trim(),
    })
    .select("*")
    .single();
  if (error || !data) return null;
  return mapWorkScheduleRow(data as Record<string, unknown>);
}

export async function updateWorkScheduleInSupabase(
  tenantSlug: TenantSlug,
  id: string,
  updates: { workDate?: string; activity?: string; pic?: string }
): Promise<boolean> {
  if (!isSupabaseConfigured() || !isUuid(id)) return false;
  const payload: Record<string, unknown> = {};
  if (updates.workDate !== undefined) payload.work_date = updates.workDate;
  if (updates.activity !== undefined) payload.activity = updates.activity.trim();
  if (updates.pic !== undefined) payload.pic = updates.pic.trim();

  const { error } = await supabase
    .from("work_schedules")
    .update(payload)
    .eq("id", id)
    .eq("tenant_slug", tenantSlug);
  return !error;
}

export async function deleteWorkScheduleFromSupabase(
  tenantSlug: TenantSlug,
  id: string
): Promise<boolean> {
  return deleteTenantRow("work_schedules", tenantSlug, id);
}

/* ============================================================================
 * CLIENT BRIEFS
 * ========================================================================== */

function mapClientBriefRow(row: Record<string, unknown>): ClientBriefItem {
  return {
    id: String(row.id),
    tenantSlug: row.tenant_slug as TenantSlug,
    clientName: String(row.client_name ?? ""),
    serviceType: String(row.service_type ?? ""),
    eventDate: String(row.event_date ?? ""),
    location: String(row.location ?? ""),
    rundownUrl: String(row.rundown_url ?? ""),
    rundownNotes: String(row.rundown_notes ?? ""),
    songReference: String(row.song_reference ?? ""),
    videoReference: String(row.video_reference ?? ""),
    vipList: String(row.vip_list ?? ""),
    traditionType: String(row.tradition_type ?? "Umum"),
    momentChecklist: Array.isArray(row.moment_checklist)
      ? (row.moment_checklist as MomentChecklistItem[])
      : [],
    fastTransferMethod: String(row.fast_transfer_method ?? "Google Drive"),
    fastTransferStatus:
      (row.fast_transfer_status as ClientBriefItem["fastTransferStatus"]) ?? "Belum",
    revisionCount: Number(row.revision_count ?? 0),
    maxRevisions: Number(row.max_revisions ?? 2),
    status: (row.status as ClientBriefItem["status"]) ?? "Briefing",
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export async function fetchClientBriefsFromSupabase(
  tenantSlug: TenantSlug
): Promise<ClientBriefItem[] | null> {
  const rows = await fetchTenantRows("client_briefs", tenantSlug, [
    { column: "event_date", ascending: false },
  ]);
  return rows ? rows.map(mapClientBriefRow) : null;
}

export async function upsertClientBriefToSupabase(
  brief: Omit<ClientBriefItem, "id" | "createdAt" | "updatedAt"> & { id?: string }
): Promise<ClientBriefItem | null> {
  if (!isSupabaseConfigured()) return null;
  const payload = {
    tenant_slug: brief.tenantSlug,
    client_name: brief.clientName.trim(),
    service_type: brief.serviceType,
    event_date: brief.eventDate,
    location: brief.location.trim(),
    rundown_url: brief.rundownUrl.trim(),
    rundown_notes: brief.rundownNotes.trim(),
    song_reference: brief.songReference.trim(),
    video_reference: brief.videoReference.trim(),
    vip_list: brief.vipList.trim(),
    tradition_type: brief.traditionType,
    moment_checklist: brief.momentChecklist,
    fast_transfer_method: brief.fastTransferMethod,
    fast_transfer_status: brief.fastTransferStatus,
    revision_count: Math.min(brief.revisionCount, brief.maxRevisions),
    max_revisions: brief.maxRevisions,
    status: brief.status,
  };

  const query =
    brief.id && isUuid(brief.id)
      ? supabase
          .from("client_briefs")
          .update(payload)
          .eq("id", brief.id)
          .eq("tenant_slug", brief.tenantSlug)
          .select("*")
          .single()
      : supabase.from("client_briefs").insert(payload).select("*").single();

  const { data, error } = await query;
  if (error || !data) return null;
  return mapClientBriefRow(data as Record<string, unknown>);
}

export async function deleteClientBriefFromSupabase(
  tenantSlug: TenantSlug,
  id: string
): Promise<boolean> {
  return deleteTenantRow("client_briefs", tenantSlug, id);
}

/* ============================================================================
 * PRICING PACKAGES
 * ========================================================================== */

function mapPricingPackageRow(row: Record<string, unknown>): PricingPackageItem {
  return {
    id: String(row.id),
    tenantSlug: row.tenant_slug as TenantSlug,
    packageName: String(row.package_name ?? ""),
    serviceType: String(row.service_type ?? ""),
    durationHours: Number(row.duration_hours ?? 6),
    crewCount: Number(row.crew_count ?? 1),
    deviceRentCost: Number(row.device_rent_cost ?? 0),
    transportCost: Number(row.transport_cost ?? 0),
    crewFeeTotal: Number(row.crew_fee_total ?? 0),
    editingCost: Number(row.editing_cost ?? 0),
    giftCost: Number(row.gift_cost ?? 0),
    marginPct: Number(row.margin_pct ?? 30),
    floorPrice: Number(row.floor_price ?? 0),
    recommendedPrice: Number(row.recommended_price ?? 0),
    notes: String(row.notes ?? ""),
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export async function fetchPricingPackagesFromSupabase(
  tenantSlug: TenantSlug
): Promise<PricingPackageItem[] | null> {
  const rows = await fetchTenantRows("pricing_packages", tenantSlug, [
    { column: "created_at", ascending: false },
  ]);
  return rows ? rows.map(mapPricingPackageRow) : null;
}

export async function upsertPricingPackageToSupabase(
  pkg: Omit<PricingPackageItem, "id" | "createdAt" | "updatedAt"> & { id?: string }
): Promise<PricingPackageItem | null> {
  if (!isSupabaseConfigured()) return null;
  const payload = {
    tenant_slug: pkg.tenantSlug,
    package_name: pkg.packageName.trim(),
    service_type: pkg.serviceType,
    duration_hours: pkg.durationHours,
    crew_count: pkg.crewCount,
    device_rent_cost: pkg.deviceRentCost,
    transport_cost: pkg.transportCost,
    crew_fee_total: pkg.crewFeeTotal,
    editing_cost: pkg.editingCost,
    gift_cost: pkg.giftCost,
    margin_pct: pkg.marginPct,
    floor_price: pkg.floorPrice,
    recommended_price: pkg.recommendedPrice,
    notes: pkg.notes.trim(),
  };

  const query =
    pkg.id && isUuid(pkg.id)
      ? supabase
          .from("pricing_packages")
          .update(payload)
          .eq("id", pkg.id)
          .eq("tenant_slug", pkg.tenantSlug)
          .select("*")
          .single()
      : supabase.from("pricing_packages").insert(payload).select("*").single();

  const { data, error } = await query;
  if (error || !data) return null;
  return mapPricingPackageRow(data as Record<string, unknown>);
}

export async function deletePricingPackageFromSupabase(
  tenantSlug: TenantSlug,
  id: string
): Promise<boolean> {
  return deleteTenantRow("pricing_packages", tenantSlug, id);
}

/* ============================================================================
 * B2B PARTNERS & TALENT CREATORS
 * ========================================================================== */

function mapB2BPartnerRow(row: Record<string, unknown>): B2BPartnerItem {
  return {
    id: String(row.id),
    tenantSlug: row.tenant_slug as TenantSlug,
    partnerName: String(row.partner_name ?? ""),
    category: String(row.category ?? ""),
    contactPerson: String(row.contact_person ?? ""),
    phone: String(row.phone ?? ""),
    proposalStatus:
      (row.proposal_status as B2BPartnerItem["proposalStatus"]) ?? "Belum Dikirim",
    notes: String(row.notes ?? ""),
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export async function fetchB2BPartnersFromSupabase(
  tenantSlug: TenantSlug
): Promise<B2BPartnerItem[] | null> {
  const rows = await fetchTenantRows("b2b_partners", tenantSlug, [
    { column: "created_at", ascending: false },
  ]);
  return rows ? rows.map(mapB2BPartnerRow) : null;
}

export async function upsertB2BPartnerToSupabase(
  partner: Omit<B2BPartnerItem, "id" | "createdAt" | "updatedAt"> & { id?: string }
): Promise<B2BPartnerItem | null> {
  if (!isSupabaseConfigured()) return null;
  const payload = {
    tenant_slug: partner.tenantSlug,
    partner_name: partner.partnerName.trim(),
    category: partner.category,
    contact_person: partner.contactPerson.trim(),
    phone: partner.phone.trim(),
    proposal_status: partner.proposalStatus,
    notes: partner.notes.trim(),
  };

  const query =
    partner.id && isUuid(partner.id)
      ? supabase
          .from("b2b_partners")
          .update(payload)
          .eq("id", partner.id)
          .eq("tenant_slug", partner.tenantSlug)
          .select("*")
          .single()
      : supabase.from("b2b_partners").insert(payload).select("*").single();

  const { data, error } = await query;
  if (error || !data) return null;
  return mapB2BPartnerRow(data as Record<string, unknown>);
}

export async function deleteB2BPartnerFromSupabase(
  tenantSlug: TenantSlug,
  id: string
): Promise<boolean> {
  return deleteTenantRow("b2b_partners", tenantSlug, id);
}

function mapTalentCreatorRow(row: Record<string, unknown>): TalentCreatorItem {
  return {
    id: String(row.id),
    tenantSlug: row.tenant_slug as TenantSlug,
    creatorName: String(row.creator_name ?? ""),
    role: String(row.role ?? ""),
    phone: String(row.phone ?? ""),
    gearOwned: String(row.gear_owned ?? ""),
    qualityStandardPassed: Boolean(row.quality_standard_passed),
    status: (row.status as TalentCreatorItem["status"]) ?? "Aktif",
    notes: String(row.notes ?? ""),
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export async function fetchTalentCreatorsFromSupabase(
  tenantSlug: TenantSlug
): Promise<TalentCreatorItem[] | null> {
  const rows = await fetchTenantRows("talent_creators", tenantSlug, [
    { column: "created_at", ascending: false },
  ]);
  return rows ? rows.map(mapTalentCreatorRow) : null;
}

export async function upsertTalentCreatorToSupabase(
  creator: Omit<TalentCreatorItem, "id" | "createdAt" | "updatedAt"> & { id?: string }
): Promise<TalentCreatorItem | null> {
  if (!isSupabaseConfigured()) return null;
  const payload = {
    tenant_slug: creator.tenantSlug,
    creator_name: creator.creatorName.trim(),
    role: creator.role,
    phone: creator.phone.trim(),
    gear_owned: creator.gearOwned.trim(),
    quality_standard_passed: creator.qualityStandardPassed,
    status: creator.status,
    notes: creator.notes.trim(),
  };

  const query =
    creator.id && isUuid(creator.id)
      ? supabase
          .from("talent_creators")
          .update(payload)
          .eq("id", creator.id)
          .eq("tenant_slug", creator.tenantSlug)
          .select("*")
          .single()
      : supabase.from("talent_creators").insert(payload).select("*").single();

  const { data, error } = await query;
  if (error || !data) return null;
  return mapTalentCreatorRow(data as Record<string, unknown>);
}

export async function deleteTalentCreatorFromSupabase(
  tenantSlug: TenantSlug,
  id: string
): Promise<boolean> {
  return deleteTenantRow("talent_creators", tenantSlug, id);
}

/* ============================================================================
 * FIELD PLAYBOOK ITEMS
 * ========================================================================== */

function mapPlaybookRow(row: Record<string, unknown>): PlaybookItem {
  return {
    id: String(row.id),
    tenantSlug: row.tenant_slug as TenantSlug,
    category: String(row.category ?? ""),
    title: String(row.title ?? ""),
    content: String(row.content ?? ""),
    tags: String(row.tags ?? ""),
    isDefault: false,
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export async function fetchPlaybookItemsFromSupabase(
  tenantSlug: TenantSlug
): Promise<PlaybookItem[] | null> {
  const rows = await fetchTenantRows("field_playbook_items", tenantSlug, [
    { column: "created_at", ascending: false },
  ]);
  return rows ? rows.map(mapPlaybookRow) : null;
}

export async function upsertPlaybookItemToSupabase(
  tenantSlug: TenantSlug,
  item: { id?: string; category: string; title: string; content: string; tags: string }
): Promise<PlaybookItem | null> {
  if (!isSupabaseConfigured()) return null;
  const payload = {
    tenant_slug: tenantSlug,
    category: item.category,
    title: item.title.trim(),
    content: item.content.trim(),
    tags: item.tags.trim(),
  };

  const query =
    item.id && isUuid(item.id)
      ? supabase
          .from("field_playbook_items")
          .update(payload)
          .eq("id", item.id)
          .eq("tenant_slug", tenantSlug)
          .select("*")
          .single()
      : supabase.from("field_playbook_items").insert(payload).select("*").single();

  const { data, error } = await query;
  if (error || !data) return null;
  return mapPlaybookRow(data as Record<string, unknown>);
}

export async function deletePlaybookItemFromSupabase(
  tenantSlug: TenantSlug,
  id: string
): Promise<boolean> {
  return deleteTenantRow("field_playbook_items", tenantSlug, id);
}

/* ============================================================================
 * ASSET INVENTORY & RENTAL STORES
 * ========================================================================== */

function mapRentalStoreRow(row: Record<string, unknown>): RentalStoreItem {
  return {
    id: String(row.id),
    tenantSlug: row.tenant_slug as TenantSlug,
    storeName: String(row.store_name ?? ""),
    phone: String(row.phone ?? ""),
    address: String(row.address ?? ""),
    notes: String(row.notes ?? ""),
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export async function fetchRentalStoresFromSupabase(
  tenantSlug: TenantSlug
): Promise<RentalStoreItem[] | null> {
  const rows = await fetchTenantRows("rental_stores", tenantSlug, [
    { column: "store_name", ascending: true },
  ]);
  return rows ? rows.map(mapRentalStoreRow) : null;
}

export async function upsertRentalStoreToSupabase(
  store: Omit<RentalStoreItem, "id" | "createdAt" | "updatedAt"> & { id?: string }
): Promise<RentalStoreItem | null> {
  if (!isSupabaseConfigured()) return null;
  const payload = {
    tenant_slug: store.tenantSlug,
    store_name: store.storeName.trim(),
    phone: store.phone.trim(),
    address: store.address.trim(),
    notes: store.notes.trim(),
  };

  const query =
    store.id && isUuid(store.id)
      ? supabase
          .from("rental_stores")
          .update(payload)
          .eq("id", store.id)
          .eq("tenant_slug", store.tenantSlug)
          .select("*")
          .single()
      : supabase.from("rental_stores").insert(payload).select("*").single();

  const { data, error } = await query;
  if (error || !data) return null;
  return mapRentalStoreRow(data as Record<string, unknown>);
}

export async function deleteRentalStoreFromSupabase(
  tenantSlug: TenantSlug,
  id: string
): Promise<boolean> {
  return deleteTenantRow("rental_stores", tenantSlug, id);
}

function mapRentalStoreCatalogRow(row: Record<string, unknown>): RentalStoreCatalogItem {
  return {
    id: String(row.id),
    tenantSlug: row.tenant_slug as TenantSlug,
    storeId: String(row.store_id ?? ""),
    itemName: String(row.item_name ?? ""),
    dailyPrice: Number(row.daily_price ?? 0),
    notes: String(row.notes ?? ""),
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export async function fetchRentalStoreItemsFromSupabase(
  tenantSlug: TenantSlug
): Promise<RentalStoreCatalogItem[] | null> {
  const rows = await fetchTenantRows("rental_store_items", tenantSlug, [
    { column: "item_name", ascending: true },
  ]);
  return rows ? rows.map(mapRentalStoreCatalogRow) : null;
}

export async function upsertRentalStoreItemToSupabase(
  item: Omit<RentalStoreCatalogItem, "id" | "createdAt" | "updatedAt"> & { id?: string }
): Promise<RentalStoreCatalogItem | null> {
  if (!isSupabaseConfigured() || !isUuid(item.storeId)) return null;
  const payload = {
    tenant_slug: item.tenantSlug,
    store_id: item.storeId,
    item_name: item.itemName.trim(),
    daily_price: Math.max(0, Math.round(item.dailyPrice)),
    notes: item.notes.trim(),
  };

  const query =
    item.id && isUuid(item.id)
      ? supabase
          .from("rental_store_items")
          .update(payload)
          .eq("id", item.id)
          .eq("tenant_slug", item.tenantSlug)
          .select("*")
          .single()
      : supabase.from("rental_store_items").insert(payload).select("*").single();

  const { data, error } = await query;
  if (error || !data) return null;
  return mapRentalStoreCatalogRow(data as Record<string, unknown>);
}

export async function deleteRentalStoreItemFromSupabase(
  tenantSlug: TenantSlug,
  id: string
): Promise<boolean> {
  return deleteTenantRow("rental_store_items", tenantSlug, id);
}

function mapTenantAssetRow(row: Record<string, unknown>): TenantAssetItem {
  return {
    id: String(row.id),
    tenantSlug: row.tenant_slug as TenantSlug,
    ownershipType: (row.ownership_type as TenantAssetItem["ownershipType"]) ?? "owned",
    assetName: String(row.asset_name ?? ""),
    category: String(row.category ?? "Peralatan"),
    quantity: Number(row.quantity ?? 1),
    assetCondition:
      (row.asset_condition as TenantAssetItem["assetCondition"]) ?? "Baik",
    rentalStoreId: row.rental_store_id ? String(row.rental_store_id) : null,
    rentalStoreItemId: row.rental_store_item_id ? String(row.rental_store_item_id) : null,
    storeNameSnapshot: String(row.store_name_snapshot ?? ""),
    dailyRentalPrice: Number(row.daily_rental_price ?? 0),
    rentalStartDate: row.rental_start_date ? String(row.rental_start_date) : null,
    rentalEndDate: row.rental_end_date ? String(row.rental_end_date) : null,
    rentalDays: Number(row.rental_days ?? 1),
    totalRentalCost: Number(row.total_rental_cost ?? 0),
    rentalStatus:
      (row.rental_status as TenantAssetItem["rentalStatus"]) ?? "Sedang Disewa",
    notes: String(row.notes ?? ""),
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export async function fetchTenantAssetsFromSupabase(
  tenantSlug: TenantSlug
): Promise<TenantAssetItem[] | null> {
  const rows = await fetchTenantRows("tenant_assets", tenantSlug, [
    { column: "created_at", ascending: false },
  ]);
  return rows ? rows.map(mapTenantAssetRow) : null;
}

export async function upsertTenantAssetToSupabase(
  asset: Omit<TenantAssetItem, "id" | "createdAt" | "updatedAt"> & { id?: string }
): Promise<TenantAssetItem | null> {
  if (!isSupabaseConfigured()) return null;
  const payload = {
    tenant_slug: asset.tenantSlug,
    ownership_type: asset.ownershipType,
    asset_name: asset.assetName.trim(),
    category: asset.category,
    quantity: Math.max(1, Math.round(asset.quantity)),
    asset_condition: asset.assetCondition,
    rental_store_id:
      asset.rentalStoreId && isUuid(asset.rentalStoreId) ? asset.rentalStoreId : null,
    rental_store_item_id:
      asset.rentalStoreItemId && isUuid(asset.rentalStoreItemId)
        ? asset.rentalStoreItemId
        : null,
    store_name_snapshot: asset.storeNameSnapshot.trim(),
    daily_rental_price: Math.max(0, Math.round(asset.dailyRentalPrice)),
    rental_start_date: asset.rentalStartDate || null,
    rental_end_date: asset.rentalEndDate || null,
    rental_days: Math.max(1, Math.round(asset.rentalDays)),
    total_rental_cost: Math.max(0, Math.round(asset.totalRentalCost)),
    rental_status: asset.rentalStatus,
    notes: asset.notes.trim(),
  };

  const query =
    asset.id && isUuid(asset.id)
      ? supabase
          .from("tenant_assets")
          .update(payload)
          .eq("id", asset.id)
          .eq("tenant_slug", asset.tenantSlug)
          .select("*")
          .single()
      : supabase.from("tenant_assets").insert(payload).select("*").single();

  const { data, error } = await query;
  if (error || !data) return null;
  return mapTenantAssetRow(data as Record<string, unknown>);
}

export async function deleteTenantAssetFromSupabase(
  tenantSlug: TenantSlug,
  id: string
): Promise<boolean> {
  return deleteTenantRow("tenant_assets", tenantSlug, id);
}

/* ============================================================================
 * PROPOSALS (SPLIT-VIEW PROPOSAL GENERATOR)
 * ========================================================================== */

function mapProposalRow(row: Record<string, unknown>): ProposalItem {
  return {
    id: String(row.id),
    tenantSlug: row.tenant_slug as TenantSlug,
    title: String(row.title ?? ""),
    templateKey: String(row.template_key ?? "client-offer"),
    recipientName: String(row.recipient_name ?? ""),
    recipientRole: String(row.recipient_role ?? ""),
    proposalDate: String(row.proposal_date ?? ""),
    validUntil: row.valid_until ? String(row.valid_until) : null,
    openingLetter: String(row.opening_letter ?? ""),
    highlights: Array.isArray(row.highlights_json)
      ? row.highlights_json.map((item) => String(item))
      : [],
    packages: Array.isArray(row.packages_json)
      ? (row.packages_json as ProposalPackageRow[])
      : [],
    deliverables: String(row.deliverables ?? ""),
    terms: String(row.terms ?? ""),
    closingCta: String(row.closing_cta ?? ""),
    status: (row.status as ProposalItem["status"]) ?? "Draft",
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export async function fetchProposalsFromSupabase(
  tenantSlug: TenantSlug
): Promise<ProposalItem[] | null> {
  const rows = await fetchTenantRows("proposals", tenantSlug, [
    { column: "updated_at", ascending: false },
  ]);
  return rows ? rows.map(mapProposalRow) : null;
}

export async function upsertProposalToSupabase(
  proposal: Omit<ProposalItem, "id" | "createdAt" | "updatedAt"> & { id?: string }
): Promise<ProposalItem | null> {
  if (!isSupabaseConfigured()) return null;
  const payload = {
    tenant_slug: proposal.tenantSlug,
    title: proposal.title.trim(),
    template_key: proposal.templateKey,
    recipient_name: proposal.recipientName.trim(),
    recipient_role: proposal.recipientRole.trim(),
    proposal_date: proposal.proposalDate,
    valid_until: proposal.validUntil || null,
    opening_letter: proposal.openingLetter.trim(),
    highlights_json: proposal.highlights.map((h) => h.trim()).filter(Boolean),
    packages_json: proposal.packages.map((p) => ({
      id: p.id,
      name: p.name.trim(),
      priceLabel: p.priceLabel.trim(),
      description: p.description.trim(),
    })),
    deliverables: proposal.deliverables.trim(),
    terms: proposal.terms.trim(),
    closing_cta: proposal.closingCta.trim(),
    status: proposal.status,
  };

  const query =
    proposal.id && isUuid(proposal.id)
      ? supabase
          .from("proposals")
          .update(payload)
          .eq("id", proposal.id)
          .eq("tenant_slug", proposal.tenantSlug)
          .select("*")
          .single()
      : supabase.from("proposals").insert(payload).select("*").single();

  const { data, error } = await query;
  if (error || !data) return null;
  return mapProposalRow(data as Record<string, unknown>);
}

export async function deleteProposalFromSupabase(
  tenantSlug: TenantSlug,
  id: string
): Promise<boolean> {
  return deleteTenantRow("proposals", tenantSlug, id);
}

/* ============================================================================
 * CS REPLY SCRIPTS (TEMPLATE BALASAN CS COPY-PASTE & EDIT)
 * ========================================================================== */

function mapCsReplyScriptRow(row: Record<string, unknown>): CsReplyScriptItem {
  return {
    id: String(row.id),
    tenantSlug: row.tenant_slug as TenantSlug,
    templateKey: row.template_key ? String(row.template_key) : null,
    category: String(row.category ?? "Umum"),
    title: String(row.title ?? ""),
    body: String(row.body ?? ""),
    sortOrder: Number(row.sort_order ?? 100),
    isDeleted: Boolean(row.is_deleted ?? false),
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export async function fetchCsReplyScriptsFromSupabase(
  tenantSlug: TenantSlug
): Promise<CsReplyScriptItem[] | null> {
  const rows = await fetchTenantRows("cs_reply_scripts", tenantSlug, [
    { column: "sort_order", ascending: true },
    { column: "created_at", ascending: true },
  ]);
  return rows ? rows.map(mapCsReplyScriptRow) : null;
}

export async function upsertCsReplyScriptToSupabase(
  tenantSlug: TenantSlug,
  item: {
    id?: string;
    templateKey?: string | null;
    category: string;
    title: string;
    body: string;
    sortOrder?: number;
    isDeleted?: boolean;
  }
): Promise<CsReplyScriptItem | null> {
  if (!isSupabaseConfigured()) return null;

  const payload = {
    tenant_slug: tenantSlug,
    template_key: item.templateKey || null,
    category: item.category.trim(),
    title: item.title.trim(),
    body: item.body.trim(),
    sort_order: typeof item.sortOrder === "number" ? item.sortOrder : 100,
    is_deleted: Boolean(item.isDeleted ?? false),
  };

  let query;
  if (item.id && isUuid(item.id)) {
    query = supabase
      .from("cs_reply_scripts")
      .update(payload)
      .eq("id", item.id)
      .eq("tenant_slug", tenantSlug)
      .select("*")
      .single();
  } else if (payload.template_key) {
    query = supabase
      .from("cs_reply_scripts")
      .upsert(payload, { onConflict: "tenant_slug,template_key" })
      .select("*")
      .single();
  } else {
    query = supabase.from("cs_reply_scripts").insert(payload).select("*").single();
  }

  const { data, error } = await query;
  if (error || !data) return null;
  return mapCsReplyScriptRow(data as Record<string, unknown>);
}

export async function deleteCsReplyScriptFromSupabase(
  tenantSlug: TenantSlug,
  id: string
): Promise<boolean> {
  return deleteTenantRow("cs_reply_scripts", tenantSlug, id);
}

/* ==========================================================================
 * TENANT DIAGRAMS (SKETCHBOARD CANVAS AUTO-SAVE PER TENANT)
 * ========================================================================== */

function mapTenantDiagramRow(row: Record<string, unknown>): TenantDiagramData {
  const rawViewport =
    row.viewport && typeof row.viewport === "object"
      ? (row.viewport as Record<string, unknown>)
      : {};
  const rawPrefs =
    row.prefs && typeof row.prefs === "object"
      ? (row.prefs as Record<string, unknown>)
      : {};
  return {
    tenantSlug: row.tenant_slug as TenantSlug,
    title: String(row.title ?? "Diagram"),
    elements: Array.isArray(row.elements)
      ? (row.elements as Record<string, unknown>[])
      : [],
    viewport: {
      x: typeof rawViewport.x === "number" ? rawViewport.x : 0,
      y: typeof rawViewport.y === "number" ? rawViewport.y : 0,
      zoom: typeof rawViewport.zoom === "number" ? rawViewport.zoom : 1,
    },
    prefs: {
      dark: Boolean(rawPrefs.dark ?? false),
      showGrid: rawPrefs.showGrid !== undefined ? Boolean(rawPrefs.showGrid) : true,
    },
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export async function fetchTenantDiagramFromSupabase(
  tenantSlug: TenantSlug
): Promise<TenantDiagramData | null> {
  if (!isSupabaseConfigured()) return null;
  const { data, error } = await supabase
    .from("tenant_diagrams")
    .select("*")
    .eq("tenant_slug", tenantSlug)
    .maybeSingle();

  if (error || !data) return null;
  return mapTenantDiagramRow(data as Record<string, unknown>);
}

export async function saveTenantDiagramToSupabase(
  tenantSlug: TenantSlug,
  payload: {
    title?: string;
    elements: Record<string, unknown>[];
    viewport: TenantDiagramViewport;
    prefs: TenantDiagramPrefs;
  }
): Promise<TenantDiagramData | null> {
  if (!isSupabaseConfigured()) return null;
  const { data, error } = await supabase
    .from("tenant_diagrams")
    .upsert(
      {
        tenant_slug: tenantSlug,
        title: (payload.title ?? "Diagram").trim() || "Diagram",
        elements: payload.elements,
        viewport: payload.viewport,
        prefs: payload.prefs,
      },
      { onConflict: "tenant_slug" }
    )
    .select("*")
    .single();

  if (error || !data) return null;
  return mapTenantDiagramRow(data as Record<string, unknown>);
}

/* ============================================================================
 * THREADS COPYWRITINGS (SINGLE POST & UTAS BERANTAI SIAP COPY)
 * ========================================================================== */

const VALID_THREADS_STATUSES: ThreadsCopywritingStatus[] = [
  "Draft",
  "Siap Post",
  "Sudah Dipost",
];

function mapThreadsCopywritingRow(
  row: Record<string, unknown>
): ThreadsCopywritingItem {
  const rawStatus = String(row.status ?? "Draft");
  const status: ThreadsCopywritingStatus = VALID_THREADS_STATUSES.includes(
    rawStatus as ThreadsCopywritingStatus
  )
    ? (rawStatus as ThreadsCopywritingStatus)
    : "Draft";

  const rawPosts = Array.isArray(row.posts)
    ? row.posts.map((p) => String(p ?? "")).filter((p) => p.trim().length > 0)
    : [];

  return {
    id: String(row.id),
    tenantSlug: row.tenant_slug as TenantSlug,
    title: String(row.title ?? ""),
    category: String(row.category ?? "Umum"),
    status,
    posts: rawPosts.length > 0 ? rawPosts : [""],
    notes: String(row.notes ?? ""),
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export async function fetchThreadsCopywritingsFromSupabase(
  tenantSlug: TenantSlug
): Promise<ThreadsCopywritingItem[] | null> {
  const rows = await fetchTenantRows("threads_copywritings", tenantSlug, [
    { column: "updated_at", ascending: false },
    { column: "created_at", ascending: false },
  ]);
  return rows ? rows.map(mapThreadsCopywritingRow) : null;
}

export async function upsertThreadsCopywritingToSupabase(
  tenantSlug: TenantSlug,
  item: {
    id?: string;
    title: string;
    category: string;
    status: ThreadsCopywritingStatus;
    posts: string[];
    notes?: string;
  }
): Promise<ThreadsCopywritingItem | null> {
  if (!isSupabaseConfigured()) return null;

  const cleanedPosts = item.posts
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
  if (cleanedPosts.length === 0) return null;

  const payload = {
    tenant_slug: tenantSlug,
    title: item.title.trim(),
    category: item.category.trim() || "Umum",
    status: item.status,
    posts: cleanedPosts,
    notes: (item.notes ?? "").trim(),
  };

  const query =
    item.id && isUuid(item.id)
      ? supabase
          .from("threads_copywritings")
          .update(payload)
          .eq("id", item.id)
          .eq("tenant_slug", tenantSlug)
          .select("*")
          .single()
      : supabase
          .from("threads_copywritings")
          .insert(payload)
          .select("*")
          .single();

  const { data, error } = await query;
  if (error || !data) return null;
  return mapThreadsCopywritingRow(data as Record<string, unknown>);
}

export async function deleteThreadsCopywritingFromSupabase(
  tenantSlug: TenantSlug,
  id: string
): Promise<boolean> {
  return deleteTenantRow("threads_copywritings", tenantSlug, id);
}

/* ============================================================================
 * SPIRITUAL CONTENTS (STORYBOARD PROMPT + VOICE OVER SIAP BACA)
 * ========================================================================== */

const VALID_SPIRITUAL_STORY_STATUSES: SpiritualStoryStatus[] = [
  "Konsep",
  "Pengalaman Terkonfirmasi",
];

const VALID_SPIRITUAL_PRODUCTION_STATUSES: SpiritualProductionStatus[] = [
  "Draft",
  "Siap Rekam",
  "Sudah Dipost",
];

function mapSpiritualContentRow(
  row: Record<string, unknown>
): SpiritualContentItem {
  const rawStoryStatus = String(row.story_status ?? "Konsep");
  const storyStatus: SpiritualStoryStatus = VALID_SPIRITUAL_STORY_STATUSES.includes(
    rawStoryStatus as SpiritualStoryStatus
  )
    ? (rawStoryStatus as SpiritualStoryStatus)
    : "Konsep";

  const rawProdStatus = String(row.production_status ?? "Draft");
  const productionStatus: SpiritualProductionStatus =
    VALID_SPIRITUAL_PRODUCTION_STATUSES.includes(
      rawProdStatus as SpiritualProductionStatus
    )
      ? (rawProdStatus as SpiritualProductionStatus)
      : "Draft";

  return {
    id: String(row.id),
    tenantSlug: row.tenant_slug as TenantSlug,
    title: String(row.title ?? ""),
    platform: String(row.platform ?? "Facebook"),
    estimatedDuration: String(row.estimated_duration ?? "≤ 30 detik"),
    audienceState: String(row.audience_state ?? ""),
    coreValue: String(row.core_value ?? ""),
    storyStatus,
    productionStatus,
    narrator: String(row.narrator ?? "Galih"),
    bibleReference: String(row.bible_reference ?? ""),
    internalNotes: String(row.internal_notes ?? ""),
    storyboardPrompt: String(row.storyboard_prompt ?? ""),
    row1AnimationPrompt: String(row.row1_animation_prompt ?? ""),
    row2AnimationPrompt: String(row.row2_animation_prompt ?? ""),
    row3AnimationPrompt: String(row.row3_animation_prompt ?? ""),
    voiceoverScript: String(row.voiceover_script ?? ""),
    facebookCaption: String(row.facebook_caption ?? ""),
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export async function fetchSpiritualContentsFromSupabase(
  tenantSlug: TenantSlug
): Promise<SpiritualContentItem[] | null> {
  const rows = await fetchTenantRows("spiritual_contents", tenantSlug, [
    { column: "updated_at", ascending: false },
    { column: "created_at", ascending: false },
  ]);
  return rows ? rows.map(mapSpiritualContentRow) : null;
}

export async function upsertSpiritualContentToSupabase(
  tenantSlug: TenantSlug,
  item: {
    id?: string;
    title: string;
    platform?: string;
    estimatedDuration?: string;
    audienceState?: string;
    coreValue?: string;
    storyStatus: SpiritualStoryStatus;
    productionStatus: SpiritualProductionStatus;
    narrator?: string;
    bibleReference?: string;
    internalNotes?: string;
    storyboardPrompt: string;
    row1AnimationPrompt?: string;
    row2AnimationPrompt?: string;
    row3AnimationPrompt?: string;
    voiceoverScript: string;
    facebookCaption?: string;
  }
): Promise<SpiritualContentItem | null> {
  if (!isSupabaseConfigured()) return null;

  const title = item.title.trim();
  const storyboardPrompt = item.storyboardPrompt.trim();
  const voiceoverScript = item.voiceoverScript.trim();
  if (!title || !storyboardPrompt || !voiceoverScript) return null;

  const payload = {
    tenant_slug: tenantSlug,
    title,
    platform: (item.platform ?? "Facebook").trim() || "Facebook",
    estimated_duration:
      (item.estimatedDuration ?? "≤ 30 detik").trim() || "≤ 30 detik",
    audience_state: (item.audienceState ?? "").trim(),
    core_value: (item.coreValue ?? "").trim(),
    story_status: item.storyStatus,
    production_status: item.productionStatus,
    narrator: (item.narrator ?? "Galih").trim() || "Galih",
    bible_reference: (item.bibleReference ?? "").trim(),
    internal_notes: (item.internalNotes ?? "").trim(),
    storyboard_prompt: storyboardPrompt,
    row1_animation_prompt: (item.row1AnimationPrompt ?? "").trim(),
    row2_animation_prompt: (item.row2AnimationPrompt ?? "").trim(),
    row3_animation_prompt: (item.row3AnimationPrompt ?? "").trim(),
    voiceover_script: voiceoverScript,
    facebook_caption: (item.facebookCaption ?? "").trim(),
  };

  const query =
    item.id && isUuid(item.id)
      ? supabase
          .from("spiritual_contents")
          .update(payload)
          .eq("id", item.id)
          .eq("tenant_slug", tenantSlug)
          .select("*")
          .single()
      : supabase
          .from("spiritual_contents")
          .insert(payload)
          .select("*")
          .single();

  const { data, error } = await query;
  if (error || !data) return null;
  return mapSpiritualContentRow(data as Record<string, unknown>);
}

export async function deleteSpiritualContentFromSupabase(
  tenantSlug: TenantSlug,
  id: string
): Promise<boolean> {
  return deleteTenantRow("spiritual_contents", tenantSlug, id);
}

/* ============================================================================
 * HEALTHY CONTENTS (STORYBOARD 3 BARIS + 3 ROW ANIMASI + VOICE OVER <= 30 DTK)
 * ========================================================================== */

function mapHealthyContentRow(
  row: Record<string, unknown>
): HealthyContentItem {
  const rawStoryStatus = String(row.story_status ?? "Konsep");
  const storyStatus: SpiritualStoryStatus = VALID_SPIRITUAL_STORY_STATUSES.includes(
    rawStoryStatus as SpiritualStoryStatus
  )
    ? (rawStoryStatus as SpiritualStoryStatus)
    : "Konsep";

  const rawProdStatus = String(row.production_status ?? "Draft");
  const productionStatus: SpiritualProductionStatus =
    VALID_SPIRITUAL_PRODUCTION_STATUSES.includes(
      rawProdStatus as SpiritualProductionStatus
    )
      ? (rawProdStatus as SpiritualProductionStatus)
      : "Draft";

  return {
    id: String(row.id),
    tenantSlug: row.tenant_slug as TenantSlug,
    title: String(row.title ?? ""),
    platform: String(row.platform ?? "TikTok / Reels"),
    estimatedDuration: String(row.estimated_duration ?? "≤ 30 detik"),
    audienceState: String(row.audience_state ?? ""),
    coreValue: String(row.core_value ?? ""),
    storyStatus,
    productionStatus,
    narrator: String(row.narrator ?? "Bella"),
    healthReference: String(row.health_reference ?? ""),
    internalNotes: String(row.internal_notes ?? ""),
    storyboardPrompt: String(row.storyboard_prompt ?? ""),
    row1AnimationPrompt: String(row.row1_animation_prompt ?? ""),
    row2AnimationPrompt: String(row.row2_animation_prompt ?? ""),
    row3AnimationPrompt: String(row.row3_animation_prompt ?? ""),
    voiceoverScript: String(row.voiceover_script ?? ""),
    caption: String(row.caption ?? ""),
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export async function fetchHealthyContentsFromSupabase(
  tenantSlug: TenantSlug
): Promise<HealthyContentItem[] | null> {
  const rows = await fetchTenantRows("healthy_contents", tenantSlug, [
    { column: "updated_at", ascending: false },
    { column: "created_at", ascending: false },
  ]);
  return rows ? rows.map(mapHealthyContentRow) : null;
}

export async function upsertHealthyContentToSupabase(
  tenantSlug: TenantSlug,
  item: {
    id?: string;
    title: string;
    platform?: string;
    estimatedDuration?: string;
    audienceState?: string;
    coreValue?: string;
    storyStatus: SpiritualStoryStatus;
    productionStatus: SpiritualProductionStatus;
    narrator?: string;
    healthReference?: string;
    internalNotes?: string;
    storyboardPrompt: string;
    row1AnimationPrompt?: string;
    row2AnimationPrompt?: string;
    row3AnimationPrompt?: string;
    voiceoverScript: string;
    caption?: string;
  }
): Promise<HealthyContentItem | null> {
  if (!isSupabaseConfigured()) return null;

  const title = item.title.trim();
  const storyboardPrompt = item.storyboardPrompt.trim();
  const voiceoverScript = item.voiceoverScript.trim();
  if (!title || !storyboardPrompt || !voiceoverScript) return null;

  const payload = {
    tenant_slug: tenantSlug,
    title,
    platform: (item.platform ?? "TikTok / Reels").trim() || "TikTok / Reels",
    estimated_duration:
      (item.estimatedDuration ?? "≤ 30 detik").trim() || "≤ 30 detik",
    audience_state: (item.audienceState ?? "").trim(),
    core_value: (item.coreValue ?? "").trim(),
    story_status: item.storyStatus,
    production_status: item.productionStatus,
    narrator: (item.narrator ?? "Bella").trim() || "Bella",
    health_reference: (item.healthReference ?? "").trim(),
    internal_notes: (item.internalNotes ?? "").trim(),
    storyboard_prompt: storyboardPrompt,
    row1_animation_prompt: (item.row1AnimationPrompt ?? "").trim(),
    row2_animation_prompt: (item.row2AnimationPrompt ?? "").trim(),
    row3_animation_prompt: (item.row3AnimationPrompt ?? "").trim(),
    voiceover_script: voiceoverScript,
    caption: (item.caption ?? "").trim(),
  };

  const query =
    item.id && isUuid(item.id)
      ? supabase
          .from("healthy_contents")
          .update(payload)
          .eq("id", item.id)
          .eq("tenant_slug", tenantSlug)
          .select("*")
          .single()
      : supabase
          .from("healthy_contents")
          .insert(payload)
          .select("*")
          .single();

  const { data, error } = await query;
  if (error || !data) return null;
  return mapHealthyContentRow(data as Record<string, unknown>);
}

export async function deleteHealthyContentFromSupabase(
  tenantSlug: TenantSlug,
  id: string
): Promise<boolean> {
  return deleteTenantRow("healthy_contents", tenantSlug, id);
}

/* ==========================================================================
 * GENERATED CONTENTS (Storyboard 3 Baris + Google Flow Video + Voice Over)
 * ========================================================================== */

const VALID_GENERATED_ROOM_CATEGORIES: GeneratedRoomCategory[] = [
  "Standard",
  "Deluxe",
  "VIP",
  "Campuran",
];

const VALID_GENERATED_PRODUCTION_STATUSES: GeneratedProductionStatus[] = [
  "Draft",
  "Siap Rekam",
  "Sudah Dipost",
];

function mapGeneratedContentRow(
  row: Record<string, unknown>
): GeneratedContentItem {
  const rawCategory = String(row.room_category ?? "Deluxe");
  const roomCategory: GeneratedRoomCategory =
    VALID_GENERATED_ROOM_CATEGORIES.includes(rawCategory as GeneratedRoomCategory)
      ? (rawCategory as GeneratedRoomCategory)
      : "Deluxe";

  const rawStatus = String(row.production_status ?? "Siap Rekam");
  const productionStatus: GeneratedProductionStatus =
    VALID_GENERATED_PRODUCTION_STATUSES.includes(
      rawStatus as GeneratedProductionStatus
    )
      ? (rawStatus as GeneratedProductionStatus)
      : "Siap Rekam";

  return {
    id: String(row.id),
    tenantSlug: row.tenant_slug as TenantSlug,
    title: String(row.title ?? ""),
    roomCategory,
    platform: String(row.platform ?? "IG Reels / TikTok"),
    estimatedDuration: String(row.estimated_duration ?? "≤ 30 detik"),
    productionStatus,
    narrator: String(row.narrator ?? ""),
    rowLayout: String(row.row_layout ?? "2 + 2 + 2"),
    roomReferenceGuide: String(row.room_reference_guide ?? ""),
    hookSummary: String(row.hook_summary ?? ""),
    storyboardPrompt: String(row.storyboard_prompt ?? ""),
    row1VideoPrompt: String(row.row1_video_prompt ?? ""),
    row2VideoPrompt: String(row.row2_video_prompt ?? ""),
    row3VideoPrompt: String(row.row3_video_prompt ?? ""),
    voiceoverScript: String(row.voiceover_script ?? ""),
    caption: String(row.caption ?? ""),
    internalNotes: String(row.internal_notes ?? ""),
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export async function fetchGeneratedContentsFromSupabase(
  tenantSlug: TenantSlug
): Promise<GeneratedContentItem[] | null> {
  const rows = await fetchTenantRows("generated_contents", tenantSlug, [
    { column: "updated_at", ascending: false },
    { column: "created_at", ascending: false },
  ]);
  return rows ? rows.map(mapGeneratedContentRow) : null;
}

export async function upsertGeneratedContentToSupabase(
  tenantSlug: TenantSlug,
  item: {
    id?: string;
    title: string;
    roomCategory: GeneratedRoomCategory;
    platform?: string;
    estimatedDuration?: string;
    productionStatus: GeneratedProductionStatus;
    narrator?: string;
    rowLayout?: string;
    roomReferenceGuide?: string;
    hookSummary?: string;
    storyboardPrompt: string;
    row1VideoPrompt?: string;
    row2VideoPrompt?: string;
    row3VideoPrompt?: string;
    voiceoverScript: string;
    caption?: string;
    internalNotes?: string;
  }
): Promise<GeneratedContentItem | null> {
  if (!isSupabaseConfigured()) return null;

  const title = item.title.trim();
  const storyboardPrompt = item.storyboardPrompt.trim();
  const voiceoverScript = item.voiceoverScript.trim();
  if (!title || !storyboardPrompt || !voiceoverScript) return null;

  const payload = {
    tenant_slug: tenantSlug,
    title,
    room_category: item.roomCategory,
    platform: (item.platform ?? "IG Reels / TikTok").trim() || "IG Reels / TikTok",
    estimated_duration:
      (item.estimatedDuration ?? "≤ 30 detik").trim() || "≤ 30 detik",
    production_status: item.productionStatus,
    narrator: (item.narrator ?? "").trim(),
    row_layout: (item.rowLayout ?? "2 + 2 + 2").trim() || "2 + 2 + 2",
    room_reference_guide: (item.roomReferenceGuide ?? "").trim(),
    hook_summary: (item.hookSummary ?? "").trim(),
    storyboard_prompt: storyboardPrompt,
    row1_video_prompt: (item.row1VideoPrompt ?? "").trim(),
    row2_video_prompt: (item.row2VideoPrompt ?? "").trim(),
    row3_video_prompt: (item.row3VideoPrompt ?? "").trim(),
    voiceover_script: voiceoverScript,
    caption: (item.caption ?? "").trim(),
    internal_notes: (item.internalNotes ?? "").trim(),
  };

  const query =
    item.id && isUuid(item.id)
      ? supabase
          .from("generated_contents")
          .update(payload)
          .eq("id", item.id)
          .eq("tenant_slug", tenantSlug)
          .select("*")
          .single()
      : supabase
          .from("generated_contents")
          .insert(payload)
          .select("*")
          .single();

  const { data, error } = await query;
  if (error || !data) return null;
  return mapGeneratedContentRow(data as Record<string, unknown>);
}

export async function deleteGeneratedContentFromSupabase(
  tenantSlug: TenantSlug,
  id: string
): Promise<boolean> {
  return deleteTenantRow("generated_contents", tenantSlug, id);
}

/* ==========================================================================
 * CHARACTER PROFILES (Master-Only — 8-Angle Face & Full-Body Dresscode Lock)
 * ========================================================================== */

function mapCharacterProfileRow(
  row: Record<string, unknown>
): CharacterProfileItem {
  const gender: CharacterGender = row.gender === "Pria" ? "Pria" : "Wanita";
  return {
    id: String(row.id),
    tenantSlug: row.tenant_slug as TenantSlug,
    name: String(row.name ?? ""),
    gender,
    ageLabel: String(row.age_label ?? "24 tahun"),
    heightLabel: String(row.height_label ?? (gender === "Pria" ? "174 cm" : "163 cm")),
    faceDescription: String(row.face_description ?? ""),
    hairDescription: String(row.hair_description ?? ""),
    bodyPreset: String(row.body_preset ?? "Proporsional"),
    bodyDescription: String(row.body_description ?? ""),
    dresscodePreset: String(row.dresscode_preset ?? "Smart Casual"),
    dresscodeDescription: String(row.dresscode_description ?? ""),
    head8AnglePrompt: String(row.head_8angle_prompt ?? ""),
    bodyDresscodePrompt: String(row.body_dresscode_prompt ?? ""),
    characterLockSnippet: String(row.character_lock_snippet ?? ""),
    isLockedDefault: Boolean(row.is_locked_default),
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export async function fetchCharacterProfilesFromSupabase(
  tenantSlug: TenantSlug
): Promise<CharacterProfileItem[] | null> {
  const rows = await fetchTenantRows("character_profiles", tenantSlug, [
    { column: "is_locked_default", ascending: false },
    { column: "updated_at", ascending: false },
  ]);
  return rows ? rows.map(mapCharacterProfileRow) : null;
}

export async function upsertCharacterProfileToSupabase(
  tenantSlug: TenantSlug,
  item: {
    id?: string;
    name: string;
    gender: CharacterGender;
    ageLabel: string;
    heightLabel: string;
    faceDescription: string;
    hairDescription: string;
    bodyPreset: string;
    bodyDescription: string;
    dresscodePreset: string;
    dresscodeDescription: string;
    head8AnglePrompt: string;
    bodyDresscodePrompt: string;
    characterLockSnippet: string;
    isLockedDefault?: boolean;
  }
): Promise<CharacterProfileItem | null> {
  if (!isSupabaseConfigured()) return null;

  const name = item.name.trim();
  const head8AnglePrompt = item.head8AnglePrompt.trim();
  const bodyDresscodePrompt = item.bodyDresscodePrompt.trim();
  if (!name || !head8AnglePrompt || !bodyDresscodePrompt) return null;

  if (item.isLockedDefault) {
    await supabase
      .from("character_profiles")
      .update({ is_locked_default: false })
      .eq("tenant_slug", tenantSlug);
  }

  const payload = {
    tenant_slug: tenantSlug,
    name,
    gender: item.gender,
    age_label: item.ageLabel.trim() || "24 tahun",
    height_label:
      item.heightLabel.trim() || (item.gender === "Pria" ? "174 cm" : "163 cm"),
    face_description: item.faceDescription.trim(),
    hair_description: item.hairDescription.trim(),
    body_preset: item.bodyPreset.trim() || "Proporsional",
    body_description: item.bodyDescription.trim(),
    dresscode_preset: item.dresscodePreset.trim() || "Smart Casual",
    dresscode_description: item.dresscodeDescription.trim(),
    head_8angle_prompt: head8AnglePrompt,
    body_dresscode_prompt: bodyDresscodePrompt,
    character_lock_snippet: item.characterLockSnippet.trim(),
    is_locked_default: Boolean(item.isLockedDefault),
  };

  const query =
    item.id && isUuid(item.id)
      ? supabase
          .from("character_profiles")
          .update(payload)
          .eq("id", item.id)
          .eq("tenant_slug", tenantSlug)
          .select("*")
          .single()
      : supabase
          .from("character_profiles")
          .insert(payload)
          .select("*")
          .single();

  const { data, error } = await query;
  if (error || !data) return null;
  return mapCharacterProfileRow(data as Record<string, unknown>);
}

export async function setLockedCharacterProfileInSupabase(
  tenantSlug: TenantSlug,
  id: string
): Promise<boolean> {
  if (!isSupabaseConfigured() || !isUuid(id)) return false;
  const reset = await supabase
    .from("character_profiles")
    .update({ is_locked_default: false })
    .eq("tenant_slug", tenantSlug);
  if (reset.error) return false;

  const lock = await supabase
    .from("character_profiles")
    .update({ is_locked_default: true })
    .eq("tenant_slug", tenantSlug)
    .eq("id", id);
  return !lock.error;
}

export async function deleteCharacterProfileFromSupabase(
  tenantSlug: TenantSlug,
  id: string
): Promise<boolean> {
  return deleteTenantRow("character_profiles", tenantSlug, id);
}
