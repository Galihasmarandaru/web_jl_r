import logoIconUrl from "./logo-icon.png";
import logoFullUrl from "./logo-full.png";

export const PROFILE = {
  slug: "rona-bingkai" as const,
  name: "Rona Bingkai",
  shortName: "RONA BINGKAI",
  badge: "On-the-Spot Content Creator",
  description:
    "Jasa Pembuatan Konten Video Langsung (WCC, Wisuda, Liburan & Event) — Cepat Update & Estetik",
  initials: "RB",
  logoUrl: logoIconUrl,
  logoFullUrl,
  logoIsSolid: true,
  version: "v2.0",
  defaultUsername: "ronabingkai",
  emailDomain: "ronabingkai.local",
  instagramHandle: "@ronabingkai",
  tiktokHandle: "@ronabingkai",
  instagramInsightsUrl: "https://business.facebook.com/latest/insights/overview",
  tiktokAnalyticsUrl: "https://www.tiktok.com/tiktokstudio/analytics",
  engagementRate: {
    instagram: {
      rate: null,
      basisLabel: "Interaksi ÷ Jangkauan",
    },
    tiktok: {
      rate: null,
      basisLabel: "Interaksi ÷ Tayangan",
    },
  },
  scheduleDefaultYear: 2026,
  scheduleDefaultMonth: 10, // November 2026
  scheduleActiveLabel: "November 2026",
  enabledFeatures: [
    "report",
    "schedule",
    "threads-copywriting",
    "work-schedule",
    "client-brief",
    "pricing-calculator",
    "partners-creators",
    "field-playbook",
    "assets-inventory",
    "proposal-generator",
    "diagram",
  ] as const,
  palette: [
    { name: "Warm Cream", hex: "#eae6d9", role: "Surface / Latar" },
    { name: "Deep Burgundy", hex: "#6d2e35", role: "Primary Brand" },
    { name: "Terracotta", hex: "#a8482c", role: "Aksen / Grafik" },
    { name: "Warm Gold", hex: "#b8944a", role: "Badge / Highlight" },
  ],
  theme: {
    background: "46 29.3% 88.4%", // #eae6d9
    foreground: "353 38% 16%",
    card: "45 38% 95%",
    cardForeground: "353 38% 16%",
    popover: "45 38% 95%",
    popoverForeground: "353 38% 16%",
    primary: "353.3 40.6% 30.4%", // #6d2e35
    primaryForeground: "46 29.3% 96%",
    secondary: "13.5 58.5% 41.6%", // #a8482c
    secondaryForeground: "46 29.3% 96%",
    muted: "45 24% 83%",
    mutedForeground: "353 22% 34%",
    accent: "40.4 43.7% 50.6%", // #b8944a
    accentForeground: "353 45% 14%",
    border: "40 28% 76%",
    input: "40 28% 76%",
    ring: "40.4 43.7% 50.6%", // #b8944a
    chartPrimary: "#6d2e35",
    chartSecondary: "#a8482c",
    chartTertiary: "#b8944a",
  },
};
