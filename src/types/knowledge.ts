export type TenantSlug =
  | "jogja-lodge"
  | "bella-rhema-agnesia"
  | "rona-bingkai"
  | "mbakb"
  | "bella-galih";

export type PortalFeatureKey =
  | "report"
  | "schedule"
  | "content-ideas"
  | "threads-copywriting"
  | "generate-content"
  | "spiritual-content"
  | "healthy-content"
  | "cs-scripts"
  | "work-schedule"
  | "client-brief"
  | "pricing-calculator"
  | "partners-creators"
  | "field-playbook"
  | "assets-inventory"
  | "proposal-generator"
  | "diagram";

export type CharacterGender = "Wanita" | "Pria";

export interface CharacterProfileItem {
  id: string;
  tenantSlug?: TenantSlug;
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
  isLockedDefault: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type GeneratedRoomCategory =
  | "Standard"
  | "Deluxe"
  | "VIP"
  | "Campuran";

export type GeneratedProductionStatus = "Draft" | "Siap Rekam" | "Sudah Dipost";

export interface GeneratedContentItem {
  id: string;
  tenantSlug?: TenantSlug;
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
  createdAt?: string;
  updatedAt?: string;
}

export type SpiritualStoryStatus = "Konsep" | "Pengalaman Terkonfirmasi";
export type SpiritualProductionStatus = "Draft" | "Siap Rekam" | "Sudah Dipost";

export interface SpiritualContentItem {
  id: string;
  tenantSlug?: TenantSlug;
  title: string;
  platform: string;
  estimatedDuration: string;
  audienceState: string;
  coreValue: string;
  storyStatus: SpiritualStoryStatus;
  productionStatus: SpiritualProductionStatus;
  narrator: string;
  bibleReference: string;
  internalNotes: string;
  storyboardPrompt: string;
  row1AnimationPrompt: string;
  row2AnimationPrompt: string;
  row3AnimationPrompt: string;
  voiceoverScript: string;
  facebookCaption: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface HealthyContentItem {
  id: string;
  tenantSlug?: TenantSlug;
  title: string;
  platform: string;
  estimatedDuration: string;
  audienceState: string;
  coreValue: string;
  storyStatus: SpiritualStoryStatus;
  productionStatus: SpiritualProductionStatus;
  narrator: string;
  healthReference: string;
  internalNotes: string;
  storyboardPrompt: string;
  row1AnimationPrompt: string;
  row2AnimationPrompt: string;
  row3AnimationPrompt: string;
  voiceoverScript: string;
  caption: string;
  createdAt?: string;
  updatedAt?: string;
}

export type ThreadsCopywritingStatus = "Draft" | "Siap Post" | "Sudah Dipost";

export interface ThreadsCopywritingItem {
  id: string;
  tenantSlug?: TenantSlug;
  title: string;
  category: string;
  status: ThreadsCopywritingStatus;
  posts: string[];
  notes: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TenantDiagramViewport {
  x: number;
  y: number;
  zoom: number;
}

export interface TenantDiagramPrefs {
  dark: boolean;
  showGrid: boolean;
}

export interface TenantDiagramData {
  tenantSlug: TenantSlug;
  title: string;
  elements: Record<string, unknown>[];
  viewport: TenantDiagramViewport;
  prefs: TenantDiagramPrefs;
  updatedAt?: string;
}

export interface CsReplyScriptItem {
  id: string;
  tenantSlug?: TenantSlug;
  templateKey?: string | null;
  category: string;
  title: string;
  body: string;
  sortOrder: number;
  isDefault?: boolean;
  isEditedDefault?: boolean;
  isDeleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CsReplyScriptsConfig {
  subtitle?: string;
  categories: string[];
  defaultScripts: {
    templateKey: string;
    category: string;
    title: string;
    body: string;
    sortOrder: number;
  }[];
}

export interface WorkScheduleItem {
  id: string;
  tenantSlug: TenantSlug;
  workDate: string; // YYYY-MM-DD
  activity: string;
  pic: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface MomentChecklistItem {
  id: string;
  label: string;
  checked: boolean;
}

export interface ClientBriefItem {
  id: string;
  tenantSlug: TenantSlug;
  clientName: string;
  serviceType: string;
  eventDate: string;
  location: string;
  rundownUrl: string;
  rundownNotes: string;
  songReference: string;
  videoReference: string;
  vipList: string;
  traditionType: string;
  momentChecklist: MomentChecklistItem[];
  fastTransferMethod: string;
  fastTransferStatus: "Belum" | "Proses" | "Terkirim";
  revisionCount: number;
  maxRevisions: number;
  status: "Briefing" | "Siap Eksekusi" | "Proses Edit" | "Selesai";
  createdAt?: string;
  updatedAt?: string;
}

export interface PricingPackageItem {
  id: string;
  tenantSlug: TenantSlug;
  packageName: string;
  serviceType: string;
  durationHours: number;
  crewCount: number;
  deviceRentCost: number;
  transportCost: number;
  crewFeeTotal: number;
  editingCost: number;
  giftCost: number;
  marginPct: number;
  floorPrice: number;
  recommendedPrice: number;
  notes: string;
  createdAt?: string;
  updatedAt?: string;
}


export interface B2BPartnerItem {
  id: string;
  tenantSlug: TenantSlug;
  partnerName: string;
  category: string;
  contactPerson: string;
  phone: string;
  proposalStatus: "Belum Dikirim" | "Proposal Terkirim" | "Follow Up" | "Mitra Aktif";
  notes: string;
  createdAt?: string;
  updatedAt?: string;
}


export interface TalentCreatorItem {
  id: string;
  tenantSlug: TenantSlug;
  creatorName: string;
  role: string;
  phone: string;
  gearOwned: string;
  qualityStandardPassed: boolean;
  status: "Aktif" | "Cadangan" | "Onboarding";
  notes: string;
  createdAt?: string;
  updatedAt?: string;
}


export interface PlaybookItem {
  id: string;
  tenantSlug?: TenantSlug;
  category: string;
  title: string;
  content: string;
  tags: string;
  isDefault?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface RentalStoreItem {
  id: string;
  tenantSlug: TenantSlug;
  storeName: string;
  phone: string;
  address: string;
  notes: string;
  createdAt?: string;
  updatedAt?: string;
}


export interface RentalStoreCatalogItem {
  id: string;
  tenantSlug: TenantSlug;
  storeId: string;
  itemName: string;
  dailyPrice: number;
  notes: string;
  createdAt?: string;
  updatedAt?: string;
}


export interface TenantAssetItem {
  id: string;
  tenantSlug: TenantSlug;
  ownershipType: "owned" | "rented";
  assetName: string;
  category: string;
  quantity: number;
  assetCondition: "Baik" | "Perlu Perawatan" | "Rusak";
  rentalStoreId: string | null;
  rentalStoreItemId: string | null;
  storeNameSnapshot: string;
  dailyRentalPrice: number;
  rentalStartDate: string | null;
  rentalEndDate: string | null;
  rentalDays: number;
  totalRentalCost: number;
  rentalStatus: "Sedang Disewa" | "Sudah Dikembalikan";
  notes: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProposalPackageRow {
  id: string;
  name: string;
  priceLabel: string;
  description: string;
}

export interface ProposalTemplateConfig {
  key: string;
  label: string;
  badge: string;
  defaultTitle: string;
  recipientLabel: string;
  recipientRolePlaceholder: string;
  openingLetter: string;
  highlights: string[];
  packages: ProposalPackageRow[];
  deliverables: string;
  terms: string;
  closingCta: string;
}

export interface ProposalItem {
  id: string;
  tenantSlug: TenantSlug;
  title: string;
  templateKey: string;
  recipientName: string;
  recipientRole: string;
  proposalDate: string;
  validUntil: string | null;
  openingLetter: string;
  highlights: string[];
  packages: ProposalPackageRow[];
  deliverables: string;
  terms: string;
  closingCta: string;
  status: "Draft" | "Terkirim" | "Disetujui" | "Arsip";
  createdAt?: string;
  updatedAt?: string;
}


export interface PricingDefaultsConfig {
  defaultDurationHours: number;
  defaultCrewCount: number;
  defaultDeviceRent: number;
  defaultTransportCost: number;
  defaultCrewFeePerPerson: number;
  defaultEditingCost: number;
  defaultGiftCost: number;
  defaultMarginPct: number;
  maxRevisions: number;
  deviceRentHint: string;
}

export interface TenantOperationsPlaceholders {
  workActivity: string;
  workPic: string;
  briefClientName: string;
  briefLocation: string;
  briefRundownUrl: string;
  briefRundownNotes: string;
  briefVipList: string;
  pricingPackageName: string;
  pricingPackageNotes: string;
  partnerName: string;
  partnerNotes: string;
  creatorName: string;
  creatorGear: string;
  creatorNotes: string;
  playbookTitle: string;
  playbookContent: string;
  playbookTags: string;
  assetOwnedName: string;
  assetStoreName: string;
  assetStoreItemName: string;
  assetNotes: string;
  proposalTitle: string;
  proposalRecipient: string;
  proposalRecipientRole: string;
}

export interface TenantOperationsConfig {
  featureSubtitles?: Partial<Record<PortalFeatureKey, string>>;
  placeholders?: Partial<TenantOperationsPlaceholders>;
  serviceCategories: string[];
  traditionTypes: string[];
  transferMethods: string[];
  traditionChecklists: Record<string, string[]>;
  pricingDefaults: PricingDefaultsConfig;
  partnerCategories: string[];
  creatorRoles: string[];
  playbookCategories: string[];
  assetCategories?: string[];
  defaultPlaybookItems: PlaybookItem[];
  proposalTemplates?: ProposalTemplateConfig[];
}

export type PeriodKey = string;

export interface DailyVal {
  date: string;
  val: number;
}

export interface DemografiData {
  age_gender: { age: string; Perempuan: number; Laki_laki: number }[];
  cities: { name: string; pct: number }[];
  countries: { name: string; pct: number }[];
}

export interface IGPeriodData {
  available: boolean;
  periodKey: PeriodKey;
  monthTitle: string;
  periodLabel: string;
  tayangan: DailyVal[];
  jangkauan: DailyVal[];
  interaksi: DailyVal[];
  kunjungan: DailyVal[];
  klik: DailyVal[];
  pengikut: DailyVal[];
  pengikutActiveDays: number;
  demografi: DemografiData | null;
  potensial: DemografiData | null;
  allTimeRangeLabel?: string | null;
  trenPemirsa: {
    mengikuti: number;
    mengikutiDeltaLabel: string;
    batalMengikuti: number;
    batalDeltaLabel: string;
    netPengikut: number;
    kontakPesan: number;
    kontakDeltaLabel: string;
    totalPengikut: number;
    periodText: string;
  };
  kontenPopuler: {
    rank: number;
    title: string;
    overlay: string;
    date: string;
    views: number;
    viewsLabel: string;
    likes: number;
    comments: number;
    shares: number;
    pilar: string;
  }[];
  presentFiles: string[];
  missingFiles: { name: string; reason: string }[];
}

export interface TikTokPostItem {
  exportTime: string;
  title: string;
  link: string;
  videoId: string;
  postTime: string;
  likes: number;
  comments: number;
  shares: number;
  views: number;
  isCurrentMonth: boolean;
}

export interface TikTokPeriodData {
  available: boolean;
  periodKey: PeriodKey;
  monthTitle: string;
  periodLabel: string;
  reason?: string;
  overview: {
    date: string;
    views: number;
    profileViews: number;
    likes: number;
    comments: number;
    shares: number;
    interactions: number;
  }[];
  viewers: {
    date: string;
    total: number;
    newViewers: number;
    returning: number;
  }[];
  trafficSource: { source: string; rawName: string; pct: number }[];
  searchQueries: { query: string; pct: number; intent: string }[];
  topPosts: {
    most_views: TikTokPostItem[];
    most_new_viewers: TikTokPostItem[];
    most_likes: TikTokPostItem[];
    new_followers: TikTokPostItem[];
  };
  viewersDemographics: {
    gender: { label: string; pct: number }[];
    age: { age: string; pct: number }[];
    locations: { country: string; pct: number; note: string }[];
  };
  competitorsAndInterests: {
    creators: { name: string; followers: string; category: string; highlight: boolean }[];
    posts: { rank: number; creator: string; title: string; views: string; highlight: boolean }[];
  };
  followersHistory: { date: string; followers: number; diff: number }[];
  followersGender: { gender: string; pct: number }[];
  followersTerritories: { code: string; pct: number }[];
  followersActivity: {
    dateRange: string;
    hourlyAvg: { hour: string; avgActive: number }[];
  };
  presentFiles: string[];
  missingFiles: { name: string; reason: string }[];
}

export interface ReportPayload {
  defaultPeriod: PeriodKey;
  periods: { key: PeriodKey; label: string; sub: string; hasIG: boolean; hasTT: boolean }[];
  instagram: Record<PeriodKey, IGPeriodData>;
  tiktok: Record<PeriodKey, TikTokPeriodData>;
}

export type ContentIdea = {
  id: number;
  title: string;
  defaultDate: string; // YYYY-MM-DD
  defaultDayName: string;
  targetMonth?: string; // YYYY-MM
  time: string;
  platform: "instagram" | "tiktok";
  format: string;
  pilar: string;
  weekGroup: string;
  hook: string;
  alur: string;
  cta: string;
  caption?: string;
  dasarReport: string;
  catatan?: string;
  isManual?: boolean;
  isEditedDefault?: boolean;
  baseIdeaId?: number | null;
  remoteId?: string;
};

export interface ManualContentIdeaItem {
  id: string;
  tenantSlug: TenantSlug;
  ideaNumber: number;
  baseIdeaId?: number | null;
  targetMonth?: string; // YYYY-MM
  isDeleted?: boolean;
  title: string;
  platform: "instagram" | "tiktok";
  format: string;
  pilar: string;
  time: string;
  weekGroup: string;
  hook: string;
  alur: string;
  cta: string;
  caption?: string;
  dasarReport: string;
  catatan: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface BrandColorSwatch {
  name: string;
  hex: string;
  role: string;
}

export interface TenantThemeTokens {
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  buttonPrimary?: string;
  buttonPrimaryForeground?: string;
  buttonSecondary?: string;
  buttonSecondaryForeground?: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  border: string;
  input: string;
  ring: string;
  chartPrimary: string;
  chartSecondary: string;
  chartTertiary: string;
}

export interface PlatformEngagementRateInfo {
  rate: number | null;
  basisLabel: string;
  periodLabel?: string;
}

export interface TenantEngagementRateConfig {
  instagram: PlatformEngagementRateInfo;
  tiktok: PlatformEngagementRateInfo;
}

export interface TenantProfile {
  slug: TenantSlug;
  name: string;
  shortName: string;
  badge: string;
  description: string;
  initials: string;
  logoUrl?: string;
  logoFullUrl?: string;
  logoIsSolid?: boolean;
  version: string;
  defaultUsername: string;
  emailDomain: string;
  instagramHandle: string;
  tiktokHandle: string;
  instagramInsightsUrl: string;
  tiktokAnalyticsUrl: string;
  engagementRate?: TenantEngagementRateConfig;
  scheduleDefaultYear: number;
  scheduleDefaultMonth: number; // 0-indexed (10 = November)
  scheduleActiveLabel: string;
  enabledFeatures: PortalFeatureKey[];
  palette: BrandColorSwatch[];
  theme: TenantThemeTokens;
}

export interface TenantKnowledgeBundle {
  profile: TenantProfile;
  reportData: ReportPayload;
  contentIdeas: ContentIdea[];
  defaultScheduleMap: Record<string, number>;
  operationsData?: TenantOperationsConfig;
  csReplyConfig?: CsReplyScriptsConfig;
  contextMd: string;
}
