import * as React from "react";
import { AlertTriangle, ArrowRight, ExternalLink, FolderOpen } from "lucide-react";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  CellUnit,
  chartOpts,
  Down,
  type FunnelStage,
  FunnelSummary,
  InteractiveActionPlan,
  type NavItem,
  ReportModule,
  ReportSection,
  SectionNav,
  SignedNode,
  sliceByRange,
  Up,
} from "@/components/ReportShared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn, fmtNum, fmtPct, maxBy, shortDateID, sumBy } from "@/lib/utils";
import type { PeriodKey, ReportPayload, TenantProfile } from "@/types/knowledge";

const ID = {
  ringkasan: "tt-ringkasan",
  s1: "tt-s1",
  s2: "tt-s2",
  s3: "tt-s3",
  s4: "tt-s4",
  rencana: "tt-rencana",
};

type TopPost = {
  title: string;
  link: string;
  videoId: string;
  postTime: string;
  likes: number;
  comments: number;
  shares: number;
  views: number;
  isCurrentMonth: boolean;
};

function PostTable({ posts }: { posts: readonly TopPost[] }) {
  const [expanded, setExpanded] = React.useState(false);
  const visible = expanded ? posts : posts.slice(0, 5);
  return (
    <div className="space-y-2">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10">#</TableHead>
            <TableHead>Video</TableHead>
            <TableHead className="text-right">Tayangan</TableHead>
            <TableHead className="text-right">Suka</TableHead>
            <TableHead className="text-right">Komentar</TableHead>
            <TableHead className="text-right">Bagikan</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visible.map((p, idx) => (
            <TableRow key={`${p.videoId}-${idx}`}>
              <TableCell className="font-bold tabular-nums">#{idx + 1}</TableCell>
              <TableCell className="max-w-md">
                <div className="font-medium text-foreground line-clamp-1">{p.title}</div>
                <div className="flex flex-wrap items-center gap-2 mt-0.5 text-[11px] text-muted-foreground">
                  <span>
                    {p.isCurrentMonth ? "Bulan ini" : "Evergreen"} · {p.postTime}
                  </span>
                  <a
                    href={p.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 font-semibold text-foreground hover:underline"
                  >
                    Buka <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </TableCell>
              <TableCell className="text-right">
                <CellUnit val={fmtNum(p.views)} unit="tayangan" bold />
              </TableCell>
              <TableCell className="text-right">
                <CellUnit val={fmtNum(p.likes)} unit="suka" />
              </TableCell>
              <TableCell className="text-right">
                <CellUnit val={fmtNum(p.comments)} unit="komentar" />
              </TableCell>
              <TableCell className="text-right">
                <CellUnit val={fmtNum(p.shares)} unit="bagikan" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {posts.length > 5 && (
        <Button
          variant="ghost"
          size="sm"
          className="w-full text-xs"
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "Tampilkan 5 video teratas" : `Lihat semua (${posts.length} video)`}
        </Button>
      )}
    </div>
  );
}

export function TikTokTab({
  periodKey,
  onSwitchPeriod,
  onSwitchPlatform,
  reportData,
  tenant,
}: {
  periodKey: PeriodKey;
  onSwitchPeriod: (p: PeriodKey) => void;
  onSwitchPlatform?: (p: "instagram" | "tiktok") => void;
  reportData: ReportPayload;
  tenant: TenantProfile;
}) {
  const d = periodKey ? reportData.tiktok[periodKey] : undefined;
  const hasIGForPeriod = Boolean(periodKey && reportData.instagram[periodKey]?.available);

  if (!d) {
    return (
      <Card className="p-8 sm:p-12 text-center space-y-3 border-dashed">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
          <FolderOpen className="h-6 w-6" />
        </div>
        <CardTitle className="text-lg sm:text-xl font-extrabold">
          Belum Ada Data Laporan TikTok — {tenant.name}
        </CardTitle>
        <CardDescription className="text-xs sm:text-sm max-w-lg mx-auto leading-relaxed">
          Data laporan analisis TikTok untuk periode ini belum tersedia.
        </CardDescription>
        {hasIGForPeriod && onSwitchPlatform && (
          <div className="pt-1">
            <Button size="sm" onClick={() => onSwitchPlatform("instagram")}>
              Buka Laporan Instagram <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </Card>
    );
  }

  const latestAvailableTT = reportData.periods.find(
    (p) => reportData.tiktok[p.key]?.available
  );

  if (!d.available) {
    return (
      <Card className="p-8 sm:p-10 text-center space-y-3">
        <div className="flex justify-center">
          <AlertTriangle className="h-6 w-6 text-amber-500" />
        </div>
        <CardTitle className="text-xl">Belum Ada Data TikTok — {d.monthTitle}</CardTitle>
        <CardDescription className="text-sm">
          Data TikTok belum tersedia untuk periode ini.
        </CardDescription>
        <div className="pt-1 flex flex-wrap items-center justify-center gap-2">
          {hasIGForPeriod && onSwitchPlatform && (
            <Button size="sm" onClick={() => onSwitchPlatform("instagram")}>
              Buka Laporan Instagram <ArrowRight className="h-4 w-4" />
            </Button>
          )}
          {latestAvailableTT && (
            <Button
              size="sm"
              variant={hasIGForPeriod && onSwitchPlatform ? "outline" : "default"}
              onClick={() => onSwitchPeriod(latestAvailableTT.key)}
            >
              Buka {latestAvailableTT.label} <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </Card>
    );
  }

  const cPrimary = tenant.theme.chartPrimary;
  const cSecondary = tenant.theme.chartSecondary;
  const cTertiary = tenant.theme.chartTertiary;
  const primaryAreaFill = /^#[0-9a-fA-F]{6}$/.test(cPrimary)
    ? `${cPrimary}1A`
    : "rgba(24, 24, 27, 0.08)";

  /* ---------- Angka utama ---------- */
  const totViews = sumBy(d.overview, (r) => r.views);
  const totProfileViews = sumBy(d.overview, (r) => r.profileViews);
  const totLikes = sumBy(d.overview, (r) => r.likes);
  const totComments = sumBy(d.overview, (r) => r.comments);
  const totShares = sumBy(d.overview, (r) => r.shares);
  const totInteractions = totLikes + totComments + totShares;
  const pkViews = maxBy(d.overview, (r) => r.views);

  const totViewers = sumBy(d.viewers, (r) => r.total);
  const totNewViewers = sumBy(d.viewers, (r) => r.newViewers);
  const totReturning = sumBy(d.viewers, (r) => r.returning);
  const pkViewers = maxBy(d.viewers, (r) => r.total);
  const newViewersPct = totViewers ? (totNewViewers / totViewers) * 100 : 0;

  const grossNewFollowers = d.followersHistory.reduce((a, r) => a + (r.diff > 0 ? r.diff : 0), 0);
  const unfollows = d.followersHistory.reduce((a, r) => a + (r.diff < 0 ? Math.abs(r.diff) : 0), 0);
  const netFollowers = grossNewFollowers - unfollows;
  const startFollowers = d.followersHistory[0]?.followers ?? 0;
  const endFollowers = d.followersHistory[d.followersHistory.length - 1]?.followers ?? 0;

  const dayCount = d.overview.length;
  const avgViewsPerDay = dayCount ? totViews / dayCount : 0;
  const profileVisitRate = totViews ? (totProfileViews / totViews) * 100 : 0;
  const erTikTok = totViews ? (totInteractions / totViews) * 100 : 0;
  const followConv = totProfileViews ? (grossNewFollowers / totProfileViews) * 100 : 0;

  // Dynamic traffic, demographics, peak hours & evergreen metrics
  const findTraffic = (raw: string) =>
    d.trafficSource.find((t) => t.rawName.toLowerCase() === raw.toLowerCase())?.pct ?? 0;
  const pctFyp = findTraffic("For You");
  const pctSearch = findTraffic("Search");
  const pctProfile = findTraffic("Personal profile");
  const pctFollowing = findTraffic("Following");
  const topTraffic = [...d.trafficSource].sort((a, b) => b.pct - a.pct)[0];

  const idLocPct =
    d.viewersDemographics.locations.find((l) => l.country === "Indonesia")?.pct ?? 0;
  const domViewerGender = [...d.viewersDemographics.gender].sort((a, b) => b.pct - a.pct)[0];
  const domViewerAge = [...d.viewersDemographics.age].sort((a, b) => b.pct - a.pct)[0];
  const age1824Pct = d.viewersDemographics.age.find((a) => a.age === "18-24")?.pct ?? 0;
  const age2534Pct = d.viewersDemographics.age.find((a) => a.age === "25-34")?.pct ?? 0;
  const age1834Pct = age1824Pct + age2534Pct;

  const domFollowerGender = [...d.followersGender].sort((a, b) => b.pct - a.pct)[0];
  const idFollowerPct = d.followersTerritories.find((t) => t.code === "ID")?.pct;
  const nonIdFollowerPct = idFollowerPct !== undefined ? Math.max(0, 100 - idFollowerPct) : undefined;

  const hasFollowerActivity = d.followersActivity.hourlyAvg.length > 0;
  const peakHour = hasFollowerActivity
    ? maxBy(d.followersActivity.hourlyAvg, (h) => h.avgActive)
    : { hour: "19:00", avgActive: 0 };
  const peakHourThreshold = hasFollowerActivity
    ? ([...d.followersActivity.hourlyAvg].sort((a, b) => b.avgActive - a.avgActive)[3]
        ?.avgActive ?? peakHour.avgActive)
    : 0;
  const topPost = d.topPosts.most_views[0];
  const topEvergreen =
    [...d.topPosts.most_views]
      .filter((p) => !p.isCurrentMonth)
      .sort((a, b) => b.views - a.views)[0] ?? topPost;
  const topCreators = d.competitorsAndInterests.creators.slice(0, 3);
  const topCompPost =
    d.competitorsAndInterests.posts.find((p) => p.highlight) ??
    d.competitorsAndInterests.posts[0];
  const hasCompetitorData =
    d.competitorsAndInterests.posts.length > 0 || d.competitorsAndInterests.creators.length > 0;

  const minRet = d.viewers.length ? Math.min(...d.viewers.map((v) => v.returning)) : 0;
  const maxRet = d.viewers.length ? Math.max(...d.viewers.map((v) => v.returning)) : 0;
  const avgRetPerDay = d.viewers.length ? totReturning / d.viewers.length : 0;
  const topQueries = d.searchQueries.slice(0, 3).map((q) => q.query);

  const targetViews = Math.max(Math.round(totViews * 1.2), totViews + 500);
  const targetAvgViewsPerDay = Math.max(Math.round(avgViewsPerDay * 1.25), 50);
  const targetRetPerDay = Math.max(Math.round(avgRetPerDay * 1.3), 15);
  const targetMonthlyFollowers = Math.max(Math.round((grossNewFollowers / Math.max(dayCount / 30, 1)) * 1.25), 25);
  const targetMonthlyComments = Math.max(Math.round((totComments / Math.max(dayCount / 30, 1)) * 1.5), 15);

  /* ---------- Ringkasan: Corong Konversi ---------- */
  const stages: FunnelStage[] = [
    {
      label: "Tayangan Video",
      value: fmtNum(totViews),
      unit: "tayangan",
      sub: `${avgViewsPerDay.toFixed(1).replace(".", ",")} tayangan/hari`,
      targetId: ID.s1,
    },
    {
      label: "Kunjungan Profil",
      value: fmtNum(totProfileViews),
      unit: "kunjungan",
      sub: `${fmtPct(profileVisitRate, 2)} dari tayangan`,
      targetId: ID.s1,
    },
    {
      label: "Interaksi",
      value: fmtNum(totInteractions),
      unit: "interaksi",
      sub: `ER ${fmtPct(erTikTok, 2)} dari tayangan`,
      targetId: ID.s2,
    },
    {
      label: "Pengikut Baru",
      value: `+${fmtNum(grossNewFollowers)}`,
      unit: "pengikut",
      tone: "up",
      sub: (
        <>
          {fmtPct(followConv, 2)} dari profil ·{" "}
          <SignedNode val={netFollowers} prefix="Net " suffix=" pengikut" />
        </>
      ),
      problem: followConv < 5,
      targetId: ID.s3,
    },
  ];

  const navItems: NavItem[] = [
    { id: ID.ringkasan, label: "Ringkasan" },
    { id: ID.s1, label: "1 · Jangkauan" },
    { id: ID.s2, label: "2 · Konten" },
    { id: ID.s3, label: "3 · Konversi" },
    { id: ID.s4, label: "4 · Audiens" },
    { id: ID.rencana, label: "Rencana 30 Hari" },
  ];

  return (
    <div className="space-y-6">
      <SectionNav items={navItems} />

      <FunnelSummary
        id={ID.ringkasan}
        title={`Corong Konversi TikTok — ${d.monthTitle}`}
        periodLabel={d.periodLabel}
        stages={stages}
        summary={
          <>
            Audiens TikTok {tenant.name} didominasi{" "}
            <strong>{fmtPct(idLocPct, 1)} Indonesia</strong> dan{" "}
            <strong>{fmtPct(age1834Pct, 1)} usia 18–34 thn</strong>, dengan{" "}
            <strong>{fmtNum(totProfileViews)} kunjungan profil</strong> yang menghasilkan{" "}
            <Up>+{fmtNum(grossNewFollowers)} pengikut baru</Up> ({fmtPct(followConv, 2)}) —
            prioritas:{" "}
            <strong>
              optimasi hook FYP/pencarian &amp; CTA follow pukul {peakHour.hour} WIB
            </strong>
            .
          </>
        }
      />

      {/* ============ BAGIAN 1 · JANGKAUAN ============ */}
      <ReportSection
        id={ID.s1}
        num="1"
        title="Jangkauan"
        summary={
          <>
            <strong>{fmtNum(totViews)} tayangan video</strong>, dengan sumber terbesar dari{" "}
            <strong>
              {topTraffic?.source ?? "For You"} ({fmtPct(topTraffic?.pct ?? 0, 1)} tayangan)
            </strong>
            , disusul <strong>Pencarian ({fmtPct(pctSearch, 1)})</strong> dan{" "}
            <strong>Profil ({fmtPct(pctProfile, 1)})</strong>.
          </>
        }
      >
        <ReportModule
          num="1.1"
          title="Performa Harian"
          withRange
          insight={{
            fakta: (
              <>
                Puncak <strong>{shortDateID(pkViews.date)}</strong> dengan{" "}
                <strong>{fmtNum(pkViews.views)} tayangan</strong>; total{" "}
                <strong>{fmtNum(totLikes)} suka</strong>,{" "}
                <strong>{fmtNum(totComments)} komentar</strong>,{" "}
                <strong>{fmtNum(totShares)} bagikan</strong> selama{" "}
                <strong>{dayCount} hari</strong>.
              </>
            ),
            masalah: (
              <>
                Rasio komentar terhadap interaksi masih perlu ditingkatkan (
                <strong>{fmtNum(totComments)} komentar</strong> dibanding{" "}
                <strong>{fmtNum(totLikes)} suka</strong> &amp;{" "}
                <strong>{fmtNum(totShares)} bagikan</strong>), padahal diskusi komentar memperpanjang distribusi FYP.
              </>
            ),
            aksi: (
              <>
                Pasang <strong>Pinned Comment</strong> berbentuk pertanyaan dua pilihan atau pemicu diskusi di setiap video baru dalam 10 menit pertama setelah tayang.
              </>
            ),
          }}
        >
          {(range) => {
            const o = sliceByRange(d.overview, range);
            return (
              <div className="h-72 w-full">
                <Bar
                  data={{
                    labels: o.map((r) => shortDateID(r.date)),
                    datasets: [
                      {
                        type: "line" as const,
                        label: "Tayangan Video",
                        data: o.map((r) => r.views),
                        borderColor: cPrimary,
                        backgroundColor: primaryAreaFill,
                        fill: true,
                        tension: 0.3,
                        pointRadius: o.length > 45 ? 0 : 3,
                        yAxisID: "y",
                      },
                      {
                        type: "bar" as const,
                        label: "Kunjungan Profil",
                        data: o.map((r) => r.profileViews),
                        backgroundColor: cSecondary,
                        borderRadius: 4,
                        yAxisID: "y1",
                      },
                      {
                        type: "bar" as const,
                        label: "Interaksi",
                        data: o.map((r) => r.interactions),
                        backgroundColor: cTertiary,
                        borderRadius: 4,
                        yAxisID: "y1",
                      },
                    ] as never,
                  }}
                  options={
                    chartOpts(
                      {
                        "Tayangan Video": "tayangan",
                        "Kunjungan Profil": "kunjungan",
                        Interaksi: "interaksi",
                      },
                      {
                        scales: {
                          x: { ticks: { maxTicksLimit: 12 } },
                          y: { type: "linear", position: "left" },
                          y1: {
                            type: "linear",
                            position: "right",
                            grid: { drawOnChartArea: false },
                          },
                        },
                      }
                    ) as never
                  }
                />
              </div>
            );
          }}
        </ReportModule>

        <ReportModule
          num="1.2"
          title="Sumber Trafik & Kata Kunci Pencarian"
          insight={{
            fakta: (
              <>
                <strong>FYP {fmtPct(pctFyp, 1)} tayangan</strong>,{" "}
                <strong>Pencarian {fmtPct(pctSearch, 1)} tayangan</strong>, dan{" "}
                <strong>Profil {fmtPct(pctProfile, 1)} tayangan</strong>.
              </>
            ),
            masalah: topQueries.length > 0 ? (
              <>
                Audiens aktif mencari kata kunci spesifik (
                <strong>{topQueries.join(", ")}</strong>) yang perlu dijawab langsung oleh konten khusus agar trafik pencarian terus bertumbuh.
              </>
            ) : (
              <>
                Porsi pencarian saat ini sebesar <strong>{fmtPct(pctSearch, 1)}</strong>; tambahkan kata kunci niche yang dicari audiens pada teks layar &amp; caption untuk menangkap trafik SEO TikTok.
              </>
            ),
            aksi: topQueries.length > 0 ? (
              <>
                Pakai <strong>kata kunci pencarian teratas di bawah</strong> sebagai{" "}
                <strong>teks Hook 3 detik pertama</strong> dan{" "}
                <strong>kalimat pertama caption</strong>.
              </>
            ) : (
              <>
                Sisipkan <strong>kata kunci utama niche {tenant.name}</strong> di{" "}
                <strong>teks layar 3 detik pertama</strong>, audio, dan{" "}
                <strong>kalimat pertama caption</strong>.
              </>
            ),
          }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 space-y-3">
              {d.trafficSource.map((t) => (
                <div key={t.rawName} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-foreground">{t.source}</span>
                    <CellUnit val={fmtPct(t.pct, 1)} unit="tayangan" bold />
                  </div>
                  <Progress value={t.pct} className="h-1.5" />
                </div>
              ))}
            </div>
            <div className="lg:col-span-7">
              {d.searchQueries.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10">#</TableHead>
                      <TableHead>Kata Kunci</TableHead>
                      <TableHead>Maksud Pencarian</TableHead>
                      <TableHead className="text-right">Porsi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {d.searchQueries.map((s, idx) => (
                      <TableRow key={s.query}>
                        <TableCell className="font-bold">#{idx + 1}</TableCell>
                        <TableCell className="font-medium text-foreground">“{s.query}”</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{s.intent}</TableCell>
                        <TableCell className="text-right">
                          <CellUnit val={fmtPct(s.pct, 1)} unit="pencarian" bold />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="rounded-lg border border-dashed p-6 text-center text-xs text-muted-foreground">
                  Data rincian kata kunci pencarian belum tersedia pada ekspor periode ini.
                </div>
              )}
            </div>
          </div>
        </ReportModule>
      </ReportSection>

      {/* ============ BAGIAN 2 · KONTEN ============ */}
      <ReportSection
        id={ID.s2}
        num="2"
        title="Konten"
        summary={
          <>
            Video teratas pada periode <strong>{d.monthTitle}</strong> meraih{" "}
            <strong>{fmtNum(topEvergreen?.views ?? 0)} tayangan</strong>, dengan{" "}
            <strong>{d.topPosts.new_followers.length} video</strong> yang secara langsung
            mendorong konversi pengikut baru.
          </>
        }
      >
        <ReportModule
          num="2.1"
          title="Konten Terbaik"
          insight={{
            fakta: (
              <>
                Video teratas meraih{" "}
                <strong>{fmtNum(topEvergreen?.views ?? 0)} tayangan</strong> (
                <strong>{fmtNum(topEvergreen?.likes ?? 0)} suka</strong>,{" "}
                <strong>{fmtNum(topEvergreen?.shares ?? 0)} bagikan</strong>) dan menjadi pendorong utama pemirsa baru.
              </>
            ),
            masalah: (
              <>
                Tercatat <strong>{d.topPosts.new_followers.length} video</strong> yang menghasilkan{" "}
                <strong>pengikut baru</strong> selama periode ini — format pemenangnya perlu direplikasi secara terstruktur.
              </>
            ),
            aksi: (
              <>
                Sematkan <strong>3 video dengan konversi pengikut &amp; tayangan tertinggi</strong> di{" "}
                <strong>Pin Profil TikTok</strong> sebagai pintu masuk pengunjung baru.
              </>
            ),
          }}
        >
          <Tabs defaultValue="most_views" className="w-full">
            <TabsList className="mb-3 flex-wrap h-auto">
              <TabsTrigger value="most_views" className="text-xs">
                Tayangan ({d.topPosts.most_views.length} video)
              </TabsTrigger>
              <TabsTrigger value="most_new_viewers" className="text-xs">
                Pemirsa Baru ({d.topPosts.most_new_viewers.length} video)
              </TabsTrigger>
              <TabsTrigger value="most_likes" className="text-xs">
                Suka ({d.topPosts.most_likes.length} video)
              </TabsTrigger>
              <TabsTrigger value="new_followers" className="text-xs">
                Pengikut Baru ({d.topPosts.new_followers.length} video)
              </TabsTrigger>
            </TabsList>
            <TabsContent value="most_views" className="mt-0">
              <PostTable posts={d.topPosts.most_views} />
            </TabsContent>
            <TabsContent value="most_new_viewers" className="mt-0">
              <PostTable posts={d.topPosts.most_new_viewers} />
            </TabsContent>
            <TabsContent value="most_likes" className="mt-0">
              <PostTable posts={d.topPosts.most_likes} />
            </TabsContent>
            <TabsContent value="new_followers" className="mt-0">
              <PostTable posts={d.topPosts.new_followers} />
            </TabsContent>
          </Tabs>
        </ReportModule>

        {hasCompetitorData && (
          <ReportModule
            num="2.2"
            title="Minat Pemirsa & Kompetitor"
            insight={{
              fakta: topCreators.length > 0 ? (
                <>
                  Pemirsa {tenant.name} juga aktif menonton{" "}
                  {topCreators.map((c, idx) => (
                    <React.Fragment key={c.name}>
                      {idx > 0 && (idx === topCreators.length - 1 ? ", dan " : ", ")}
                      <strong>
                        {c.name} ({c.followers.replace(/\s*followers$/i, "")} pengikut)
                      </strong>
                    </React.Fragment>
                  ))}
                  .
                </>
              ) : (
                <>
                  Tercatat <strong>{d.competitorsAndInterests.posts.length} video minat pemirsa</strong> yang ramai ditonton audiens serupa.
                </>
              ),
              masalah: topCompPost ? (
                <>
                  Konten dari <strong>{topCompPost.creator}</strong> berjudul{" "}
                  <strong>“{topCompPost.title}”</strong> berhasil meraih{" "}
                  <strong>{topCompPost.views.replace(/\s*views$/i, "")} tayangan</strong> di kolam audiens yang sama.
                </>
              ) : (
                <>
                  Belum ada konten referensi pembanding yang direplikasi ke gaya storytelling {tenant.name}.
                </>
              ),
              aksi: (
                <>
                  Adaptasi sudut pandang, ritme editing, dan hook dari video teratas di tabel ini ke dalam{" "}
                  <strong>seri konten orisinal {tenant.name}</strong> dengan pembeda yang kuat.
                </>
              ),
            }}
          >
          <Tabs defaultValue="posts" className="w-full">
            <TabsList className="mb-3 flex-wrap h-auto">
              <TabsTrigger value="posts" className="text-xs">
                Video ({d.competitorsAndInterests.posts.length} video)
              </TabsTrigger>
              <TabsTrigger value="creators" className="text-xs">
                Kreator ({d.competitorsAndInterests.creators.length} akun)
              </TabsTrigger>
            </TabsList>
            <TabsContent value="posts" className="mt-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10">#</TableHead>
                    <TableHead>Kreator</TableHead>
                    <TableHead>Judul Video</TableHead>
                    <TableHead className="text-right">Tayangan</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {d.competitorsAndInterests.posts.map((p) => {
                    const numOnly = p.views.replace(/\s*views$/i, "");
                    return (
                      <TableRow key={p.rank} className={p.highlight ? "bg-muted/60" : ""}>
                        <TableCell className="font-bold">#{p.rank}</TableCell>
                        <TableCell className={cn(p.highlight && "font-semibold")}>
                          {p.creator}
                          {p.highlight && (
                            <Badge variant="secondary" className="ml-1.5 text-[10px]">
                              Kompetitor
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="line-clamp-1">{p.title}</TableCell>
                        <TableCell className="text-right">
                          <CellUnit val={numOnly} unit="tayangan" bold />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TabsContent>
            <TabsContent value="creators" className="mt-0">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {d.competitorsAndInterests.creators.map((c) => {
                  const numOnly = c.followers.replace(/\s*followers$/i, "");
                  return (
                    <div
                      key={c.name}
                      className={cn(
                        "rounded-lg border p-3 sm:p-3.5 space-y-1 min-w-0 overflow-hidden",
                        c.highlight ? "border-zinc-400" : "border-border"
                      )}
                    >
                      <div className="font-bold text-sm text-foreground break-words">{c.name}</div>
                      <div className="text-xs text-muted-foreground break-words">{c.category}</div>
                      <div>
                        <CellUnit val={numOnly} unit="pengikut" bold />
                      </div>
                    </div>
                  );
                })}
              </div>
            </TabsContent>
          </Tabs>
        </ReportModule>
        )}
      </ReportSection>

      {/* ============ BAGIAN 3 · KONVERSI ============ */}
      <ReportSection
        id={ID.s3}
        num="3"
        title="Konversi"
        summary={
          <>
            <strong>{fmtNum(totProfileViews)} kunjungan profil</strong> menghasilkan{" "}
            <Up>+{fmtNum(grossNewFollowers)} pengikut baru</Up> (
            <strong>{fmtPct(followConv, 2)} konversi</strong>), dengan pertumbuhan bersih{" "}
            <SignedNode val={netFollowers} prefix="Net " suffix=" pengikut" />.
          </>
        }
      >
        <ReportModule
          num="3.1"
          title="Pertumbuhan & Profil Pengikut"
          withRange
          insight={{
            fakta: (
              <>
                Pengikut bergerak dari{" "}
                <strong>
                  {fmtNum(startFollowers)} ke {fmtNum(endFollowers)} pengikut
                </strong>{" "}
                (<Up>+{fmtNum(grossNewFollowers)} pengikut baru</Up>,{" "}
                <Down>-{fmtNum(unfollows)} batal mengikuti</Down>)
                {domFollowerGender && (
                  <>
                    ; dominan{" "}
                    <strong>
                      {domFollowerGender.gender} {fmtPct(domFollowerGender.pct, 1)}
                    </strong>
                  </>
                )}
                .
              </>
            ),
            masalah:
              nonIdFollowerPct !== undefined && nonIdFollowerPct > 50 ? (
                <>
                  <strong>{fmtPct(nonIdFollowerPct, 1)} pengikut</strong> berasal dari luar Indonesia sehingga trafik tab Following baru menyumbang{" "}
                  <strong>{fmtPct(pctFollowing, 1)} tayangan</strong>.
                </>
              ) : (
                <>
                  Rasio konversi kunjungan profil ke pengikut berada di{" "}
                  <strong>{fmtPct(followConv, 2)}</strong> dengan{" "}
                  <strong>{fmtNum(unfollows)} batal mengikuti</strong>; bio profil dan alasan follow di akhir video perlu diperkuat.
                </>
              ),
            aksi: (
              <>
                Tambahkan CTA spesifik di akhir video:{" "}
                <strong>“Follow {tenant.tiktokHandle} untuk lanjutan &amp; update terbaru!”</strong>
              </>
            ),
          }}
        >
          {(range) => {
            const h = sliceByRange(d.followersHistory, range);
            return (
              <Tabs defaultValue="hist" className="w-full">
                <TabsList className="mb-3">
                  <TabsTrigger value="hist" className="text-xs">
                    Riwayat Harian
                  </TabsTrigger>
                  <TabsTrigger value="profile" className="text-xs">
                    Gender &amp; Teritori
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="hist" className="mt-0">
                  <div className="h-64 w-full">
                    <Bar
                      data={{
                        labels: h.map((r) => shortDateID(r.date)),
                        datasets: [
                          {
                            type: "line" as const,
                            label: "Total Pengikut",
                            data: h.map((r) => r.followers),
                            borderColor: cSecondary,
                            tension: 0.2,
                            pointRadius: h.length > 45 ? 0 : 3,
                            yAxisID: "y",
                          },
                          {
                            type: "bar" as const,
                            label: "Selisih Harian",
                            data: h.map((r) => r.diff),
                            backgroundColor: h.map((r) => (r.diff >= 0 ? cTertiary : cPrimary)),
                            borderRadius: 4,
                            yAxisID: "y1",
                          },
                        ] as never,
                      }}
                      options={
                        chartOpts("pengikut", {
                          scales: {
                            x: { ticks: { maxTicksLimit: 12 } },
                            y: {
                              type: "linear",
                              position: "left",
                              beginAtZero: startFollowers === 0,
                              ticks: { precision: 0 },
                            },
                            y1: {
                              type: "linear",
                              position: "right",
                              grid: { drawOnChartArea: false },
                              ticks: { precision: 0 },
                            },
                          },
                        }) as never
                      }
                    />
                  </div>
                </TabsContent>
                <TabsContent value="profile" className="mt-0">
                  {d.followersGender.length > 0 || d.followersTerritories.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
                      <div className="h-56">
                        <Doughnut
                          data={{
                            labels: d.followersGender.map((g) => g.gender),
                            datasets: [
                              {
                                label: "Porsi Gender",
                                data: d.followersGender.map((g) => g.pct),
                                backgroundColor: [cPrimary, cSecondary, cTertiary],
                              },
                            ],
                          }}
                          options={chartOpts("% pengikut") as never}
                        />
                      </div>
                      <div className="h-56">
                        <Bar
                          data={{
                            labels: d.followersTerritories.slice(0, 6).map((t) => t.code),
                            datasets: [
                              {
                                label: "Porsi Teritori",
                                data: d.followersTerritories.slice(0, 6).map((t) => t.pct),
                                backgroundColor: cSecondary,
                                borderRadius: 4,
                              },
                            ],
                          }}
                          options={chartOpts("% pengikut", { indexAxis: "y" as const }) as never}
                        />
                      </div>
                    </div>
                  ) : (
                    <p className="py-10 text-center text-xs text-muted-foreground">
                      Data demografi pengikut belum tersedia pada periode ini (tersedia otomatis setelah akun mencapai minimal 100 pengikut).
                    </p>
                  )}
                </TabsContent>
              </Tabs>
            );
          }}
        </ReportModule>
      </ReportSection>

      {/* ============ BAGIAN 4 · AUDIENS ============ */}
      <ReportSection
        id={ID.s4}
        num="4"
        title="Audiens"
        summary={
          <>
            <strong>{fmtPct(newViewersPct, 1)} pemirsa</strong> adalah penonton baru,{" "}
            <strong>{fmtPct(idLocPct, 1)} pemirsa berada di Indonesia</strong>
            {hasFollowerActivity && (
              <>
                , dan paling aktif pukul{" "}
                <strong>
                  {peakHour.hour} WIB ({fmtNum(peakHour.avgActive)} pengikut aktif)
                </strong>
              </>
            )}
            .
          </>
        }
      >
        <ReportModule
          num="4.1"
          title="Pemirsa Baru vs Kembali"
          withRange
          insight={{
            fakta: (
              <>
                <strong>{fmtNum(totNewViewers)} pemirsa baru</strong> vs{" "}
                <strong>{fmtNum(totReturning)} pemirsa kembali</strong>, dengan puncak{" "}
                <strong>{shortDateID(pkViewers.date)} ({fmtNum(pkViewers.total)} pemirsa)</strong>.
              </>
            ),
            masalah: (
              <>
                Penonton yang kembali berkisar{" "}
                <strong>
                  {fmtNum(minRet)}–{fmtNum(maxRet)} pemirsa/hari
                </strong>{" "}
                (rata-rata {avgRetPerDay.toFixed(1).replace(".", ",")} pemirsa/hari), sehingga perlu format berseri untuk meningkatkan retensi.
              </>
            ),
            aksi: (
              <>
                Bangun <strong>seri konten berlanjut (Part 1, Part 2, dan Playlist Profil)</strong>{" "}
                agar <strong>pemirsa baru terdorong kembali menonton</strong>.
              </>
            ),
          }}
        >
          {(range) => {
            const v = sliceByRange(d.viewers, range);
            return (
              <div className="h-64 w-full">
                <Bar
                  data={{
                    labels: v.map((r) => shortDateID(r.date)),
                    datasets: [
                      {
                        label: "Pemirsa Baru",
                        data: v.map((r) => r.newViewers),
                        backgroundColor: cPrimary,
                        borderRadius: 3,
                      },
                      {
                        label: "Pemirsa Kembali",
                        data: v.map((r) => r.returning),
                        backgroundColor: cSecondary,
                        borderRadius: 3,
                      },
                    ],
                  }}
                  options={
                    chartOpts("pemirsa", {
                      scales: {
                        x: { stacked: true, ticks: { maxTicksLimit: 12 } },
                        y: { stacked: true },
                      },
                    }) as never
                  }
                />
              </div>
            );
          }}
        </ReportModule>

        <ReportModule
          num="4.2"
          title={`Demografi Pemirsa (${d.monthTitle})`}
          insight={{
            fakta: (
              <>
                Dominan{" "}
                <strong>
                  {domViewerGender?.label ?? "Audiens"} {fmtPct(domViewerGender?.pct ?? 0, 1)}
                </strong>
                ; usia <strong>25–34 thn {fmtPct(age2534Pct, 1)}</strong> dan{" "}
                <strong>18–24 thn {fmtPct(age1824Pct, 1)}</strong>;{" "}
                <strong>{fmtPct(idLocPct, 1)} pemirsa di Indonesia</strong>.
              </>
            ),
            masalah: (
              <>
                Kelompok terbesar berada pada{" "}
                <strong>
                  {domViewerGender?.label ?? "audiens utama"} ({fmtPct(domViewerGender?.pct ?? 0, 1)})
                </strong>{" "}
                dan usia <strong>{domViewerAge?.age ?? "18-34"} thn ({fmtPct(domViewerAge?.pct ?? 0, 1)})</strong>{" "}
                — seluruh angle konten perlu dijaga tetap relevan dengan segmen inti ini.
              </>
            ),
            aksi: (
              <>
                Sesuaikan gaya bahasa, visual hook, dan topik utama dengan karakter segmen{" "}
                <strong>
                  {domViewerGender?.label ?? "audiens inti"} usia {domViewerAge?.age ?? "18-34"} thn
                </strong>{" "}
                di Indonesia.
              </>
            ),
          }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
            <div className="h-56">
              <Doughnut
                data={{
                  labels: d.viewersDemographics.gender.map((g) => g.label),
                  datasets: [
                    {
                      label: "Porsi Gender",
                      data: d.viewersDemographics.gender.map((g) => g.pct),
                      backgroundColor: [cPrimary, cSecondary, cTertiary],
                    },
                  ],
                }}
                options={chartOpts("% pemirsa") as never}
              />
            </div>
            <div className="h-56">
              <Bar
                data={{
                  labels: d.viewersDemographics.age.map((a) => `${a.age} thn`),
                  datasets: [
                    {
                      label: "Porsi Usia",
                      data: d.viewersDemographics.age.map((a) => a.pct),
                      backgroundColor: cSecondary,
                      borderRadius: 4,
                    },
                  ],
                }}
                options={chartOpts("% pemirsa") as never}
              />
            </div>
          </div>
        </ReportModule>

        {hasFollowerActivity && (
        <ReportModule
          num="4.3"
          title="Waktu Aktif Pengikut"
          insight={{
            fakta: (
              <>
                Puncak aktivitas pukul{" "}
                <strong>
                  {peakHour.hour} WIB (rata-rata {fmtNum(peakHour.avgActive)} pengikut aktif)
                </strong>
                .
              </>
            ),
            masalah: (
              <>
                Unggahan <strong>di luar jam puncak</strong> kehilangan momentum indeksasi awal algoritma pada 60 menit pertama.
              </>
            ),
            aksi: (
              <>
                Jadwalkan unggahan utama <strong>30–60 menit sebelum pukul {peakHour.hour} WIB</strong> agar lonjakan awal langsung tertangkap audiens aktif.
              </>
            ),
          }}
        >
          <div className="h-64 w-full">
            <Bar
              data={{
                labels: d.followersActivity.hourlyAvg.map((h) => h.hour),
                datasets: [
                  {
                    label: "Rata-rata Aktif",
                    data: d.followersActivity.hourlyAvg.map((h) => h.avgActive),
                    backgroundColor: d.followersActivity.hourlyAvg.map((h) =>
                      h.avgActive >= peakHourThreshold && h.avgActive > 0 ? cPrimary : cTertiary
                    ),
                    borderRadius: 4,
                  },
                ],
              }}
              options={chartOpts("pengikut aktif") as never}
            />
          </div>
        </ReportModule>
        )}
      </ReportSection>

      {/* ============ RENCANA 30 HARI ============ */}
      <ReportSection id={ID.rencana} title="Rencana 30 Hari">
        <InteractiveActionPlan
          storageKey={`${tenant.slug}-tt-tasks-${periodKey}`}
          tasks={[
            {
              id: "tt-1",
              week: "Minggu 1 · Jangkauan & Discovery",
              title:
                topQueries.length > 0
                  ? "3 Video dengan Kata Kunci Pencarian TikTok (TikTok SEO)"
                  : "Replikasi Format Hook Video Pemenang untuk Dorong FYP",
              masalah:
                topQueries.length > 0 ? (
                  <>
                    <strong>Pencarian menyumbang {fmtPct(pctSearch, 1)} tayangan</strong>, dengan kata kunci spesifik seperti{" "}
                    <strong>{topQueries.map((q) => `“${q}”`).join(", ")}</strong> yang bisa ditangkap lebih optimal.
                  </>
                ) : (
                  <>
                    Sumber jangkauan didominasi <strong>{topTraffic?.source ?? "For You"} ({fmtPct(topTraffic?.pct ?? 0, 1)})</strong>, sedangkan porsi pencarian baru{" "}
                    <strong>{fmtPct(pctSearch, 1)}</strong>.
                  </>
                ),
              langkah:
                topQueries.length > 0 ? (
                  <>
                    Unggah <strong>3 video</strong> yang menjawab langsung kata kunci teratas tersebut dan sematkan sebagai{" "}
                    <strong>teks layar 3 detik pertama</strong> serta <strong>kalimat pertama caption</strong>.
                  </>
                ) : (
                  <>
                    Produksi <strong>3 video variasi</strong> dari pola hook video teratas ({fmtNum(topEvergreen?.views ?? 0)} tayangan) dengan sisipan kata kunci niche{" "}
                    <strong>{tenant.name}</strong> di teks layar &amp; caption.
                  </>
                ),
              target: (
                <>
                  Menaikkan total tayangan dari <strong>{fmtNum(totViews)} tayangan</strong> menuju{" "}
                  <strong>&gt;{fmtNum(targetViews)} tayangan</strong> pada periode berikutnya.
                </>
              ),
            },
            {
              id: "tt-2",
              week: "Minggu 2–3 · Konsistensi & Retensi",
              title: `Konten Berseri Terjadwal Pukul ${peakHour.hour} WIB`,
              masalah: (
                <>
                  Rata-rata jangkauan saat ini{" "}
                  <strong>{avgViewsPerDay.toFixed(1).replace(".", ",")} tayangan/hari</strong> dan penonton kembali berkisar{" "}
                  <strong>
                    {fmtNum(minRet)}–{fmtNum(maxRet)} pemirsa/hari
                  </strong>
                  .
                </>
              ),
              langkah: (
                <>
                  Rilis minimal <strong>3 konten berseri per minggu</strong> (Part 1 → Part 2, dikelompokkan dalam Playlist Profil) menjelang puncak aktif pukul{" "}
                  <strong>{peakHour.hour} WIB</strong>.
                </>
              ),
              target: (
                <>
                  Rata-rata harian menembus <strong>&gt;{fmtNum(targetAvgViewsPerDay)} tayangan/hari</strong> dan penonton kembali di atas{" "}
                  <strong>&gt;{fmtNum(targetRetPerDay)} pemirsa/hari</strong>.
                </>
              ),
            },
            {
              id: "tt-3",
              week: "Minggu 4 · Konversi Profil & Komunitas",
              title: `Optimasi Pin Profil, Pinned Comment & CTA Follow ${tenant.tiktokHandle}`,
              masalah: (
                <>
                  Tercatat <strong>{fmtNum(totProfileViews)} kunjungan profil</strong> dan{" "}
                  <strong>{fmtNum(totComments)} komentar</strong>, dengan konversi kunjungan profil ke pengikut sebesar{" "}
                  <strong>{fmtPct(followConv, 2)}</strong> (<Up>+{fmtNum(grossNewFollowers)} pengikut baru</Up>).
                </>
              ),
              langkah: (
                <>
                  Sematkan <strong>3 video terbaik</strong> di Pin Profil, tambahkan{" "}
                  <strong>Pinned Comment pemicu diskusi</strong> di tiap unggahan baru, dan tutup video dengan ajakan jelas untuk mengikuti{" "}
                  <strong>{tenant.tiktokHandle}</strong>.
                </>
              ),
              target: (
                <>
                  Mendorong perolehan minimal <strong>+{fmtNum(targetMonthlyFollowers)} pengikut baru/bulan</strong> dan{" "}
                  <strong>&gt;{fmtNum(targetMonthlyComments)} komentar aktif/bulan</strong>.
                </>
              ),
            },
          ]}
        />
      </ReportSection>
    </div>
  );
}
