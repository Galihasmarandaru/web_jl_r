import * as React from "react";
import { ArrowRight, Clock, Eye, FolderOpen, Heart, MessageCircle, Share2 } from "lucide-react";
import { Bar, Line } from "react-chartjs-2";
import {
  CellUnit,
  chartOpts,
  deltaLabelNode,
  Down,
  type FunnelStage,
  FunnelSummary,
  InteractiveActionPlan,
  MetricVal,
  momNode,
  type NavItem,
  ReportModule,
  ReportSection,
  SectionNav,
  SignedNode,
  sliceByRange,
  StatTile,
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
  ringkasan: "ig-ringkasan",
  s1: "ig-s1",
  s2: "ig-s2",
  s3: "ig-s3",
  s4: "ig-s4",
  rencana: "ig-rencana",
};

export function InstagramTab({
  periodKey,
  reportData,
  tenant,
  onSwitchPlatform,
}: {
  periodKey: PeriodKey;
  reportData: ReportPayload;
  tenant: TenantProfile;
  onSwitchPlatform?: (p: "instagram" | "tiktok") => void;
}) {
  const [selectedPostRank, setSelectedPostRank] = React.useState<number>(1);
  React.useEffect(() => setSelectedPostRank(1), [periodKey]);

  const d = periodKey ? reportData.instagram[periodKey] : undefined;
  const hasTikTokForPeriod = Boolean(periodKey && reportData.tiktok[periodKey]?.available);
  const periodIdx = reportData.periods.findIndex((p) => p.key === periodKey);
  const prevMeta =
    periodIdx >= 0
      ? reportData.periods
          .slice(periodIdx + 1)
          .find((p) => reportData.instagram[p.key]?.available)
      : undefined;
  const prev = prevMeta ? reportData.instagram[prevMeta.key] : null;

  if (!d || !d.available) {
    return (
      <Card className="p-8 sm:p-12 text-center space-y-3 border-dashed">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
          <FolderOpen className="h-6 w-6" />
        </div>
        <CardTitle className="text-lg sm:text-xl font-extrabold">
          Belum Ada Data Laporan Instagram — {tenant.name}
        </CardTitle>
        <CardDescription className="text-xs sm:text-sm max-w-lg mx-auto leading-relaxed">
          Data laporan analisis Instagram untuk periode ini belum tersedia.
        </CardDescription>
        {hasTikTokForPeriod && onSwitchPlatform && (
          <div className="pt-2">
            <Button size="sm" onClick={() => onSwitchPlatform("tiktok")} className="cursor-pointer">
              Buka Laporan TikTok <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        )}
      </Card>
    );
  }

  const kumulatifBadge = (
    <Badge variant="secondary" className="text-[10px] font-medium">
      {d.allTimeRangeLabel ? `Kumulatif ${d.allTimeRangeLabel}` : "Kumulatif Sepanjang Masa"}
    </Badge>
  );

  const cPrimary = tenant.theme.chartPrimary;
  const cSecondary = tenant.theme.chartSecondary;

  /* ---------- Angka utama ---------- */
  const totTayangan = sumBy(d.tayangan, (r) => r.val);
  const totJangkauan = sumBy(d.jangkauan, (r) => r.val);
  const totInteraksi = sumBy(d.interaksi, (r) => r.val);
  const totKunjungan = sumBy(d.kunjungan, (r) => r.val);
  const totKlik = sumBy(d.klik, (r) => r.val);
  const totPengikut = sumBy(d.pengikut, (r) => r.val);

  const prevTayangan = prev ? sumBy(prev.tayangan, (r) => r.val) : null;
  const prevJangkauan = prev ? sumBy(prev.jangkauan, (r) => r.val) : null;
  const prevInteraksi = prev ? sumBy(prev.interaksi, (r) => r.val) : null;
  const prevKunjungan = prev ? sumBy(prev.kunjungan, (r) => r.val) : null;
  const prevKlik = prev ? sumBy(prev.klik, (r) => r.val) : null;

  const pkTayangan = maxBy(d.tayangan, (r) => r.val);
  const pkJangkauan = maxBy(d.jangkauan, (r) => r.val);
  const pkInteraksi = maxBy(d.interaksi, (r) => r.val);
  const pkKunjungan = maxBy(d.kunjungan, (r) => r.val);

  const freq = totJangkauan ? totTayangan / totJangkauan : 0;
  const freqLabel = freq.toFixed(2).replace(".", ",");
  const reachConv = totTayangan ? (totJangkauan / totTayangan) * 100 : 0;
  const er = totJangkauan ? (totInteraksi / totJangkauan) * 100 : 0;
  const visitRate = totJangkauan ? (totKunjungan / totJangkauan) * 100 : 0;
  const avgVisitPerDay = d.kunjungan.length ? totKunjungan / d.kunjungan.length : 0;

  const tp = d.trenPemirsa;

  const totalTop5Views = sumBy(d.kontenPopuler, (p) => p.views);
  const totalTop5Comments = sumBy(d.kontenPopuler, (p) => p.comments);
  const maxPostViews = d.kontenPopuler[0]?.views || 1;
  const top1Post = d.kontenPopuler[0];
  const top1Pct = totalTop5Views ? ((top1Post?.views ?? 0) / totalTop5Views) * 100 : 0;
  const pkTayanganPct = totTayangan ? (pkTayangan.val / totTayangan) * 100 : 0;
  const focusedPost =
    d.kontenPopuler.find((p) => p.rank === selectedPostRank) ?? d.kontenPopuler[0];

  const momJangkauan = momNode(totJangkauan, prevJangkauan);
  const momTayangan = momNode(totTayangan, prevTayangan);

  /* ---------- Ringkasan: Corong Konversi ---------- */
  const stages: FunnelStage[] = [
    {
      label: "Tayangan",
      value: fmtNum(totTayangan),
      unit: "tayangan",
      sub: `${freqLabel}x tayangan/akun`,
      curr: totTayangan,
      prev: prevTayangan,
      targetId: ID.s1,
    },
    {
      label: "Jangkauan",
      value: fmtNum(totJangkauan),
      unit: "akun",
      sub: `${fmtPct(reachConv, 1)} dari tayangan`,
      curr: totJangkauan,
      prev: prevJangkauan,
      targetId: ID.s1,
    },
    {
      label: "Interaksi",
      value: fmtNum(totInteraksi),
      unit: "interaksi",
      sub: `ER ${fmtPct(er, 2)} dari jangkauan`,
      curr: totInteraksi,
      prev: prevInteraksi,
      targetId: ID.s2,
    },
    {
      label: "Cek Profil",
      value: fmtNum(totKunjungan),
      unit: "kunjungan",
      sub: `${fmtPct(visitRate, 1)} dari jangkauan`,
      curr: totKunjungan,
      prev: prevKunjungan,
      targetId: ID.s2,
    },
    {
      label: "Klik Bio",
      value: fmtNum(totKlik),
      unit: "klik",
      sub: `${tp.kontakPesan} pesan DM masuk`,
      curr: totKlik,
      prev: prevKlik,
      problem: totKlik === 0,
      targetId: ID.s3,
    },
  ];

  const clickRate = totKunjungan ? (totKlik / totKunjungan) * 100 : 0;
  const avgTayanganPerDay = d.tayangan.length ? totTayangan / d.tayangan.length : 0;
  const zeroClickDays = d.klik.filter((r) => r.val === 0).length;

  const execSummary = (
    <>
      {momJangkauan ? (
        <>Jangkauan {momJangkauan}</>
      ) : (
        <>
          <strong>{fmtNum(totJangkauan)} akun terjangkau</strong> dari{" "}
          <strong>{fmtNum(totTayangan)} tayangan</strong>
        </>
      )}
      ; <strong>{fmtNum(totKunjungan)} kunjungan profil</strong> menghasilkan{" "}
      <strong>{fmtNum(totKlik)} klik bio ({fmtPct(clickRate, 2)})</strong> dan{" "}
      <strong>{fmtNum(tp.kontakPesan)} pesan DM</strong> dengan{" "}
      <SignedNode val={tp.netPengikut} prefix="Net " suffix=" pengikut" /> — prioritas:{" "}
      <strong>optimasi tautan bio, CTA DM/komentar, dan retensi pengikut</strong>.
    </>
  );

  /* ---------- Bagian 4 (hanya bila data kumulatif tersedia) ---------- */
  const hasAudiens = !!d.demografi || !!d.potensial;
  let audiensIdx = 0;
  const nextAudiensNum = () => `4.${++audiensIdx}`;

  const navItems: NavItem[] = [
    { id: ID.ringkasan, label: "Ringkasan" },
    { id: ID.s1, label: "1 · Jangkauan" },
    { id: ID.s2, label: "2 · Konten & Interaksi" },
    { id: ID.s3, label: "3 · Konversi" },
    ...(hasAudiens ? [{ id: ID.s4, label: "4 · Audiens" }] : []),
    { id: ID.rencana, label: "Rencana 30 Hari" },
  ];

  return (
    <div className="space-y-6">
      <SectionNav items={navItems} />

      <FunnelSummary
        id={ID.ringkasan}
        title={`Corong Konversi Instagram — ${d.monthTitle}`}
        periodLabel={prev ? "Perbandingan vs bulan lalu" : "Periode pertama (tanpa pembanding)"}
        stages={stages}
        summary={execSummary}
      />

      {/* ============ BAGIAN 1 · JANGKAUAN ============ */}
      <ReportSection
        id={ID.s1}
        num="1"
        title="Jangkauan"
        summary={
          momJangkauan && momTayangan ? (
            <>
              Jangkauan {momJangkauan} menjadi <strong>{fmtNum(totJangkauan)} akun</strong>, sedangkan tayangan {momTayangan} menjadi <strong>{fmtNum(totTayangan)} tayangan</strong>.
            </>
          ) : (
            <>
              <strong>{fmtNum(totTayangan)} tayangan</strong> menjangkau{" "}
              <strong>{fmtNum(totJangkauan)} akun unik</strong> (<strong>{freqLabel}x tayangan/akun</strong>).
            </>
          )
        }
      >
        <ReportModule
          num="1.1"
          title="Tayangan & Jangkauan Harian"
          withRange
          insight={{
            fakta: (
              <>
                Puncak <strong>{shortDateID(pkTayangan.date)}</strong>:{" "}
                <strong>{fmtNum(pkTayangan.val)} tayangan</strong> &{" "}
                <strong>{fmtNum(pkJangkauan.val)} akun jangkauan</strong>.
              </>
            ),
            masalah: (
              <>
                <strong>1 hari puncak</strong> menyumbang{" "}
                <strong>{fmtPct(pkTayanganPct, 1)} total tayangan</strong> dengan frekuensi{" "}
                <strong>{freqLabel}x tayangan/akun</strong>; rata-rata harian{" "}
                <strong>{fmtNum(Math.round(avgTayanganPerDay))} tayangan/hari</strong> perlu dijaga stabil.
              </>
            ),
            aksi: (
              <>
                Pertahankan ritme <strong>3x Reels/minggu</strong> di jam ramai dengan pola hook konten teratas agar jangkauan harian tetap konsisten.
              </>
            ),
          }}
        >
          {(range) => {
            const t = sliceByRange(d.tayangan, range);
            const j = sliceByRange(d.jangkauan, range);
            return (
              <div className="h-72 w-full">
                <Line
                  data={{
                    labels: t.map((r) => shortDateID(r.date)),
                    datasets: [
                      {
                        label: "Tayangan",
                        data: t.map((r) => r.val),
                        borderColor: cPrimary,
                        backgroundColor: `${cPrimary}18`,
                        fill: true,
                        tension: 0.3,
                        pointRadius: t.length > 45 ? 0 : 3,
                      },
                      {
                        label: "Jangkauan",
                        data: j.map((r) => r.val),
                        borderColor: cSecondary,
                        fill: false,
                        tension: 0.3,
                        pointRadius: j.length > 45 ? 0 : 3,
                      },
                    ],
                  }}
                  options={
                    chartOpts(
                      { Tayangan: "tayangan", Jangkauan: "akun" },
                      { scales: { x: { ticks: { maxTicksLimit: 12 } } } }
                    ) as never
                  }
                />
              </div>
            );
          }}
        </ReportModule>
      </ReportSection>

      {/* ============ BAGIAN 2 · KONTEN & INTERAKSI ============ */}
      <ReportSection
        id={ID.s2}
        num="2"
        title="Konten & Interaksi"
        summary={
          <>
            <strong>{fmtNum(totInteraksi)} interaksi (ER {fmtPct(er, 2)})</strong> dan{" "}
            <strong>{fmtNum(totKunjungan)} kunjungan profil</strong>; Reels #1 menyumbang{" "}
            <strong>{fmtPct(top1Pct, 1)} tayangan Top 5</strong>.
          </>
        }
      >
        <ReportModule
          num="2.1"
          title="Interaksi vs Kunjungan Profil"
          withRange
          insight={{
            fakta: (
              <>
                Puncak interaksi{" "}
                <strong>
                  {shortDateID(pkInteraksi.date)} ({fmtNum(pkInteraksi.val)} interaksi)
                </strong>{" "}
                dan puncak cek profil{" "}
                <strong>
                  {shortDateID(pkKunjungan.date)} ({fmtNum(pkKunjungan.val)} kunjungan)
                </strong>
                ; rata-rata{" "}
                <strong>{fmtNum(Math.round(avgVisitPerDay))} kunjungan/hari</strong>.
              </>
            ),
            masalah: (
              <>
                Dari <strong>{fmtNum(totInteraksi)} interaksi</strong> dan{" "}
                <strong>{fmtNum(totKunjungan)} kunjungan profil</strong>, konversi klik tautan baru{" "}
                <strong>{fmtPct(clickRate, 2)}</strong> sehingga potensi pengunjung profil belum seluruhnya diarahkan ke aksi utama.
              </>
            ),
            aksi: (
              <>
                Tutup setiap Reels dengan CTA eksplisit mengarah ke <strong>Highlight &amp; tautan bio {tenant.instagramHandle}</strong> atau komentar kata kunci.
              </>
            ),
          }}
        >
          {(range) => {
            const it = sliceByRange(d.interaksi, range);
            const kj = sliceByRange(d.kunjungan, range);
            return (
              <div className="h-72 w-full">
                <Bar
                  data={{
                    labels: it.map((r) => shortDateID(r.date)),
                    datasets: [
                      {
                        type: "bar" as const,
                        label: "Interaksi",
                        data: it.map((r) => r.val),
                        backgroundColor: cPrimary,
                        borderRadius: 4,
                      },
                      {
                        type: "line" as const,
                        label: "Kunjungan Profil",
                        data: kj.map((r) => r.val),
                        borderColor: cSecondary,
                        borderWidth: 2,
                        tension: 0.3,
                        pointRadius: kj.length > 45 ? 0 : 3,
                      },
                    ] as never,
                  }}
                  options={
                    chartOpts(
                      {
                        Interaksi: "interaksi",
                        "Kunjungan Profil": "kunjungan",
                      },
                      { scales: { x: { ticks: { maxTicksLimit: 12 } } } }
                    ) as never
                  }
                />
              </div>
            );
          }}
        </ReportModule>

        <ReportModule
          num="2.2"
          title="Konten Populer (Top 5)"
          insight={{
            fakta: top1Post ? (
              <>
                <strong>
                  #1 “{top1Post.title}” ({top1Post.date} WIB)
                </strong>{" "}
                meraih{" "}
                <strong>
                  {fmtNum(top1Post.views)} tayangan ({fmtPct(top1Pct, 1)} porsi Top 5)
                </strong>
                .
              </>
            ) : (
              <>Belum ada data konten populer pada periode ini.</>
            ),
            masalah:
              totalTop5Comments === 0 ? (
                <>
                  Seluruh <strong>5 konten teratas {d.monthTitle}</strong> mendapat{" "}
                  <strong>0 komentar</strong> dan distribusi tayangan masih menumpuk pada #1 ({fmtPct(top1Pct, 1)}).
                </>
              ) : (
                <>
                  Bergantung pada <strong>1 konten puncak ({fmtPct(top1Pct, 1)} porsi Top 5)</strong>; total komentar 5 konten teratas baru <strong>{totalTop5Comments} komentar</strong>.
                </>
              ),
            aksi: (
              <>
                Replikasi pola <strong>Hook 3 detik awal</strong> dan pilar konten terbaik dari Top 5 di atas, lalu rilis rutin pada jam prime time audiens.
              </>
            ),
          }}
        >
          <Tabs defaultValue="explore" className="w-full">
            <TabsList className="mb-4 h-9">
              <TabsTrigger value="explore" className="text-xs">
                Eksplorasi
              </TabsTrigger>
              <TabsTrigger value="table" className="text-xs">
                Tabel
              </TabsTrigger>
              <TabsTrigger value="chart" className="text-xs">
                Grafik
              </TabsTrigger>
            </TabsList>

            <TabsContent value="explore" className="mt-0">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Daftar Reels */}
                <div className="lg:col-span-5 flex flex-col gap-1.5">
                  {d.kontenPopuler.map((post) => {
                    const isSel = post.rank === focusedPost.rank;
                    return (
                      <button
                        key={post.rank}
                        type="button"
                        onClick={() => setSelectedPostRank(post.rank)}
                        className={cn(
                          "w-full rounded-lg border p-2.5 sm:p-3 text-left transition-colors cursor-pointer flex items-center justify-between gap-2 sm:gap-3 min-w-0 overflow-hidden",
                          isSel ? "border-zinc-400 bg-muted" : "border-border bg-card hover:bg-muted/50"
                        )}
                      >
                        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
                          <span
                            className={cn(
                              "flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-bold tabular-nums",
                              isSel ? "bg-foreground text-background" : "bg-muted text-foreground"
                            )}
                          >
                            {post.rank}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs sm:text-sm font-semibold text-foreground truncate">
                              {post.title}
                            </div>
                            <div className="text-[11px] text-muted-foreground truncate">{post.date} WIB</div>
                          </div>
                        </div>
                        <div className="shrink-0">
                          <CellUnit val={fmtNum(post.views)} unit="tayangan" bold />
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Detail Reels terpilih */}
                <div className="lg:col-span-7 rounded-lg border border-border p-3.5 sm:p-5 flex flex-col justify-between gap-4 min-w-0 overflow-hidden">
                  <div className="space-y-3 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="secondary">{focusedPost.pilar}</Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 shrink-0" /> {focusedPost.date} WIB
                      </span>
                    </div>
                    <h4 className="text-sm sm:text-lg font-bold text-foreground leading-snug break-words">
                      #{focusedPost.rank} · {focusedPost.title}
                    </h4>
                    <div className="rounded-md bg-muted/60 px-3 sm:px-3.5 py-2.5 sm:py-3">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                        Hook (3 detik pertama)
                      </div>
                      <div className="text-xs sm:text-sm text-foreground italic break-words">“{focusedPost.overlay}”</div>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-muted-foreground">
                        <span>Porsi dari total Top 5 ({fmtNum(totalTop5Views)} tayangan)</span>
                        <span className="font-bold text-foreground tabular-nums shrink-0">
                          {fmtPct((focusedPost.views / totalTop5Views) * 100, 1)} porsi
                        </span>
                      </div>
                      <Progress
                        value={Math.max(5, Math.round((focusedPost.views / maxPostViews) * 100))}
                        className="h-1.5"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-border pt-4">
                    {[
                      { icon: Eye, label: "Tayangan", val: focusedPost.views, unit: "tayangan" },
                      { icon: Heart, label: "Suka", val: focusedPost.likes, unit: "suka" },
                      {
                        icon: MessageCircle,
                        label: "Komentar",
                        val: focusedPost.comments,
                        unit: "komentar",
                      },
                      { icon: Share2, label: "Bagikan", val: focusedPost.shares, unit: "bagikan" },
                    ].map((m) => (
                      <div key={m.label} className="text-center">
                        <div className="flex items-center justify-center gap-1 text-[11px] text-muted-foreground">
                          <m.icon className="h-3 w-3" /> {m.label}
                        </div>
                        <div className="mt-0.5 flex justify-center">
                          <MetricVal num={fmtNum(m.val)} unit={m.unit} size="md" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="table" className="mt-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10">#</TableHead>
                    <TableHead>Konten & Hook</TableHead>
                    <TableHead>Pilar</TableHead>
                    <TableHead className="text-right">Tayangan</TableHead>
                    <TableHead className="text-right">Suka</TableHead>
                    <TableHead className="text-right">Komentar</TableHead>
                    <TableHead className="text-right">Bagikan</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {d.kontenPopuler.map((item) => (
                    <TableRow key={item.rank}>
                      <TableCell className="font-bold">#{item.rank}</TableCell>
                      <TableCell>
                        <div className="font-semibold text-foreground">{item.title}</div>
                        <div className="text-xs text-muted-foreground italic">“{item.overlay}”</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{item.pilar}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <CellUnit val={fmtNum(item.views)} unit="tayangan" bold />
                      </TableCell>
                      <TableCell className="text-right">
                        <CellUnit val={fmtNum(item.likes)} unit="suka" />
                      </TableCell>
                      <TableCell className="text-right">
                        <CellUnit val={fmtNum(item.comments)} unit="komentar" />
                      </TableCell>
                      <TableCell className="text-right">
                        <CellUnit val={fmtNum(item.shares)} unit="bagikan" />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>

            <TabsContent value="chart" className="mt-0">
              <div className="h-64 w-full">
                <Bar
                  data={{
                    labels: d.kontenPopuler.map(
                      (k) => `#${k.rank} · ${k.date.split(" ").slice(0, 2).join(" ")}`
                    ),
                    datasets: [
                      {
                        label: "Tayangan",
                        data: d.kontenPopuler.map((k) => k.views),
                        backgroundColor: cPrimary,
                        borderRadius: 6,
                      },
                    ],
                  }}
                  options={chartOpts("tayangan", { indexAxis: "y" as const }) as never}
                />
              </div>
            </TabsContent>
          </Tabs>
        </ReportModule>
      </ReportSection>

      {/* ============ BAGIAN 3 · KONVERSI ============ */}
      <ReportSection
        id={ID.s3}
        num="3"
        title="Konversi"
        summary={
          <>
            <strong>{fmtNum(totKunjungan)} kunjungan profil</strong> menghasilkan{" "}
            <strong>{totKlik} klik bio</strong> dan <strong>{tp.kontakPesan} pesan DM</strong>, dengan pertumbuhan bersih <SignedNode val={tp.netPengikut} prefix="Net " suffix=" pengikut" />.
          </>
        }
      >
        <ReportModule
          num="3.1"
          title="Pengikut Baru Harian"
          withRange
          insight={{
            fakta: (
              <>
                <Up>+{fmtNum(totPengikut)} pengikut baru</Up> dalam{" "}
                <strong>{d.pengikutActiveDays} hari aktif</strong>; konversi cek profil ke follow{" "}
                <strong>{fmtPct(totKunjungan ? (totPengikut / totKunjungan) * 100 : 0, 1)}</strong>.
              </>
            ),
            masalah: (
              <>
                <strong>
                  {d.pengikut.length - d.pengikutActiveDays} dari {d.pengikut.length} hari
                </strong>{" "}
                tercatat <strong>0 pengikut baru</strong>.
              </>
            ),
            aksi: (
              <>
                Pertegas bio <strong>{tenant.name}</strong> ({tenant.badge}) dan sematkan <strong>3 konten unggulan</strong> di baris atas profil agar pengunjung langsung mengikuti.
              </>
            ),
          }}
        >
          {(range) => {
            const p = sliceByRange(d.pengikut, range);
            return (
              <div className="h-64 w-full">
                <Bar
                  data={{
                    labels: p.map((r) => shortDateID(r.date)),
                    datasets: [
                      {
                        label: "Pengikut Baru",
                        data: p.map((r) => r.val),
                        backgroundColor: cPrimary,
                        borderRadius: 4,
                      },
                    ],
                  }}
                  options={
                    chartOpts("pengikut", {
                      scales: {
                        x: { ticks: { maxTicksLimit: 12 } },
                        y: { beginAtZero: true, ticks: { precision: 0 } },
                      },
                    }) as never
                  }
                />
              </div>
            );
          }}
        </ReportModule>

        <ReportModule
          num="3.2"
          title="Klik Tautan Bio & DM"
          insight={{
            fakta: (
              <>
                <strong>{fmtNum(totKlik)} klik bio ({fmtPct(clickRate, 2)})</strong> selama{" "}
                <strong>{d.klik.length} hari</strong>, disertai{" "}
                <strong>{fmtNum(tp.kontakPesan)} pesan DM</strong> ({deltaLabelNode(tp.kontakDeltaLabel)}).
              </>
            ),
            masalah: (
              <>
                Tercatat <strong>{zeroClickDays} dari {d.klik.length} hari</strong> dengan{" "}
                <strong>0 klik tautan bio</strong>, sementara <strong>{fmtNum(Math.max(0, totKunjungan - tp.kontakPesan - totKlik))} pengunjung profil</strong> belum mengambil aksi lanjutan.
              </>
            ),
            aksi: (
              <>
                Rapikan <strong>tautan bio utama</strong>, pakai <strong>stiker tautan di Stories</strong>, dan tambahkan pemicu komentar-ke-DM di setiap konten utama.
              </>
            ),
          }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <StatTile
              label="Klik Tautan Bio"
              value={fmtNum(totKlik)}
              unit="klik"
              sub={`dari ${fmtNum(totKunjungan)} kunjungan profil`}
            />
            <StatTile
              label="Kontak Pesan (DM)"
              value={fmtNum(tp.kontakPesan)}
              unit="pesan DM"
              sub={deltaLabelNode(tp.kontakDeltaLabel)}
            />
            <StatTile
              label="Pengunjung Tanpa Aksi"
              value={fmtNum(Math.max(0, totKunjungan - tp.kontakPesan - totKlik))}
              unit="kunjungan"
              sub="Potensi konversi lanjutan"
            />
          </div>
        </ReportModule>

        <ReportModule
          num="3.3"
          title="Retensi Pengikut"
          insight={{
            fakta: (
              <>
                <Up>+{fmtNum(tp.mengikuti)} mengikuti</Up> vs{" "}
                <Down>-{fmtNum(tp.batalMengikuti)} batal mengikuti</Down>, total kini{" "}
                <strong>{fmtNum(tp.totalPengikut)} pengikut</strong>.
              </>
            ),
            masalah:
              tp.netPengikut < 0 ? (
                <>
                  <Down>Batal mengikuti ({tp.batalDeltaLabel})</Down> melampaui pengikut baru sehingga{" "}
                  <Down>Net {fmtNum(tp.netPengikut)} pengikut</Down>; profil belum langsung menjawab ekspektasi audiens baru.
                </>
              ) : (
                <>
                  <strong>{fmtNum(tp.batalMengikuti)} batal mengikuti</strong> ({tp.batalDeltaLabel}) menggerus{" "}
                  <strong>+{fmtNum(tp.mengikuti)} pengikut baru</strong> sehingga{" "}
                  <Up>Net +{fmtNum(tp.netPengikut)} pengikut</Up>.
                </>
              ),
            aksi: (
              <>
                <strong>Sematkan 3 konten inti {tenant.name}</strong> di atas profil dan buat konten jembatan agar pengikut baru dari video viral tetap bertahan.
              </>
            ),
          }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <StatTile
              label="Mengikuti"
              value={`+${fmtNum(tp.mengikuti)}`}
              unit="pengikut"
              tone="up"
              sub={deltaLabelNode(tp.mengikutiDeltaLabel)}
            />
            <StatTile
              label="Batal Mengikuti"
              value={`-${fmtNum(tp.batalMengikuti)}`}
              unit="pengikut"
              tone="down"
              sub={deltaLabelNode(tp.batalDeltaLabel, true)}
            />
            <StatTile
              label="Pertumbuhan Bersih"
              value={tp.netPengikut >= 0 ? `+${fmtNum(tp.netPengikut)}` : `${fmtNum(tp.netPengikut)}`}
              unit="pengikut"
              tone={tp.netPengikut > 0 ? "up" : tp.netPengikut < 0 ? "down" : "neutral"}
              sub={`Total ${fmtNum(tp.totalPengikut)} pengikut`}
            />
          </div>
        </ReportModule>
      </ReportSection>

      {/* ============ BAGIAN 4 · AUDIENS ============ */}
      {hasAudiens && (
        <ReportSection
          id={ID.s4}
          num="4"
          title="Audiens"
          summary={
            <>
              Pemirsa didominasi <strong>perempuan (63,2%)</strong> usia{" "}
              <strong>25–34 thn (40,3%)</strong>, sementara segmen{" "}
              <strong>mahasiswa 18–24 thn baru 11,5%</strong> dari <strong>potensi 19,6%</strong>.
            </>
          }
        >
          {d.demografi && (
            <ReportModule
              num={nextAudiensNum()}
              title="Demografi Pemirsa"
              badge={kumulatifBadge}
              insight={{
                fakta: (
                  <>
                    <strong>Perempuan 63,2%</strong>, usia <strong>25–34 thn 40,3%</strong>; kota teratas <strong>area Yogyakarta (6,5% pemirsa)</strong> dan{" "}
                    <strong>Jakarta (2,6% pemirsa)</strong>.
                  </>
                ),
                masalah: (
                  <>
                    <strong>Mahasiswa 18–24 thn baru 11,5%</strong>, dan ada residu pemirsa luar negeri <strong>(Vietnam 6,9% pemirsa)</strong> dari audio global.
                  </>
                ),
                aksi: (
                  <>
                    Tonjolkan <strong>keamanan CCTV 24 jam & kenyamanan wanita</strong>, serta selalu pasang <strong>geotag Sleman/Yogyakarta</strong>.
                  </>
                ),
              }}
            >
              <Tabs defaultValue="age" className="w-full">
                <TabsList className="mb-3 h-9">
                  <TabsTrigger value="age" className="text-xs">
                    Usia & Gender
                  </TabsTrigger>
                  <TabsTrigger value="cities" className="text-xs">
                    Kota
                  </TabsTrigger>
                  <TabsTrigger value="countries" className="text-xs">
                    Negara
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="age" className="mt-0 h-64">
                  <Bar
                    data={{
                      labels: d.demografi.age_gender.map((r) => `${r.age} thn`),
                      datasets: [
                        {
                          label: "Perempuan",
                          data: d.demografi.age_gender.map((r) => r.Perempuan),
                          backgroundColor: "#E11D48",
                          borderRadius: 4,
                        },
                        {
                          label: "Laki-laki",
                          data: d.demografi.age_gender.map((r) => r.Laki_laki),
                          backgroundColor: "#18181B",
                          borderRadius: 4,
                        },
                      ],
                    }}
                    options={chartOpts("% pemirsa") as never}
                  />
                </TabsContent>
                <TabsContent value="cities" className="mt-0 h-64">
                  <Bar
                    data={{
                      labels: d.demografi.cities.map((c) => c.name.split(",")[0]),
                      datasets: [
                        {
                          label: "Porsi Kota",
                          data: d.demografi.cities.map((c) => c.pct),
                          backgroundColor: "#18181B",
                          borderRadius: 4,
                        },
                      ],
                    }}
                    options={chartOpts("% pemirsa", { indexAxis: "y" as const }) as never}
                  />
                </TabsContent>
                <TabsContent value="countries" className="mt-0 h-64">
                  <Bar
                    data={{
                      labels: d.demografi.countries.map((c) => c.name),
                      datasets: [
                        {
                          label: "Porsi Negara",
                          data: d.demografi.countries.map((c) => c.pct),
                          backgroundColor: "#18181B",
                          borderRadius: 4,
                        },
                      ],
                    }}
                    options={chartOpts("% pemirsa", { indexAxis: "y" as const }) as never}
                  />
                </TabsContent>
              </Tabs>
            </ReportModule>
          )}

          {d.potensial && (
            <ReportModule
              num={nextAudiensNum()}
              title="Pemirsa Potensial"
              badge={kumulatifBadge}
              insight={{
                fakta: (
                  <>
                    <strong>100% Indonesia</strong> dengan usia <strong>25–34 thn (37,0%)</strong> dan <strong>mahasiswa 18–24 thn (19,6%)</strong>; kota terbesar{" "}
                    <strong>Jakarta (6,99% pemirsa potensial)</strong>.
                  </>
                ),
                masalah: (
                  <>
                    <strong>Perantau Jabodetabek & Bandung</strong> serta{" "}
                    <strong>segmen mahasiswa</strong> belum tergarap oleh konten saat ini.
                  </>
                ),
                aksi: (
                  <>
                    Buat konten <strong>“Pindah kuliah/kerja dari Jakarta & Bandung ke Jogja? Ini kost eksklusif rasa hotel”</strong>.
                  </>
                ),
              }}
            >
              <Tabs defaultValue="pot-age" className="w-full">
                <TabsList className="mb-3 h-9">
                  <TabsTrigger value="pot-age" className="text-xs">
                    Usia & Gender
                  </TabsTrigger>
                  <TabsTrigger value="pot-cities" className="text-xs">
                    Kota
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="pot-age" className="mt-0 h-64">
                  <Bar
                    data={{
                      labels: d.potensial.age_gender.map((r) => `${r.age} thn`),
                      datasets: [
                        {
                          label: "Perempuan",
                          data: d.potensial.age_gender.map((r) => r.Perempuan),
                          backgroundColor: "#E11D48",
                          borderRadius: 4,
                        },
                        {
                          label: "Laki-laki",
                          data: d.potensial.age_gender.map((r) => r.Laki_laki),
                          backgroundColor: "#18181B",
                          borderRadius: 4,
                        },
                      ],
                    }}
                    options={chartOpts("% pemirsa potensial") as never}
                  />
                </TabsContent>
                <TabsContent value="pot-cities" className="mt-0 h-64">
                  <Bar
                    data={{
                      labels: d.potensial.cities.map((c) => c.name.replace(", Indonesia", "")),
                      datasets: [
                        {
                          label: "Porsi Kota",
                          data: d.potensial.cities.map((c) => c.pct),
                          backgroundColor: "#18181B",
                          borderRadius: 4,
                        },
                      ],
                    }}
                    options={chartOpts("% pemirsa potensial", { indexAxis: "y" as const }) as never}
                  />
                </TabsContent>
              </Tabs>
            </ReportModule>
          )}
        </ReportSection>
      )}

      {/* ============ RENCANA 30 HARI ============ */}
      <ReportSection id={ID.rencana} title="Rencana 30 Hari">
        <InteractiveActionPlan
          storageKey={`${tenant.slug}-ig-tasks-${periodKey}`}
          tasks={[
            {
              id: "ig-t1",
              week: "Minggu 1 · Konversi Bio & DM",
              title: `Optimasi Tautan Bio & 3 Konten Sematan ${tenant.name}`,
              masalah: (
                <>
                  Dari <strong>{fmtNum(totKunjungan)} kunjungan profil</strong>, baru tercipta{" "}
                  <strong>{fmtNum(totKlik)} klik tautan ({fmtPct(clickRate, 2)})</strong> dan{" "}
                  <strong>{fmtNum(tp.kontakPesan)} pesan DM</strong>, serta{" "}
                  <strong>{zeroClickDays} hari</strong> tanpa klik bio.
                </>
              ),
              langkah: (
                <>
                  Susun ulang <strong>tautan utama di bio {tenant.instagramHandle}</strong>, sematkan{" "}
                  <strong>3 konten paling merepresentasikan nilai {tenant.name}</strong>, dan tambahkan pemicu komentar-ke-DM di akhir Reels.
                </>
              ),
              target: (
                <>
                  Menaikkan konversi klik bio dari <strong>{fmtPct(clickRate, 2)}</strong> menjadi{" "}
                  <strong>&gt;{fmtPct(Math.max(3, clickRate * 1.5), 1)}</strong> serta memangkas hari tanpa klik.
                </>
              ),
            },
            {
              id: "ig-t2",
              week: "Minggu 2–3 · Konsistensi & Replikasi Top 5",
              title: "Rilis Rutin 3x Reels/Minggu Mengikuti Pola Konten Ber-Share Tinggi",
              masalah: (
                <>
                  Distribusi tayangan masih terpusat pada hari puncak (<strong>{fmtPct(pkTayanganPct, 1)}</strong>), dengan <strong>{fmtNum(tp.batalMengikuti)} batal mengikuti</strong> yang perlu diredam.
                </>
              ),
              langkah: (
                <>
                  Replikasi pola hook &amp; visual dari konten terpopuler <strong>{d.monthTitle}</strong> (<strong>“{top1Post?.title ?? "Konten Teratas"}”</strong>) dan selaraskan dengan <strong>15 ide konten rekomendasi</strong> pada menu Jadwal Posting.
                </>
              ),
              target: (
                <>
                  Menjaga rata-rata tayangan di atas <strong>{fmtNum(Math.round(avgTayanganPerDay))} tayangan/hari</strong> dan menekan churn pengikut secara konsisten.
                </>
              ),
            },
            {
              id: "ig-t3",
              week: "Minggu 4 · Retensi & Pertumbuhan Komunitas",
              title: `Serial Konten & Highlight Terkurasi untuk ${fmtNum(tp.totalPengikut)} Pengikut`,
              masalah: (
                <>
                  Total pengikut sudah mencapai <strong>{fmtNum(tp.totalPengikut)} pengikut</strong> (Net{" "}
                  <strong>{tp.netPengikut >= 0 ? `+${fmtNum(tp.netPengikut)}` : fmtNum(tp.netPengikut)}</strong>), namun banyak pengunjung baru belum dijembatani ke pilar konten utama.
                </>
              ),
              langkah: (
                <>
                  Rilis <strong>konten berseri &amp; Carousel high-save</strong> untuk menjaga retensi audiens serta mengarahkan trafik balik ke tautan bio dan DM kerja sama.
                </>
              ),
              target: (
                <>
                  Meningkatkan <strong>Save Rate</strong>, <strong>Share Rate</strong>, dan pertumbuhan bersih pengikut positif setiap minggu.
                </>
              ),
            },
          ]}
        />
      </ReportSection>
    </div>
  );
}
