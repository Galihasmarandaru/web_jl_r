-- ==============================================================================
-- Seed: 5 Ide Copywriting Threads — Bella Rhema Agnesia (Villa Dieng Cool Akhir Tahun 2026)
-- Komposisi: 4 Non-Hard Selling (3 Organik + 1 Soft Selling) & 1 [HARD SELLING]
-- Idempotent: aman dijalankan berulang tanpa duplikasi judul per tenant
-- ==============================================================================

begin;

insert into public.threads_copywritings (
  tenant_slug,
  title,
  category,
  status,
  posts,
  notes
)
select v.tenant_slug, v.title, v.category, v.status, v.posts, v.notes
from (values
  (
    'bella-rhema-agnesia',
    $t1$Libur Akhir Tahun 2026 di Dieng: Kejar Macet atau Bangun Lihat Kabut dari Villa?$t1$,
    $c1$Hook & Opini$c1$,
    $s1$Siap Post$s1$,
    jsonb_build_array($p1_1$Unpopular opinion buat yang mau ke Dieng akhir tahun 2026 nanti:

Daripada capek kejebak macet demi ngejar 6 spot wisata dalam sehari, jauh lebih nikmat pilih villa yang suasananya udah cukup bikin betah tanpa harus keluar jauh.

Dieng pas Desember tuh paling magis justru pagi-pagi, pas udara dingin banget, kabut turun pelan, dan kamu cukup duduk pegang teh hangat dari teras villa.

Setuju nggak kalau libur akhir tahun enaknya slow aja, bukan kejar itinerary?$p1_1$),
    $n1$Tipe: Organik / Non-Selling. Cocok dipost malam hari (19.30–21.00 WIB) saat audiens sedang scrolling cari ide libur akhir tahun. Tujuan: memancing reply & repost tanpa nuansa jualan. Balas komentar audiens secara personal dan alami.$n1$
  ),
  (
    'bella-rhema-agnesia',
    $t2$Pagi di Dieng Cool: Kenapa Suasana Villa Lebih Penting dari Sekadar Foto Estetik$t2$,
    $c2$Storytelling$c2$,
    $s2$Siap Post$s2$,
    jsonb_build_array($p2_1$Hal yang paling bikin kangen dari nginep di kawasan Dieng Cool bukan cuma view-nya yang fotogenik.

Tapi momen jam 6 pagi pas buka jendela, napas masih keluar uap tipis, suasana hening, terus ngobrol santai bareng pasangan atau keluarga sambil nunggu air hangat buat bikin kopi.

Rasanya beneran kayak nge-pause riuhnya kerjaan sepanjang 2026.$p2_1$, $p2_2$Makanya setiap kali review villa di daerah dingin kayak Dieng, aku selalu perhatiin hal-hal kecil yang nggak kelihatan di foto iklan: kamar cukup hangat nggak, ruang kumpulnya nyaman buat ngobrol lama nggak, dan pemandangannya beneran lega apa cuma sudut tertentu aja.

Soalnya kalau villanya tepat, nggak ke mana-mana pun liburannya udah terasa penuh.$p2_2$),
    $n2$Tipe: Organik / Non-Selling (Utas 2 bagian). Cocok dipost pagi (07.30–09.00 WIB) atau malam jelang weekend. Tujuan: membangun imajinasi staycation di Dieng Cool & memperkuat kredibilitas Bella sebagai reviewer properti yang jujur.$n2$
  ),
  (
    'bella-rhema-agnesia',
    $t3$4 Hal yang Sering Terlewat Saat Cari Villa di Dieng Buat Libur Akhir Tahun 2026$t3$,
    $c3$Tips & Edukasi$c3$,
    $s3$Siap Post$s3$,
    jsonb_build_array($p3_1$Lagi hunting villa di Dieng buat libur Natal & Tahun Baru 2026?

Sebelum buru-buru transfer DP cuma karena fotonya cakep, coba cek 4 hal ini dulu biar pas sampai lokasi nggak zonk. (Utas singkat buat kamu save)$p3_1$, $p3_2$1. Water heater stabil atau nggak — di suhu dingin Dieng, air hangat itu bukan bonus tapi kebutuhan utama.
2. Akses jalan & parkir — akhir tahun jalanan Dieng padat, pastikan mobilmu aman masuk sampai area villa tanpa drama tanjakan sempit.
3. Sirkulasi & kehangatan kamar — terutama kalau bawa orang tua atau anak kecil.$p3_2$, $p3_3$4. Kapasitas riil vs jumlah rombongan — cek jumlah kamar mandi dan ruang kumpulnya, jangan cuma patokan "muat 8 orang".

Di kawasan Dieng Cool sendiri ada beberapa tipe villa yang beda-beda kecocokannya buat couple vs keluarga. Kamu rencananya berangkat berdua atau rombongan?$p3_3$),
    $n3$Tipe: Organik / Non-Selling (Utas 3 bagian). Cocok dipost siang/sore (12.00 atau 17.30 WIB). Tujuan: save/bookmark tinggi & memancing audiens membalas dengan profil rombongannya (pintu alami untuk merekomendasikan villa Dieng Cool di balasan).$n3$
  ),
  (
    'bella-rhema-agnesia',
    $t4$Rencana Akhir Tahun 2026 ke Dieng: Tim Keluarga Besar atau Couple Staycation?$t4$,
    $c4$Soft Selling$c4$,
    $s4$Siap Post$s4$,
    jsonb_build_array($p4_1$Iseng mau nanya buat yang udah mulai nyusun rencana libur akhir tahun 2026 ke Dieng:

Kalian tim staycation tenang berdua, atau rame-rame satu keluarga besar sambil bakar-bakaran di udara dingin?

Kalau masih bingung bandingin pilihan villa di area Dieng Cool yang pas sama jumlah orang dan budget, boleh banget tulis di reply ya—nanti aku bantu kasih pandangan jujur mana yang paling cocok.$p4_1$),
    $n4$Tipe: Soft Selling (Single Post interaktif). Cocok dipost Rabu–Kamis sore (16.30–18.30 WIB) saat orang mulai finalisasi rencana libur akhir tahun. Tujuan: mengumpulkan lead hangat di kolom reply tanpa terkesan hard selling; arahkan ke tautan afiliasi hanya untuk yang bertanya.$n4$
  ),
  (
    'bella-rhema-agnesia',
    $t5$[HARD SELLING] Slot Akhir Tahun 2026 Villa Dieng Cool Makin Tipis — Amankan Sebelum Penuh$t5$,
    $c5$Hard Selling$c5$,
    $s5$Siap Post$s5$,
    jsonb_build_array($p5_1$Pengingat buat yang beneran jadi ke Dieng di libur akhir tahun 2026: tanggal-tanggal favorit villa di kawasan Dieng Cool biasanya cepat banget penuh mendekati pekan Natal & Tahun Baru.

Kalau pengin dapat unit yang tenang, nyaman buat udara dingin, dan view kabutnya langsung dapat dari penginapan, paling aman cek ketersediaan dari sekarang daripada mepet kehabisan pilihan bagus.$p5_1$, $p5_2$Aku sudah kurasi dan taruh tautan pemesanan afiliasi villa rekomendasi di area Dieng Cool langsung di bio @bellarhemaagnesia biar kalian gampang cek detail fasilitas, kapasitas, dan tanggal yang masih kosong.

Mau sekalian tanya tipe mana yang paling pas buat couple atau keluarga? Boleh reply "DIENG" atau langsung klik link di bio ya!$p5_2$),
    $n5$[HARD SELLING] Materi konversi langsung untuk tautan afiliasi villa Dieng Cool (libur akhir tahun 2026). Saran jeda posting: unggah setelah minimal 3–4 post organik di atas agar linimasa tetap terasa natural dan tidak spam. Cocok dipost Kamis/Jumat malam (19.30–20.30 WIB).$n5$
  )
) as v(tenant_slug, title, category, status, posts, notes)
where not exists (
  select 1
  from public.threads_copywritings tc
  where tc.tenant_slug = v.tenant_slug
    and tc.title = v.title
)
returning id, tenant_slug, category, status, title;

commit;
