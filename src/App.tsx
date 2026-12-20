import * as React from "react";
import {
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import {
  Activity,
  BarChart3,
  BookOpen,
  Briefcase,
  Calculator,
  Calendar,
  CalendarDays,
  Check,
  ChevronsUpDown,
  Clapperboard,
  ClipboardList,
  Compass,
  ExternalLink,
  FileText,
  Handshake,
  Lightbulb,
  Loader2,
  LogOut,
  MessageSquareText,
  Package,
  Printer,
  Shapes,
  User,
} from "lucide-react";
import { SiInstagram, SiThreads, SiTiktok } from "react-icons/si";
import { AssetsInventoryView } from "@/components/AssetsInventoryView";
import { ClientBriefView } from "@/components/ClientBriefView";
import { ContentIdeasManagerView } from "@/components/ContentIdeasManagerView";
import { ContentScheduleView } from "@/components/ContentScheduleView";
import { CsScriptsView } from "@/components/CsScriptsView";
import { DiagramView } from "@/components/DiagramView";
import { FieldPlaybookView } from "@/components/FieldPlaybookView";
import { GenerateContentView } from "@/components/GenerateContentView";
import { InstagramTab } from "@/components/InstagramTab";
import { LoginPage } from "@/components/LoginPage";
import { PartnersCreatorsView } from "@/components/PartnersCreatorsView";
import { PricingCalculatorView } from "@/components/PricingCalculatorView";
import { ProposalGeneratorView } from "@/components/ProposalGeneratorView";
import { EngagementRateOverview } from "@/components/ReportShared";
import {
  HealthyContentView,
  SpiritualContentView,
} from "@/components/SpiritualContentView";
import { ThreadsCopywritingView } from "@/components/ThreadsCopywritingView";
import { TikTokTab } from "@/components/TikTokTab";
import { WorkScheduleView } from "@/components/WorkScheduleView";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Sidebar,
  SidebarCloseButton,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  applyThemeTokens,
  loadTenantKnowledge,
  resetWhiteLabelTheme,
} from "@/lib/knowledgeLoader";
import {
  type AuthUser,
  fetchEnabledFeaturesFromSupabase,
  getActiveSession,
  logoutUser,
} from "@/lib/supabase";
import { cn } from "@/lib/utils";
import type {
  PeriodKey,
  PortalFeatureKey,
  TenantKnowledgeBundle,
} from "@/types/knowledge";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarController,
  LineController,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Filler,
  Tooltip,
  Legend
);

type PlatformKey = "instagram" | "tiktok";

const HEADER_VIEW_META: Record<
  Exclude<PortalFeatureKey, "report" | "schedule">,
  { group: string; title: string; badge?: string }
> = {
  "content-ideas": {
    group: "Konten Social Media",
    title: "Kelola Ide Konten",
  },
  "threads-copywriting": {
    group: "Konten Social Media",
    title: "Copywriting Threads",
  },
  "generate-content": {
    group: "Konten Social Media",
    title: "Generate Konten",
    badge: "Storyboard · Flow · VO",
  },
  "spiritual-content": {
    group: "Konten Social Media",
    title: "Konten Spiritual",
    badge: "Storyboard & VO",
  },
  "healthy-content": {
    group: "Konten Social Media",
    title: "Konten Healthy",
    badge: "Storyboard & VO",
  },
  "cs-scripts": {
    group: "Operasional & Layanan",
    title: "Script Balasan CS",
  },
  "work-schedule": {
    group: "Operasional & Layanan",
    title: "Jadwal Kerja",
    badge: "Aktivitas & PIC",
  },
  "client-brief": {
    group: "Operasional & Layanan",
    title: "Brief Klien & Momen",
  },
  "pricing-calculator": {
    group: "Operasional & Layanan",
    title: "Kalkulator HPP & Harga",
  },
  "partners-creators": {
    group: "Operasional & Layanan",
    title: "Mitra & Kreator",
  },
  "field-playbook": {
    group: "Operasional & Layanan",
    title: "Panduan Lapangan",
  },
  "assets-inventory": {
    group: "Operasional & Layanan",
    title: "Aset & Sewa Alat",
  },
  "proposal-generator": {
    group: "Operasional & Layanan",
    title: "Generate Proposal",
  },
  diagram: {
    group: "Operasional & Layanan",
    title: "Diagram",
  },
};

const OPERATIONAL_FEATURES: PortalFeatureKey[] = [
  "cs-scripts",
  "work-schedule",
  "client-brief",
  "pricing-calculator",
  "partners-creators",
  "field-playbook",
  "assets-inventory",
  "proposal-generator",
  "diagram",
];

export function App() {
  const [currentUser, setCurrentUser] = React.useState<AuthUser | null>(null);
  const [isSessionLoading, setIsSessionLoading] = React.useState<boolean>(true);
  const [knowledge, setKnowledge] = React.useState<TenantKnowledgeBundle | null>(null);
  const [isKnowledgeLoading, setIsKnowledgeLoading] = React.useState<boolean>(false);

  const [periodKey, setPeriodKey] = React.useState<PeriodKey>("");
  const [platform, setPlatform] = React.useState<PlatformKey>("instagram");
  const [activeView, setActiveView] = React.useState<PortalFeatureKey>("report");
  const [platformOpen, setPlatformOpen] = React.useState(false);
  const [periodOpen, setPeriodOpen] = React.useState(false);
  const [userMenuOpen, setUserMenuOpen] = React.useState(false);

  React.useEffect(() => {
    let mounted = true;
    getActiveSession().then((user) => {
      if (mounted) {
        setCurrentUser(user);
        setIsSessionLoading(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Saat pengguna berhasil login, muat data secara dinamis dari /knowledge/<tenantSlug>
  React.useEffect(() => {
    if (!currentUser) {
      setKnowledge(null);
      resetWhiteLabelTheme();
      return;
    }

    let mounted = true;
    setIsKnowledgeLoading(true);

    Promise.all([
      loadTenantKnowledge(currentUser.tenantSlug),
      fetchEnabledFeaturesFromSupabase(currentUser.tenantSlug).catch(() => null),
    ])
      .then(([bundle, remoteFeatures]) => {
        if (!mounted) return;
        const userExtraFeatures = currentUser.extraFeatures ?? [];
        const isMasterAccount = currentUser.accountRole === "master";

        const rawCombined: PortalFeatureKey[] = Array.from(
          new Set<PortalFeatureKey>([
            ...bundle.profile.enabledFeatures,
            ...(remoteFeatures && remoteFeatures.length > 0 ? remoteFeatures : []),
            ...userExtraFeatures,
          ])
        );

        // Fitur 'generate-content' khusus akun master — cegah tampil pada akun reguler
        const baseMerged: PortalFeatureKey[] = isMasterAccount
          ? rawCombined
          : rawCombined.filter((f) => f !== "generate-content");

        const withContentIdeas: PortalFeatureKey[] =
          baseMerged.includes("schedule") && !baseMerged.includes("content-ideas")
            ? [...baseMerged, "content-ideas"]
            : baseMerged;

        const mergedFeatures: PortalFeatureKey[] = !withContentIdeas.includes(
          "threads-copywriting"
        )
          ? [...withContentIdeas, "threads-copywriting"]
          : withContentIdeas;

        const resolvedBundle: TenantKnowledgeBundle = {
          ...bundle,
          profile: {
            ...bundle.profile,
            enabledFeatures: mergedFeatures,
          },
        };

        const defaultPeriod =
          resolvedBundle.reportData.defaultPeriod ||
          resolvedBundle.reportData.periods[0]?.key ||
          "";
        const hasIGDefault = Boolean(
          defaultPeriod && resolvedBundle.reportData.instagram[defaultPeriod]?.available
        );
        const hasTTDefault = Boolean(
          defaultPeriod && resolvedBundle.reportData.tiktok[defaultPeriod]?.available
        );

        setKnowledge(resolvedBundle);
        setPeriodKey(defaultPeriod);
        if (!hasIGDefault && hasTTDefault) {
          setPlatform("tiktok");
        } else if (hasIGDefault && !hasTTDefault) {
          setPlatform("instagram");
        }
        const firstFeature = resolvedBundle.profile.enabledFeatures[0] ?? "report";
        setActiveView((prev) =>
          resolvedBundle.profile.enabledFeatures.includes(prev) ? prev : firstFeature
        );
        applyThemeTokens(resolvedBundle.profile.theme);
        document.title = `${resolvedBundle.profile.name} — Laporan Performa Media Sosial & Corong Konversi`;
      })
      .finally(() => {
        if (mounted) {
          setIsKnowledgeLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [currentUser]);

  const handleLogout = async () => {
    await logoutUser();
    setCurrentUser(null);
    setKnowledge(null);
    setPeriodKey("");
    setPlatform("instagram");
    resetWhiteLabelTheme();
  };

  if (isSessionLoading || (currentUser && (isKnowledgeLoading || !knowledge))) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-background text-foreground gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="text-xs text-muted-foreground font-medium animate-pulse">
          {currentUser ? "Memuat halaman..." : "Memeriksa sesi login..."}
        </span>
      </div>
    );
  }

  if (!currentUser || !knowledge) {
    return <LoginPage onLoginSuccess={(user) => setCurrentUser(user)} />;
  }

  const {
    profile: tenant,
    reportData,
    contentIdeas,
    defaultScheduleMap,
    operationsData,
    csReplyConfig,
  } = knowledge;

  const effectivePeriodKey =
    periodKey && (reportData.instagram[periodKey] || reportData.tiktok[periodKey])
      ? periodKey
      : reportData.defaultPeriod || reportData.periods[0]?.key || "";

  const igData = effectivePeriodKey ? reportData.instagram[effectivePeriodKey] : undefined;
  const ttData = effectivePeriodKey ? reportData.tiktok[effectivePeriodKey] : undefined;
  const activePeriodData = platform === "instagram" ? igData : ttData;

  const activePeriodMeta =
    reportData.periods.find((p) => p.key === effectivePeriodKey) ?? reportData.periods[0];

  const platformOptions: {
    key: PlatformKey;
    label: string;
    handle: string;
    available: boolean;
    icon: React.ReactNode;
  }[] = [
    {
      key: "instagram",
      label: "Instagram",
      handle: tenant.instagramHandle,
      available: Boolean(igData?.available),
      icon: <SiInstagram className="h-4 w-4 text-[#E4405F] shrink-0" />,
    },
    {
      key: "tiktok",
      label: "TikTok",
      handle: tenant.tiktokHandle,
      available: Boolean(ttData?.available),
      icon: <SiTiktok className="h-4 w-4 text-zinc-900 shrink-0" />,
    },
  ];

  const activePlatformMeta =
    platformOptions.find((p) => p.key === platform) ?? platformOptions[0];

  return (
    <SidebarProvider defaultOpen={true}>
      {/* SHADCN SIDEBAR */}
      <Sidebar collapsible="offcanvas" className="no-print">
        {/* SIDEBAR HEADER: DYNAMIC BRAND LOGO / INITIALS & NAME */}
        <SidebarHeader className="p-4 border-b border-border bg-card">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              {tenant.logoUrl ? (
                tenant.logoIsSolid ? (
                  <div className="h-10 w-10 rounded-xl border border-primary/20 overflow-hidden shrink-0 shadow-2xs">
                    <img
                      src={tenant.logoUrl}
                      alt={tenant.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="h-10 w-10 px-2 rounded-xl border border-border bg-muted/40 flex items-center justify-center shrink-0">
                    <img
                      src={tenant.logoUrl}
                      alt={tenant.name}
                      className="h-7 w-auto object-contain"
                    />
                  </div>
                )
              ) : (
                <div className="h-10 w-10 rounded-xl border border-primary/20 bg-primary/10 text-primary flex items-center justify-center shrink-0 font-extrabold text-sm shadow-2xs">
                  {tenant.initials}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="text-sm font-extrabold tracking-tight text-foreground truncate">
                  {tenant.shortName}
                </div>
                <Badge variant="brand" className="text-[9px] px-1.5 py-0 mt-0.5 font-bold">
                  {tenant.badge}
                </Badge>
              </div>
            </div>
            <SidebarCloseButton className="shrink-0" />
          </div>
        </SidebarHeader>

        {/* SIDEBAR CONTENT: GROUPED NAVIGATION MENU FOR ALL ACCOUNTS */}
        <SidebarContent className="p-2.5 gap-2">
          {/* GROUP 1: ANALITIK */}
          {tenant.enabledFeatures.includes("report") && (
            <SidebarGroup>
              <SidebarGroupLabel className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-2 mb-0.5">
                Analitik
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      isActive={activeView === "report"}
                      onClick={() => setActiveView("report")}
                      className="h-11 px-3 font-semibold cursor-pointer"
                    >
                      <BarChart3 className="h-4 w-4 shrink-0 text-primary" />
                      <div className="flex flex-col text-left min-w-0">
                        <span className="text-xs sm:text-sm font-bold truncate">
                          Laporan Analisis
                        </span>
                        <span className="text-[10px] text-muted-foreground font-normal truncate">
                          Corong konversi IG &amp; TikTok
                        </span>
                      </div>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )}

          {/* GROUP 2: KONTEN SOCIAL MEDIA */}
          {(tenant.enabledFeatures.includes("schedule") ||
            tenant.enabledFeatures.includes("content-ideas") ||
            tenant.enabledFeatures.includes("threads-copywriting") ||
            tenant.enabledFeatures.includes("generate-content") ||
            tenant.enabledFeatures.includes("spiritual-content") ||
            tenant.enabledFeatures.includes("healthy-content")) && (
            <SidebarGroup>
              <SidebarGroupLabel className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-2 mb-0.5">
                Konten Social Media
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {/* MENU: JADWAL POSTING */}
                  {tenant.enabledFeatures.includes("schedule") && (
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        isActive={activeView === "schedule"}
                        onClick={() => setActiveView("schedule")}
                        className="h-11 px-3 font-semibold cursor-pointer"
                      >
                        <CalendarDays className="h-4 w-4 shrink-0 text-primary" />
                        <div className="flex flex-col text-left min-w-0">
                          <span className="text-xs sm:text-sm font-bold truncate">
                            Jadwal Posting
                          </span>
                          <span className="text-[10px] text-muted-foreground font-normal truncate">
                            Kalender Publikasi
                          </span>
                        </div>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )}

                  {/* MENU: KELOLA IDE KONTEN */}
                  {(tenant.enabledFeatures.includes("content-ideas") ||
                    tenant.enabledFeatures.includes("schedule")) && (
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        isActive={activeView === "content-ideas"}
                        onClick={() => setActiveView("content-ideas")}
                        className="h-11 px-3 font-semibold cursor-pointer"
                      >
                        <Lightbulb className="h-4 w-4 shrink-0 text-primary" />
                        <div className="flex flex-col text-left min-w-0">
                          <span className="text-xs sm:text-sm font-bold truncate">
                            Kelola Ide Konten
                          </span>
                          <span className="text-[10px] text-muted-foreground font-normal truncate">
                            Tambah, Detail, Edit &amp; Hapus
                          </span>
                        </div>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )}

                  {/* MENU: COPYWRITING THREADS */}
                  {tenant.enabledFeatures.includes("threads-copywriting") && (
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        isActive={activeView === "threads-copywriting"}
                        onClick={() => setActiveView("threads-copywriting")}
                        className="h-11 px-3 font-semibold cursor-pointer"
                      >
                        <SiThreads className="h-4 w-4 shrink-0 text-primary" />
                        <div className="flex flex-col text-left min-w-0">
                          <span className="text-xs sm:text-sm font-bold truncate">
                            Copywriting Threads
                          </span>
                          <span className="text-[10px] text-muted-foreground font-normal truncate">
                            Single Post &amp; Utas Siap Copy
                          </span>
                        </div>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )}

                  {/* MENU: GENERATE KONTEN (STORYBOARD, GOOGLE FLOW & VO) */}
                  {tenant.enabledFeatures.includes("generate-content") && (
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        isActive={activeView === "generate-content"}
                        onClick={() => setActiveView("generate-content")}
                        className="h-11 px-3 font-semibold cursor-pointer"
                      >
                        <Clapperboard className="h-4 w-4 shrink-0 text-primary" />
                        <div className="flex flex-col text-left min-w-0">
                          <span className="text-xs sm:text-sm font-bold truncate">
                            Generate Konten
                          </span>
                          <span className="text-[10px] text-muted-foreground font-normal truncate">
                            Storyboard, Google Flow &amp; VO
                          </span>
                        </div>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )}

                  {/* MENU: KONTEN SPIRITUAL (STORYBOARD & VOICE OVER) */}
                  {tenant.enabledFeatures.includes("spiritual-content") && (
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        isActive={activeView === "spiritual-content"}
                        onClick={() => setActiveView("spiritual-content")}
                        className="h-11 px-3 font-semibold cursor-pointer"
                      >
                        <BookOpen className="h-4 w-4 shrink-0 text-primary" />
                        <div className="flex flex-col text-left min-w-0">
                          <span className="text-xs sm:text-sm font-bold truncate">
                            Konten Spiritual
                          </span>
                          <span className="text-[10px] text-muted-foreground font-normal truncate">
                            Storyboard &amp; Voice Over Siap Copy
                          </span>
                        </div>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )}

                  {/* MENU: KONTEN HEALTHY (STORYBOARD & VOICE OVER) */}
                  {tenant.enabledFeatures.includes("healthy-content") && (
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        isActive={activeView === "healthy-content"}
                        onClick={() => setActiveView("healthy-content")}
                        className="h-11 px-3 font-semibold cursor-pointer"
                      >
                        <Activity className="h-4 w-4 shrink-0 text-primary" />
                        <div className="flex flex-col text-left min-w-0">
                          <span className="text-xs sm:text-sm font-bold truncate">
                            Konten Healthy
                          </span>
                          <span className="text-[10px] text-muted-foreground font-normal truncate">
                            Storyboard &amp; Voice Over Siap Copy
                          </span>
                        </div>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )}

          {/* GROUP 3: OPERASIONAL & LAYANAN (ONLY SHOWN WHEN ACCOUNT HAS EXTRA FEATURES) */}
          {OPERATIONAL_FEATURES.some((f) => tenant.enabledFeatures.includes(f)) && (
            <SidebarGroup>
              <SidebarGroupLabel className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-2 mb-0.5">
                Operasional &amp; Layanan
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {/* MENU: SCRIPT BALASAN CS */}
                  {tenant.enabledFeatures.includes("cs-scripts") && (
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        isActive={activeView === "cs-scripts"}
                        onClick={() => setActiveView("cs-scripts")}
                        className="h-11 px-3 font-semibold cursor-pointer"
                      >
                        <MessageSquareText className="h-4 w-4 shrink-0 text-primary" />
                        <div className="flex flex-col text-left min-w-0">
                          <span className="text-xs sm:text-sm font-bold truncate">
                            Script Balasan CS
                          </span>
                          <span className="text-[10px] text-muted-foreground font-normal truncate">
                            {csReplyConfig?.subtitle ?? "Template Copy-Paste & Edit"}
                          </span>
                        </div>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )}

                  {/* MENU: JADWAL KERJA */}
                  {tenant.enabledFeatures.includes("work-schedule") && (
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        isActive={activeView === "work-schedule"}
                        onClick={() => setActiveView("work-schedule")}
                        className="h-11 px-3 font-semibold cursor-pointer"
                      >
                        <Briefcase className="h-4 w-4 shrink-0 text-primary" />
                        <div className="flex flex-col text-left min-w-0">
                          <span className="text-xs sm:text-sm font-bold truncate">
                            Jadwal Kerja
                          </span>
                          <span className="text-[10px] text-muted-foreground font-normal truncate">
                            Aktivitas &amp; PIC
                          </span>
                        </div>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )}

                  {/* MENU: BRIEF KLIEN & MOMEN */}
                  {tenant.enabledFeatures.includes("client-brief") && (
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        isActive={activeView === "client-brief"}
                        onClick={() => setActiveView("client-brief")}
                        className="h-11 px-3 font-semibold cursor-pointer"
                      >
                        <ClipboardList className="h-4 w-4 shrink-0 text-primary" />
                        <div className="flex flex-col text-left min-w-0">
                          <span className="text-xs sm:text-sm font-bold truncate">
                            Brief Klien &amp; Momen
                          </span>
                          <span className="text-[10px] text-muted-foreground font-normal truncate">
                            Rundown, Transfer &amp; Revisi
                          </span>
                        </div>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )}

                  {/* MENU: KALKULATOR HPP & HARGA */}
                  {tenant.enabledFeatures.includes("pricing-calculator") && (
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        isActive={activeView === "pricing-calculator"}
                        onClick={() => setActiveView("pricing-calculator")}
                        className="h-11 px-3 font-semibold cursor-pointer"
                      >
                        <Calculator className="h-4 w-4 shrink-0 text-primary" />
                        <div className="flex flex-col text-left min-w-0">
                          <span className="text-xs sm:text-sm font-bold truncate">
                            Kalkulator HPP &amp; Harga
                          </span>
                          <span className="text-[10px] text-muted-foreground font-normal truncate">
                            Floor Price &amp; Margin Paket
                          </span>
                        </div>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )}

                  {/* MENU: MITRA & KREATOR */}
                  {tenant.enabledFeatures.includes("partners-creators") && (
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        isActive={activeView === "partners-creators"}
                        onClick={() => setActiveView("partners-creators")}
                        className="h-11 px-3 font-semibold cursor-pointer"
                      >
                        <Handshake className="h-4 w-4 shrink-0 text-primary" />
                        <div className="flex flex-col text-left min-w-0">
                          <span className="text-xs sm:text-sm font-bold truncate">
                            Mitra &amp; Kreator
                          </span>
                          <span className="text-[10px] text-muted-foreground font-normal truncate">
                            {operationsData?.featureSubtitles?.["partners-creators"] ??
                              "Daftar Mitra & Tim"}
                          </span>
                        </div>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )}

                  {/* MENU: PANDUAN LAPANGAN */}
                  {tenant.enabledFeatures.includes("field-playbook") && (
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        isActive={activeView === "field-playbook"}
                        onClick={() => setActiveView("field-playbook")}
                        className="h-11 px-3 font-semibold cursor-pointer"
                      >
                        <Compass className="h-4 w-4 shrink-0 text-primary" />
                        <div className="flex flex-col text-left min-w-0">
                          <span className="text-xs sm:text-sm font-bold truncate">
                            Panduan Lapangan
                          </span>
                          <span className="text-[10px] text-muted-foreground font-normal truncate">
                            {operationsData?.featureSubtitles?.["field-playbook"] ??
                              "SOP & Referensi"}
                          </span>
                        </div>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )}

                  {/* MENU: ASET & SEWA ALAT */}
                  {tenant.enabledFeatures.includes("assets-inventory") && (
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        isActive={activeView === "assets-inventory"}
                        onClick={() => setActiveView("assets-inventory")}
                        className="h-11 px-3 font-semibold cursor-pointer"
                      >
                        <Package className="h-4 w-4 shrink-0 text-primary" />
                        <div className="flex flex-col text-left min-w-0">
                          <span className="text-xs sm:text-sm font-bold truncate">
                            Aset &amp; Sewa Alat
                          </span>
                          <span className="text-[10px] text-muted-foreground font-normal truncate">
                            {operationsData?.featureSubtitles?.["assets-inventory"] ??
                              "Dimiliki, Sewa & Toko"}
                          </span>
                        </div>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )}

                  {/* MENU: GENERATE PROPOSAL */}
                  {tenant.enabledFeatures.includes("proposal-generator") && (
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        isActive={activeView === "proposal-generator"}
                        onClick={() => setActiveView("proposal-generator")}
                        className="h-11 px-3 font-semibold cursor-pointer"
                      >
                        <FileText className="h-4 w-4 shrink-0 text-primary" />
                        <div className="flex flex-col text-left min-w-0">
                          <span className="text-xs sm:text-sm font-bold truncate">
                            Generate Proposal
                          </span>
                          <span className="text-[10px] text-muted-foreground font-normal truncate">
                            {operationsData?.featureSubtitles?.["proposal-generator"] ??
                              "Editor & Live Preview"}
                          </span>
                        </div>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )}

                  {/* MENU: DIAGRAM */}
                  {tenant.enabledFeatures.includes("diagram") && (
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        isActive={activeView === "diagram"}
                        onClick={() => setActiveView("diagram")}
                        className="h-11 px-3 font-semibold cursor-pointer"
                      >
                        <Shapes className="h-4 w-4 shrink-0 text-primary" />
                        <div className="flex flex-col text-left min-w-0">
                          <span className="text-xs sm:text-sm font-bold truncate">
                            Diagram
                          </span>
                          <span className="text-[10px] text-muted-foreground font-normal truncate">
                            {operationsData?.featureSubtitles?.diagram ??
                              "Kanvas & Shape"}
                          </span>
                        </div>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )}
        </SidebarContent>

        {/* SIDEBAR FOOTER */}
        <SidebarFooter className="p-3 border-t border-border mt-auto bg-card text-[11px] text-muted-foreground">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {tenant.logoUrl && (
                <img
                  src={tenant.logoUrl}
                  alt=""
                  aria-hidden="true"
                  className={cn(
                    "h-4 w-4 shrink-0 rounded-sm",
                    tenant.logoIsSolid ? "object-cover" : "object-contain"
                  )}
                />
              )}
              <span className="font-medium truncate">{tenant.name}</span>
            </div>
            <span className="font-bold text-foreground shrink-0">{tenant.version}</span>
          </div>
        </SidebarFooter>
      </Sidebar>

      {/* MAIN INSET CONTENT */}
      <SidebarInset className="min-w-0 flex flex-col bg-background">
        {/* SLIM, TIDY TOP HEADER */}
        <header className="sticky top-0 z-30 flex min-h-14 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-card/95 backdrop-blur-xs px-3 py-2 sm:px-6 no-print">
          {/* LEFT: SIDEBAR TOGGLE + BREADCRUMB CONTEXT */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <SidebarTrigger className="shrink-0" />
            <div className="h-4 w-px bg-border hidden sm:block shrink-0" />
            <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm min-w-0">
              {activeView === "report" ? (
                <>
                  <span className="text-muted-foreground hidden md:inline truncate">
                    Laporan Analisis
                  </span>
                  <span className="text-muted-foreground hidden md:inline">/</span>
                  <span className="font-bold text-foreground capitalize flex items-center gap-1.5 shrink-0">
                    {platform === "instagram" ? (
                      <SiInstagram className="h-3.5 w-3.5 text-[#E4405F]" />
                    ) : (
                      <SiTiktok className="h-3.5 w-3.5 text-zinc-900" />
                    )}
                    <span className="hidden xs:inline sm:inline">{activePlatformMeta.label}</span>
                  </span>
                  <Badge
                    variant="secondary"
                    className="text-[10px] px-1.5 py-0 font-medium truncate max-w-[115px] sm:max-w-none"
                  >
                    {activePeriodData?.monthTitle ?? activePeriodMeta?.label ?? "Belum Ada Periode"}
                  </Badge>
                </>
              ) : activeView === "schedule" ? (
                <>
                  <span className="text-muted-foreground hidden md:inline truncate">
                    Konten Social Media
                  </span>
                  <span className="text-muted-foreground hidden md:inline">/</span>
                  <span className="font-bold text-foreground truncate">Jadwal Posting</span>
                  <Badge variant="brand" className="text-[10px] px-1.5 py-0 font-medium shrink-0 hidden sm:inline-flex">
                    {tenant.scheduleActiveLabel}
                  </Badge>
                </>
              ) : (
                <>
                  <span className="text-muted-foreground hidden md:inline truncate">
                    {HEADER_VIEW_META[activeView].group}
                  </span>
                  <span className="text-muted-foreground hidden md:inline">/</span>
                  <span className="font-bold text-foreground truncate">
                    {HEADER_VIEW_META[activeView].title}
                  </span>
                  {HEADER_VIEW_META[activeView].badge && (
                    <Badge
                      variant="brand"
                      className="text-[10px] px-1.5 py-0 font-medium shrink-0 hidden sm:inline-flex"
                    >
                      {HEADER_VIEW_META[activeView].badge}
                    </Badge>
                  )}
                </>
              )}
            </div>
          </div>

          {/* RIGHT: PLATFORM POPOVER + PERIOD POPOVER + PRINT + USER */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {activeView === "report" && (
              <>
                {/* POPOVER 1: PLATFORM SELECTOR */}
                <Popover open={platformOpen} onOpenChange={setPlatformOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={platformOpen}
                      className="h-8 sm:h-9 px-2 sm:px-3 justify-between gap-1.5 sm:gap-2 bg-card hover:bg-muted/60 border-border text-xs sm:text-sm font-medium cursor-pointer"
                    >
                      <span className="flex items-center gap-1.5 sm:gap-2">
                        {platform === "instagram" ? (
                          <SiInstagram className="h-3.5 w-3.5 text-[#E4405F] shrink-0" />
                        ) : (
                          <SiTiktok className="h-3.5 w-3.5 text-zinc-900 shrink-0" />
                        )}
                        <span className="text-muted-foreground hidden lg:inline">
                          Platform:
                        </span>
                        <span className="font-bold text-foreground">
                          {activePlatformMeta.label}
                        </span>
                        {!activePlatformMeta.available && (
                          <Badge
                            variant="secondary"
                            className="text-[9px] px-1 py-0 font-medium hidden sm:inline"
                          >
                            Kosong
                          </Badge>
                        )}
                      </span>
                      <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground shrink-0 opacity-70" />
                    </Button>
                  </PopoverTrigger>

                  <PopoverContent align="end" className="w-72 p-2">
                    <div className="px-2.5 py-1.5 border-b border-border mb-1">
                      <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Pilih Platform
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        Periode aktif: {activePeriodData?.monthTitle ?? "Belum Ada Data"}
                      </div>
                    </div>

                    <div className="space-y-1">
                      {platformOptions.map((item) => {
                        const isSelected = item.key === platform;
                        return (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() => {
                              setPlatform(item.key);
                              setPlatformOpen(false);
                            }}
                            className={cn(
                              "w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer",
                              isSelected
                                ? "bg-accent text-accent-foreground"
                                : "hover:bg-muted/70 text-foreground"
                            )}
                          >
                            <div className="flex items-center gap-2.5">
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-card">
                                {item.icon}
                              </div>
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs sm:text-sm font-bold">
                                    {item.label}
                                  </span>
                                  <span className="text-[11px] text-muted-foreground">
                                    {item.handle}
                                  </span>
                                </div>
                                <div className="pt-0.5">
                                  <Badge
                                    variant={item.available ? "success" : "secondary"}
                                    className="text-[10px] px-1.5 py-0"
                                  >
                                    {item.available
                                      ? "Data Tersedia"
                                      : "Kosong di periode ini"}
                                  </Badge>
                                </div>
                              </div>
                            </div>

                            <div
                              className={cn(
                                "flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                                isSelected ? "bg-primary text-white" : "text-transparent"
                              )}
                            >
                              <Check className="h-3 w-3" />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </PopoverContent>
                </Popover>

                {/* POPOVER 2: PERIOD SELECTOR */}
                {reportData.periods.length > 0 && (
                  <Popover open={periodOpen} onOpenChange={setPeriodOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={periodOpen}
                        className="h-8 sm:h-9 px-2 sm:px-3 justify-between gap-1.5 sm:gap-2 bg-card hover:bg-muted/60 border-border text-xs sm:text-sm font-medium cursor-pointer"
                      >
                        <span className="flex items-center gap-1.5 sm:gap-2">
                          <Calendar className="h-3.5 w-3.5 text-primary shrink-0" />
                          <span className="text-muted-foreground hidden lg:inline">
                            Periode:
                          </span>
                          <span className="font-bold text-foreground truncate max-w-[85px] sm:max-w-none">
                            {activePeriodMeta?.label ?? "Pilih Periode"}
                          </span>
                        </span>
                        <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground shrink-0 opacity-70" />
                      </Button>
                    </PopoverTrigger>

                    <PopoverContent align="end" className="w-80 p-2">
                      <div className="px-2.5 py-1.5 border-b border-border mb-1">
                        <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          Pilih Periode Laporan
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          Mengatur data untuk Instagram &amp; TikTok
                        </div>
                      </div>

                      <div className="space-y-1">
                        {reportData.periods.map((p) => {
                          const isSelected = p.key === periodKey;
                          return (
                            <button
                              key={p.key}
                              type="button"
                              onClick={() => {
                                setPeriodKey(p.key);
                                if (platform === "instagram" && !p.hasIG && p.hasTT) {
                                  setPlatform("tiktok");
                                } else if (platform === "tiktok" && !p.hasTT && p.hasIG) {
                                  setPlatform("instagram");
                                }
                                setPeriodOpen(false);
                              }}
                              className={cn(
                                "w-full flex items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer",
                                isSelected
                                  ? "bg-accent text-accent-foreground"
                                  : "hover:bg-muted/70 text-foreground"
                              )}
                            >
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs sm:text-sm font-bold">
                                    {p.label}
                                  </span>
                                  {p.key === reportData.defaultPeriod && (
                                    <Badge
                                      variant="brand"
                                      className="text-[10px] px-1.5 py-0"
                                    >
                                      Terbaru
                                    </Badge>
                                  )}
                                </div>
                                <div className="text-[11px] text-muted-foreground">
                                  {p.sub}
                                </div>
                                <div className="flex items-center gap-1.5 pt-0.5">
                                  <Badge
                                    variant={p.hasIG ? "success" : "secondary"}
                                    className="text-[10px] px-1.5 py-0 gap-1"
                                  >
                                    <SiInstagram className="h-2.5 w-2.5" />{" "}
                                    {p.hasIG ? "IG Tersedia" : "IG Kosong"}
                                  </Badge>
                                  <Badge
                                    variant={p.hasTT ? "success" : "secondary"}
                                    className="text-[10px] px-1.5 py-0 gap-1"
                                  >
                                    <SiTiktok className="h-2.5 w-2.5" />{" "}
                                    {p.hasTT ? "TikTok Tersedia" : "TikTok Kosong"}
                                  </Badge>
                                </div>
                              </div>

                              <div
                                className={cn(
                                  "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                                  isSelected
                                    ? "bg-primary text-white"
                                    : "text-transparent"
                                )}
                              >
                                <Check className="h-3 w-3" />
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </PopoverContent>
                  </Popover>
                )}
              </>
            )}

            {/* PRINT PDF BUTTON */}
            {activeView !== "diagram" && (
              <Button
                size="sm"
                onClick={() => window.print()}
                className="h-8 sm:h-9 px-2.5 sm:px-3 text-xs gap-1.5 cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Cetak PDF</span>
              </Button>
            )}

            {/* USER PROFILE POPOVER & LOGOUT */}
            <Popover open={userMenuOpen} onOpenChange={setUserMenuOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  aria-label={`Akun ${currentUser.username}`}
                  className="h-8 w-8 p-0 sm:h-9 sm:w-auto sm:px-2.5 gap-1.5 sm:gap-2 bg-card hover:bg-muted/60 border-border text-xs sm:text-sm font-medium cursor-pointer shrink-0"
                >
                  {tenant.logoUrl ? (
                    <div
                      className={cn(
                        "h-5 w-5 rounded-full border border-border overflow-hidden flex items-center justify-center shrink-0",
                        !tenant.logoIsSolid && "bg-muted p-0.5"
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
                    <div className="h-5 w-5 rounded-full bg-muted border border-border flex items-center justify-center text-foreground shrink-0">
                      <User className="h-3 w-3" />
                    </div>
                  )}
                  <span className="hidden sm:inline font-bold text-foreground truncate">
                    {currentUser.username}
                  </span>
                  <ChevronsUpDown className="h-3 w-3 text-muted-foreground opacity-60 shrink-0 hidden sm:inline" />
                </Button>
              </PopoverTrigger>

              <PopoverContent align="end" className="w-64 p-3 space-y-3">
                <div className="flex items-center gap-2.5 pb-2.5 border-b border-border">
                  {tenant.logoUrl ? (
                    <div
                      className={cn(
                        "h-10 w-10 rounded-xl border border-border overflow-hidden flex items-center justify-center shrink-0 shadow-2xs",
                        !tenant.logoIsSolid && "bg-muted p-1.5"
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
                    <div className="h-10 w-10 rounded-full bg-muted border border-border flex items-center justify-center text-foreground shrink-0 shadow-2xs">
                      <User className="h-5 w-5" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-foreground text-sm truncate">
                      {tenant.name}
                    </div>
                    <div className="text-[11px] text-muted-foreground truncate">
                      {currentUser.email}
                    </div>
                  </div>
                </div>

                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    setUserMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full h-8 text-xs font-semibold gap-1.5 cursor-pointer shadow-xs"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Keluar</span>
                </Button>
              </PopoverContent>
            </Popover>
          </div>
        </header>

        {/* MAIN BODY CONTAINER */}
        <main
          className={
            activeView === "diagram"
              ? "relative flex-1 w-full h-[calc(100dvh-3.5rem)] overflow-hidden"
              : "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 pb-12 flex-1 w-full"
          }
        >
          {(() => {
            switch (activeView) {
              case "diagram":
                return <DiagramView tenant={tenant} />;
              case "work-schedule":
                return (
                  <WorkScheduleView
                    tenant={tenant}
                    operationsConfig={operationsData}
                  />
                );
              case "client-brief":
                return (
                  <ClientBriefView
                    tenant={tenant}
                    operationsConfig={operationsData}
                  />
                );
              case "pricing-calculator":
                return (
                  <PricingCalculatorView
                    tenant={tenant}
                    operationsConfig={operationsData}
                  />
                );
              case "partners-creators":
                return (
                  <PartnersCreatorsView
                    tenant={tenant}
                    operationsConfig={operationsData}
                  />
                );
              case "field-playbook":
                return (
                  <FieldPlaybookView
                    tenant={tenant}
                    operationsConfig={operationsData}
                  />
                );
              case "assets-inventory":
                return (
                  <AssetsInventoryView
                    tenant={tenant}
                    operationsConfig={operationsData}
                  />
                );
              case "proposal-generator":
                return (
                  <ProposalGeneratorView
                    tenant={tenant}
                    operationsConfig={operationsData}
                  />
                );
              case "content-ideas":
                return (
                  <ContentIdeasManagerView
                    tenant={tenant}
                    contentIdeas={contentIdeas}
                    defaultScheduleMap={defaultScheduleMap}
                  />
                );
              case "threads-copywriting":
                return <ThreadsCopywritingView tenant={tenant} />;
              case "generate-content":
                return tenant.enabledFeatures.includes("generate-content") ? (
                  <GenerateContentView tenant={tenant} />
                ) : null;
              case "spiritual-content":
                return <SpiritualContentView tenant={tenant} />;
              case "healthy-content":
                return <HealthyContentView tenant={tenant} />;
              case "cs-scripts":
                return (
                  <CsScriptsView
                    tenant={tenant}
                    csReplyConfig={csReplyConfig}
                  />
                );
              case "schedule":
                return (
                  <ContentScheduleView
                    tenant={tenant}
                    contentIdeas={contentIdeas}
                    defaultScheduleMap={defaultScheduleMap}
                    onBackToReport={() => setActiveView("report")}
                  />
                );
              case "report":
              default:
                return (
                  <>
                    <EngagementRateOverview
                      tenant={tenant}
                      reportData={reportData}
                      periodKey={effectivePeriodKey}
                      activePlatform={platform}
                      onSelectPlatform={setPlatform}
                    />
                    {platform === "instagram" ? (
                      <InstagramTab
                        periodKey={effectivePeriodKey}
                        reportData={reportData}
                        tenant={tenant}
                        onSwitchPlatform={setPlatform}
                      />
                    ) : (
                      <TikTokTab
                        periodKey={effectivePeriodKey}
                        onSwitchPeriod={setPeriodKey}
                        onSwitchPlatform={setPlatform}
                        reportData={reportData}
                        tenant={tenant}
                      />
                    )}
                  </>
                );
            }
          })()}
        </main>

        {/* FOOTER */}
        {activeView !== "diagram" && (
        <footer className="border-t border-border bg-card py-5 mt-auto no-print">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              {tenant.logoUrl && (
                <img
                  src={tenant.logoUrl}
                  alt={tenant.name}
                  className={cn(
                    "h-5 w-5 shrink-0 rounded-md",
                    tenant.logoIsSolid ? "object-cover" : "object-contain"
                  )}
                />
              )}
              <span>
                <strong className="text-foreground">{tenant.name}</strong> — Laporan Performa Media Sosial &amp; Corong Konversi
              </span>
            </div>

            {/* DYNAMIC DATA SOURCE LINKS */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs">
              <span className="text-muted-foreground font-medium">Sumber:</span>

              {(activeView === "schedule" || platform === "instagram") && (
                <a
                  href={tenant.instagramInsightsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-foreground hover:text-primary hover:underline transition-colors cursor-pointer"
                  title="Buka dashboard resmi Meta Business Suite Insights (Instagram)"
                >
                  <SiInstagram className="h-3.5 w-3.5 text-[#E4405F]" />
                  <span>Instagram Insights</span>
                  <ExternalLink className="h-3 w-3 opacity-70" />
                </a>
              )}

              {activeView === "schedule" && (
                <span className="text-muted-foreground/50">·</span>
              )}

              {(activeView === "schedule" || platform === "tiktok") && (
                <a
                  href={tenant.tiktokAnalyticsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-foreground hover:text-primary hover:underline transition-colors cursor-pointer"
                  title="Buka dashboard resmi TikTok Studio Analytics"
                >
                  <SiTiktok className="h-3.5 w-3.5 text-zinc-900" />
                  <span>TikTok Analytics</span>
                  <ExternalLink className="h-3 w-3 opacity-70" />
                </a>
              )}
            </div>
          </div>
        </footer>
        )}
      </SidebarInset>
    </SidebarProvider>
  );
}
