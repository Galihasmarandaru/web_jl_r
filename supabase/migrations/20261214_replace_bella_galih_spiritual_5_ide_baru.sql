-- ==============================================================================
-- Replace Seed: Hapus ide spiritual lama 'bella-galih' & masukkan 5 ide baru
-- Landasan: knowledge/bella-galih/SPIRITUAL_FACEBOOK.md
-- Fitur: Layout 3 baris fleksibel (1-4 scene/baris) + 3 Row Animasi + VO <= 30 dtk
--        + Per-Storyboard Wardrobe Lock (baju cerah unik tiap ide, 100% sama di Row 1-3)
--        + Pencahayaan CERAH Pagi/Siang (0 nuansa senja/gelap/malam)
-- Distribusi Karakter: 3 Berdua (60%), 1 Pria (20%), 1 Wanita (20%)
-- ==============================================================================

begin;

alter table public.spiritual_contents
  add column if not exists row1_animation_prompt text not null default '',
  add column if not exists row2_animation_prompt text not null default '',
  add column if not exists row3_animation_prompt text not null default '';

delete from public.spiritual_contents
where tenant_slug = 'bella-galih';

insert into public.spiritual_contents (
  tenant_slug,
  title,
  platform,
  estimated_duration,
  audience_state,
  core_value,
  story_status,
  production_status,
  narrator,
  bible_reference,
  internal_notes,
  storyboard_prompt,
  row1_animation_prompt,
  row2_animation_prompt,
  row3_animation_prompt,
  voiceover_script,
  facebook_caption
)
values
  (
    'bella-galih',
    $t1$Berani Minta Ditemani Sebentar$t1$,
    $pl1$Facebook$pl1$,
    $dur1$± 28 detik$dur1$,
    $aud1$Terbiasa memikul semuanya sendiri dan sungkan merepotkan orang terdekat.$aud1$,
    $val1$Kerendahan hati menerima bantuan$val1$,
    $st1$Konsep$st1$,
    $pr1$Siap Rekam$pr1$,
    $nar1$Galih$nar1$,
    $bib1$Galatia 6:2 & Pengkhotbah 4:9–10 — saling menanggung beban dimulai dari kerendahan hati untuk membiarkan orang terdekat hadir menemani.$bib1$,
    $not1$Susunan baris: 3 + 2 + 1 (6 scene). Karakter: Berdua. Baju terkunci per storyboard: Wanita blus biru langit + celana putih gading; Pria polo sage green + chino khaki terang. Pencahayaan pagi cerah. Status Konsep. Pertanyaan penggalian: 'Kapan terakhir kali kamu akhirnya mengaku lelah dan cuma bilang butuh ditemani sebentar?'$not1$,
    $sb1$Buat SATU gambar lembar storyboard video berukuran vertikal (rasio 9:16) dengan resolusi setinggi mungkin. SEMUA teks di dalam gambar harus berbahasa Indonesia dan ditulis persis seperti yang ada di dalam tanda kutip di bawah ini. Jangan menambah teks lain, jangan memakai bahasa Inggris, jangan menerjemahkan, dan periksa ejaan setiap kata.

TATA LETAK LEMBAR
1. Bagian paling atas: judul besar "Berani Minta Ditemani Sebentar".
2. Di bawah judul: bar informasi satu baris dengan 4 kolom bersisian:
 - "Tujuan": "Menemani penonton yang biasa memikul sendiri agar berani meminta ditemani"
 - "Durasi Video": "± 28 detik"
 - "Format": "Vertikal 9:16 (Facebook Reels)"
 - "Tone & Nuansa": "Cerah, Hangat, Jujur, Lega"
3. Di bawahnya: susunan 3 baris bertumpuk dengan total 6 panel berbingkai garis tipis, berurutan dari kiri ke kanan, atas ke bawah:
 - Baris 1: 3 panel sejajar sama lebar (Panel 1 s/d Panel 3).
 - Baris 2: 2 panel sejajar sama lebar lebih luas (Panel 4 s/d Panel 5).
 - Baris 3: 1 panel lebar penuh melintang (Panel 6).
Setiap panel terdiri dari: header di atas, gambar sketsa di tengah, baris teknis kecil, dan caption di bawah gambar (maksimal 2 baris, huruf jelas dan mudah dibaca).

TOKOH UTAMA (wajah, rambut, dan pakaian sama persis di semua panel)
Pasangan ilustratif Indonesia usia akhir 20-an: (1) Wanita berambut hitam sebahu diikat rendah rapi, mengenakan blus katun lengan panjang warna biru langit lembut dan celana panjang putih gading; (2) Pria berambut hitam pendek rapi tanpa kacamata, mengenakan kaus polo rajut warna hijau sage segar dan celana chino khaki terang. Latar konsisten: ruang tamu terang dan teras rumah yang cerah bermandikan cahaya matahari pagi, meja kayu terang, ponsel, dan dua cangkir keramik putih.

ISI 6 PANEL

BARIS 1 (3 Panel)
Panel 1. Header: "01 | Scene 1". Gambar: Medium shot wanita duduk sendiri di ruang tamu terang pagi hari sambil membereskan beberapa tas dan berkas sendirian dengan wajah lelah. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 1 – Terbiasa membereskan semuanya sendiri."

Panel 2. Header: "02 | Scene 2". Gambar: Close-up jempol wanita tertahan ragu di atas layar ponsel kosong, hendak mengetik pesan namun sempat berhenti di atas meja kayu terang. Baris teknis: "Shot: CU | Sudut: Sedikit Tinggi". Caption: "Scene 2 – Ragu mengirim pesan karena takut merepotkan."

Panel 3. Header: "03 | Scene 3". Gambar: Medium close-up wanita menghela napas pelan sambil memeluk lutut di sofa dekat jendela pagi yang terang alami, bahu tampak letih. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 3 – Rasanya capek tapi bingung mulai cerita."

BARIS 2 (2 Panel)
Panel 4. Header: "04 | Scene 4". Gambar: Over-the-shoulder tangan wanita mengetik satu kalimat singkat di ponsel tanpa nama penerima lalu menekan tombol kirim dengan lega. Baris teknis: "Shot: OTS | Sudut: Sedikit Tinggi". Caption: "Scene 4 – Akhirnya berani mengirim satu pesan kecil."

Panel 5. Header: "05 | Scene 5". Gambar: Medium shot pintu teras yang bermandikan cahaya pagi terbuka lembut dan pria datang membawa dua cangkir keramik putih sambil tersenyum tenang mendekati wanita. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 5 – Kehadiran sederhana tanpa banyak pertanyaan."

BARIS 3 (1 Panel Penuh)
Panel 6. Header: "06 | Scene 6". Gambar: Wide shot cerah dan tenang pasangan duduk berdampingan di bangku kayu teras yang diterpa cahaya matahari pagi segar dengan tanaman hijau di latar belakang, bahu keduanya rileks memegang cangkir. Di ruang kosong atas tertulis "Kamu tidak harus kuat sendirian hari ini." tanpa elemen promosi. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 6 – Penutup tenang: cukup ditemani sebentar."

GAYA VISUAL
Seluruh lembar berupa sketsa pensil hitam-putih (skala abu-abu), bersih, semi-realistis, tanpa warna sama sekali, termasuk bingkai dan teks. Tokoh utama harus konsisten di semua panel.$sb1$,
    $r1_1$Character & Wardrobe Lock (this storyboard only — identical across Row 1, Row 2, Row 3): Woman: young Indonesian woman in her late 20s, shoulder-length dark hair in a neat low ponytail, wearing a soft sky-blue long-sleeve cotton blouse and off-white tailored trousers; Man: young Indonesian man in his late 20s, neat short dark hair without glasses, wearing a fresh sage-green knit polo shirt and light khaki chinos. Convert the 3 black-and-white pencil sketch panels in Row 1 (Panel 1, Panel 2, Panel 3) into a bright, clean, realistic live-action vertical 9:16 video in an airy sunlit Indonesian living room filled with fresh morning daylight, vibrant clean pastel tones, and shallow 35mm depth of field. 0-3.3s: medium shot of the woman in her soft sky-blue long-sleeve cotton blouse and off-white trousers tidying bags and papers alone with tired quiet focus. 3.3-6.6s: close-up of her thumb hesitating gently above a blank smartphone screen with her sky-blue blouse cuff clearly visible. 6.6-10s: medium close-up as she sits on the bright sunlit sofa hugging her knees slightly and exhaling slowly beside a sunlit window. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, keep the exact same outfit color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r1_1$,
    $r2_1$Character & Wardrobe Lock (this storyboard only — identical across Row 1, Row 2, Row 3): Woman: young Indonesian woman in her late 20s, shoulder-length dark hair in a neat low ponytail, wearing a soft sky-blue long-sleeve cotton blouse and off-white tailored trousers; Man: young Indonesian man in his late 20s, neat short dark hair without glasses, wearing a fresh sage-green knit polo shirt and light khaki chinos. Convert the 2 black-and-white pencil sketch panels in Row 2 (Panel 4 and Panel 5) into a bright, clean, realistic live-action vertical 9:16 video bathed in crisp morning sunshine, fresh clear colors, and natural 35mm depth of field. 0-5s: over-the-shoulder close-up of the woman (soft sky-blue cotton blouse) typing a short message steadily and tapping send, followed by her hand relaxing gently on her lap. 5-10s: medium shot of the bright sunlit porch door opening smoothly as the man (fresh sage-green knit polo shirt and light khaki chinos) steps inside carrying two white ceramic mugs with a warm reassuring smile. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, keep the exact same outfit color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r2_1$,
    $r3_1$Character & Wardrobe Lock (this storyboard only — identical across Row 1, Row 2, Row 3): Woman: young Indonesian woman in her late 20s, shoulder-length dark hair in a neat low ponytail, wearing a soft sky-blue long-sleeve cotton blouse and off-white tailored trousers; Man: young Indonesian man in his late 20s, neat short dark hair without glasses, wearing a fresh sage-green knit polo shirt and light khaki chinos. Convert the single black-and-white pencil sketch panel in Row 3 (Panel 6) into one continuous 10-second bright, clean, realistic live-action vertical 9:16 long take on a sunny home porch in clear fresh morning daylight with bright green garden foliage softly blurred behind. Slow gentle camera pull-back revealing the couple (woman in soft sky-blue long-sleeve cotton blouse and off-white trousers; man in fresh sage-green knit polo shirt and light khaki chinos) sitting peacefully side by side on the light wood bench holding white mugs, shoulders relaxed, bright morning sunlight sparkling gently through green leaves. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, keep the exact same outfit color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r3_1$,
    $vo1$[00:00–00:10 · Row 1 / Panel 1–3]
Terbiasa mengurus semuanya sendiri sering bikin kita lupa...
(jeda 1 detik)
kalau meminta bantuan itu bukan tanda lemah.

[00:10–00:20 · Row 2 / Panel 4–5]
Kalau hari ini susah menjelaskan semuanya, kirim saja satu pesan singkat.
(tarik napas pelan)
Boleh temani aku sebentar hari ini?

[00:20–00:30 · Row 3 / Panel 6]
Masalahnya mungkin masih sama.
Tapi duduk berdua sebentar saja... sudah cukup membuat bahu terasa lebih ringan.
(jeda penutup 1,5 detik)$vo1$,
    $cap1$Terbiasa memikul semuanya sendiri kadang membuat kita sungkan meminta tolong. Kalau hari ini terasa berat dan susah dijelaskan, mulai saja dari satu pesan sederhana: minta ditemani sebentar.$cap1$
  ),
  (
    'bella-galih',
    $t2$Kalimat Maaf Tanpa Kata Tapi$t2$,
    $pl2$Facebook$pl2$,
    $dur2$± 29 detik$dur2$,
    $aud2$Menyadari ucapan sendiri melukai orang terdekat tapi masih ragu dan gengsi untuk meminta maaf.$aud2$,
    $val2$Memperbaiki hubungan$val2$,
    $st2$Konsep$st2$,
    $pr2$Siap Rekam$pr2$,
    $nar2$Galih$nar2$,
    $bib2$Matius 5:23–24 & Efesus 4:32 — berinisiatif memulihkan hubungan lewat permintaan maaf spesifik tanpa membela diri.$bib2$,
    $not2$Susunan baris: 2 + 3 + 2 (7 scene). Karakter: Berdua. Baju terkunci per storyboard: Pria kemeja Oxford putih + chino beige; Wanita kardigan kuning mentega pastel + atasan putih + celana krem terang. Pencahayaan pagi cerah. Status Konsep. Pertanyaan penggalian: 'Pernah ada momen salah satu sadar ucapannya melukai lalu memilih minta maaf tulus tanpa embel-embel pembelaan?'$not2$,
    $sb2$Buat SATU gambar lembar storyboard video berukuran vertikal (rasio 9:16) dengan resolusi setinggi mungkin. SEMUA teks di dalam gambar harus berbahasa Indonesia dan ditulis persis seperti yang ada di dalam tanda kutip di bawah ini. Jangan menambah teks lain, jangan memakai bahasa Inggris, jangan menerjemahkan, dan periksa ejaan setiap kata.

TATA LETAK LEMBAR
1. Bagian paling atas: judul besar "Kalimat Maaf Tanpa Kata Tapi".
2. Di bawah judul: bar informasi satu baris dengan 4 kolom bersisian:
 - "Tujuan": "Mengajak penonton berani meminta maaf secara tulus tanpa pembelaan diri"
 - "Durasi Video": "± 29 detik"
 - "Format": "Vertikal 9:16 (Facebook Reels)"
 - "Tone & Nuansa": "Cerah, Jujur, Rendah Hati, Tulus"
3. Di bawahnya: susunan 3 baris bertumpuk dengan total 7 panel berbingkai garis tipis, berurutan dari kiri ke kanan, atas ke bawah:
 - Baris 1: 2 panel sejajar sama lebar (Panel 1 s/d Panel 2).
 - Baris 2: 3 panel sejajar sama lebar (Panel 3 s/d Panel 5).
 - Baris 3: 2 panel sejajar sama lebar (Panel 6 s/d Panel 7).
Setiap panel terdiri dari: header di atas, gambar sketsa di tengah, baris teknis kecil, dan caption di bawah gambar (maksimal 2 baris, huruf jelas dan mudah dibaca).

TOKOH UTAMA (wajah, rambut, dan pakaian sama persis di semua panel)
Pasangan ilustratif Indonesia usia akhir 20-an: (1) Pria berambut pendek rapi tanpa kacamata, mengenakan kemeja katun Oxford lengan pendek warna putih bersih dan celana chino beige pasir terang; (2) Wanita berambut hitam sebahu terurai rapi, mengenakan kardigan katun ringan warna kuning mentega pastel di atas atasan putih dan celana panjang krem terang. Latar konsisten: ruang makan dan sudut dapur rumah terang bermandikan cahaya pagi cerah dari jendela besar, meja kayu cerah, dan dua gelas air bening.

ISI 7 PANEL

BARIS 1 (2 Panel)
Panel 1. Header: "01 | Scene 1". Gambar: Wide shot ruang makan terang di pagi hari yang hening; wanita duduk diam di meja makan memandang cangkirnya sementara pria berdiri agak jauh di dapur terang dengan wajah menyesal. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 1 – Hening yang kaku setelah ucapan melukai."

Panel 2. Header: "02 | Scene 2". Gambar: Medium close-up wajah pria menunduk di dekat meja dapur terang, kedua tangan bertumpu pelan di pinggir meja sambil menyadari kesalahannya sendiri. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 2 – Menyadari ucapan sendiri tadi terlalu tajam."

BARIS 2 (3 Panel)
Panel 3. Header: "03 | Scene 3". Gambar: Medium shot pria melangkah pelan mendekati meja makan dengan sikap tenang dan rendah hati di bawah cahaya matahari pagi bersih. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 3 – Memilih menurunkan gengsi dan mendekat."

Panel 4. Header: "04 | Scene 4". Gambar: Medium close-up pria duduk di samping wanita, menatapnya lembut dengan raut jujur dan tenang menyampaikan permintaan maaf yang spesifik. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 4 – Meminta maaf dengan tulus tanpa pembelaan."

Panel 5. Header: "05 | Scene 5". Gambar: Medium close-up wanita masih tampak terdiam beberapa detik, mata mulai melunak namun diberi waktu tanpa didesak untuk langsung menjawab. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 5 – Memberi ruang tenang bagi pasangan merespons."

BARIS 3 (2 Panel)
Panel 6. Header: "06 | Scene 6". Gambar: Close-up tangan wanita perlahan menyentuh punggung tangan pria di atas meja kayu cerah, ketegangan di antara keduanya mulai mencair. Baris teknis: "Shot: CU | Sudut: Sedikit Tinggi". Caption: "Scene 6 – Langkah kecil menuju hubungan yang pulih."

Panel 7. Header: "07 | Scene 7". Gambar: Bingkai terang meja makan yang bermandikan sinar matahari pagi dengan keduanya duduk lebih dekat dalam suasana damai. Di ruang kosong atas tertulis "Maaf yang tulus tidak butuh kata tapi." tanpa elemen promosi. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 7 – Penutup reflektif tentang kerendahan hati."

GAYA VISUAL
Seluruh lembar berupa sketsa pensil hitam-putih (skala abu-abu), bersih, semi-realistis, tanpa warna sama sekali, termasuk bingkai dan teks. Tokoh utama harus konsisten di semua panel.$sb2$,
    $r1_2$Character & Wardrobe Lock (this storyboard only — identical across Row 1, Row 2, Row 3): Man: young Indonesian man in his late 20s, neat short dark hair without glasses, wearing a crisp white short-sleeve Oxford cotton shirt and light sand-beige chinos; Woman: young Indonesian woman in her late 20s, shoulder-length dark hair worn loosely and neatly, wearing a pastel butter-yellow light cotton cardigan over a white top and light cream trousers. Convert the 2 black-and-white pencil sketch panels in Row 1 (Panel 1 and Panel 2) into a bright, clean, realistic live-action vertical 9:16 video inside a sunlit white-and-light-wood Indonesian home dining room and kitchen filled with crisp morning daylight. 0-5s: slow wide shot showing the woman (pastel butter-yellow cardigan over white top and light cream trousers) sitting silently at the bright wooden dining table looking at her cup while the man (crisp white short-sleeve Oxford shirt and light sand-beige chinos) stands quietly across the sunlit kitchen looking down in regret. 5-10s: medium close-up of the man resting both hands on the bright kitchen counter edge, exhaling honestly in clear daylight. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, keep the exact same outfit color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r1_2$,
    $r2_2$Character & Wardrobe Lock (this storyboard only — identical across Row 1, Row 2, Row 3): Man: young Indonesian man in his late 20s, neat short dark hair without glasses, wearing a crisp white short-sleeve Oxford cotton shirt and light sand-beige chinos; Woman: young Indonesian woman in her late 20s, shoulder-length dark hair worn loosely and neatly, wearing a pastel butter-yellow light cotton cardigan over a white top and light cream trousers. Convert the 3 black-and-white pencil sketch panels in Row 2 (Panel 3, Panel 4, Panel 5) into a bright, clean, realistic live-action vertical 9:16 video with airy natural morning sunlight streaming through wide windows and crisp shallow 35mm depth of field. 0-3.3s: medium shot of the man (crisp white short-sleeve Oxford shirt and light sand-beige chinos) walking gently toward the dining table with calm humble posture. 3.3-6.6s: medium close-up as he sits quietly beside the woman (pastel butter-yellow cardigan over white top) with a sincere softened expression. 6.6-10s: medium close-up of the woman taking a calm slow breath as the tension in her eyes softens while he waits patiently in bright daylight. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, keep the exact same outfit color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r2_2$,
    $r3_2$Character & Wardrobe Lock (this storyboard only — identical across Row 1, Row 2, Row 3): Man: young Indonesian man in his late 20s, neat short dark hair without glasses, wearing a crisp white short-sleeve Oxford cotton shirt and light sand-beige chinos; Woman: young Indonesian woman in her late 20s, shoulder-length dark hair worn loosely and neatly, wearing a pastel butter-yellow light cotton cardigan over a white top and light cream trousers. Convert the 2 black-and-white pencil sketch panels in Row 3 (Panel 6 and Panel 7) into a bright, clean, realistic live-action vertical 9:16 video illuminated by fresh cheerful morning sunshine and crisp natural colors. 0-5s: close-up of the woman's hand (pastel butter-yellow cardigan sleeve visible) gently sliding across the light oak dining table to rest softly over the man's hand (crisp white Oxford shirt cuff visible). 5-10s: airy bright wide shot of the couple sitting closer together at the sunlit dining table in restored peace. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, keep the exact same outfit color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r3_2$,
    $vo2$[00:00–00:10 · Row 1 / Panel 1–2]
Bagian tersulit setelah ucapan kita melukai orang terdekat bukan cuma rasa bersalahnya...
(jeda 1 detik)
tapi keberanian menurunkan gengsi.

[00:10–00:20 · Row 2 / Panel 3–5]
Kalau memang salah, dekati pelan-pelan.
(tarik napas pelan)
Ucapkan maaf untuk hal yang spesifik—tanpa kata "tapi"—lalu beri ia ruang untuk merespons.

[00:20–00:30 · Row 3 / Panel 6–7]
Minta maaf memang tidak langsung menghapus semua luka dalam sekejap.
Tapi di situlah pintu pemulihan mulai terbuka.
(jeda penutup 1,5 detik)$vo2$,
    $cap2$Meminta maaf tanpa membela diri memang tidak selalu mudah. Tapi mengakui kesalahan secara spesifik, tanpa kata 'tapi', dan memberi ruang bagi orang lain untuk merespons adalah langkah awal yang tulus untuk memperbaiki hubungan.$cap2$
  ),
  (
    'bella-galih',
    $t3$Berhenti Sebentar Bukan Berarti Menyerah$t3$,
    $pl3$Facebook$pl3$,
    $dur3$± 28 detik$dur3$,
    $aud3$Kelelahan fisik dan pikiran tapi merasa bersalah setiap kali ingin istirahat sebentar.$aud3$,
    $val3$Berserah lewat keberanian beristirahat$val3$,
    $st3$Konsep$st3$,
    $pr3$Siap Rekam$pr3$,
    $nar3$Galih$nar3$,
    $bib3$Matius 11:28 & Mazmur 127:2 — dunia tidak runtuh saat kita beristirahat; memulihkan tenaga juga bagian dari berusaha yang bertanggung jawab.$bib3$,
    $not3$Susunan baris: 4 + 2 + 1 (7 scene). Karakter: Pria sendiri. Baju terkunci per storyboard: kemeja linen powder blue lengan digulung + chino stone beige. Pencahayaan siang cerah langit biru. Status Konsep. Pertanyaan penggalian: 'Kapan terakhir kali kamu memaksa kerja terus padahal tubuh sudah minta berhenti, lalu akhirnya berani menutup laptop?'$not3$,
    $sb3$Buat SATU gambar lembar storyboard video berukuran vertikal (rasio 9:16) dengan resolusi setinggi mungkin. SEMUA teks di dalam gambar harus berbahasa Indonesia dan ditulis persis seperti yang ada di dalam tanda kutip di bawah ini. Jangan menambah teks lain, jangan memakai bahasa Inggris, jangan menerjemahkan, dan periksa ejaan setiap kata.

TATA LETAK LEMBAR
1. Bagian paling atas: judul besar "Berhenti Sebentar Bukan Berarti Menyerah".
2. Di bawah judul: bar informasi satu baris dengan 4 kolom bersisian:
 - "Tujuan": "Mengingatkan penonton yang kelelahan bahwa beristirahat juga bagian dari berusaha"
 - "Durasi Video": "± 28 detik"
 - "Format": "Vertikal 9:16 (Facebook Reels)"
 - "Tone & Nuansa": "Cerah, Segar, Lega, Menenangkan"
3. Di bawahnya: susunan 3 baris bertumpuk dengan total 7 panel berbingkai garis tipis, berurutan dari kiri ke kanan, atas ke bawah:
 - Baris 1: 4 panel sejajar sama lebar (Panel 1 s/d Panel 4).
 - Baris 2: 2 panel sejajar sama lebar lebih luas (Panel 5 s/d Panel 6).
 - Baris 3: 1 panel lebar penuh melintang (Panel 7).
Setiap panel terdiri dari: header di atas, gambar sketsa di tengah, baris teknis kecil, dan caption di bawah gambar (maksimal 2 baris, huruf jelas dan mudah dibaca).

TOKOH UTAMA (wajah, rambut, dan pakaian sama persis di semua panel)
Tokoh ilustratif: Pria muda Indonesia usia akhir 20-an, rambut hitam pendek rapi tanpa kacamata, mengenakan kemeja linen santai berkancing warna biru muda cerah dengan lengan digulung rapi ke siku dan celana chino warna beige terang. Properti dan latar konsisten: meja kerja kayu terang dekat jendela besar pada siang hari cerah dengan langit biru dan pepohonan hijau di luar, laptop, ponsel, cangkir kopi yang sudah dingin, dan kursi kerja.

ISI 7 PANEL

BARIS 1 (4 Panel)
Panel 1. Header: "01 | Scene 1". Gambar: Close-up jari tangan pria mengetik cepat di papan ketik laptop di atas meja kerja kayu terang bermandikan cahaya siang. Baris teknis: "Shot: CU | Sudut: Sedikit Tinggi". Caption: "Scene 1 – Terus mengejar pekerjaan tanpa henti."

Panel 2. Header: "02 | Scene 2". Gambar: Close-up layar ponsel di samping laptop menyala menandakan pesan masuk berturut-turut tanpa nama pengirim. Baris teknis: "Shot: CU | Sudut: Tinggi". Caption: "Scene 2 – Notifikasi datang silih berganti."

Panel 3. Header: "03 | Scene 3". Gambar: Close-up cangkir kopi setengah penuh yang sudah dingin tanpa uap di samping tumpukan catatan kerja di meja terang. Baris teknis: "Shot: CU | Sudut: Sejajar Mata". Caption: "Scene 3 – Kopi sudah dingin, badan belum sempat jeda."

Panel 4. Header: "04 | Scene 4". Gambar: Medium close-up pria memejamkan mata sambil memijat pangkal hidungnya yang lelah di depan layar laptop. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 4 – Mata perih tapi masih takut berhenti."

BARIS 2 (2 Panel)
Panel 5. Header: "05 | Scene 5". Gambar: Medium shot tangan pria perlahan menutup layar laptop dengan mantap dan meletakkan ponsel menjauh di meja kayu terang. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 5 – Memilih menutup layar sejenak."

Panel 6. Header: "06 | Scene 6". Gambar: Medium shot pria berjalan menuju jendela besar yang terbuka di siang cerah, menyandarkan bahu rileks sambil menarik napas panjang. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 6 – Memberi ruang tubuh untuk pulih."

BARIS 3 (1 Panel Penuh)
Panel 7. Header: "07 | Scene 7". Gambar: Wide shot cerah dari belakang bahu pria yang berdiri santai memandang langit biru cerah dan pepohonan hijau segar dari jendela terbuka sementara meja kerja dengan laptop tertutup tampak rapi. Di ruang kosong atas tertulis "Istirahat juga bagian dari berusaha." tanpa elemen promosi. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 7 – Penutup segar: berhenti sebentar untuk lanjut lagi."

GAYA VISUAL
Seluruh lembar berupa sketsa pensil hitam-putih (skala abu-abu), bersih, semi-realistis, tanpa warna sama sekali, termasuk bingkai dan teks. Tokoh utama harus konsisten di semua panel.$sb3$,
    $r1_3$Character & Wardrobe Lock (this storyboard only — identical across Row 1, Row 2, Row 3): Man: young Indonesian man in his late 20s, neat short dark hair without glasses, wearing a light powder-blue casual linen button-up shirt with sleeves rolled to the elbows and warm stone-beige chinos. Convert the 4 black-and-white pencil sketch panels in Row 1 (Panel 1, Panel 2, Panel 3, Panel 4) into a bright, clean, realistic live-action vertical 9:16 montage at a sunlit light-wood home desk in clear midday daylight with crisp vibrant colors and shallow 35mm depth of field. 0-2.5s: tight close-up of the man's hands (light powder-blue rolled-sleeve linen shirt cuff visible) typing rapidly on a laptop keyboard. 2.5-5s: overhead close-up of a smartphone lighting up quietly beside the laptop. 5-7.5s: close-up of a half-empty cold coffee mug beside crisp notebooks in bright daylight. 7.5-10s: medium close-up of the man in his light powder-blue linen shirt closing his eyes and slowly rubbing the bridge of his nose in fatigue. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, keep the exact same outfit color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r1_3$,
    $r2_3$Character & Wardrobe Lock (this storyboard only — identical across Row 1, Row 2, Row 3): Man: young Indonesian man in his late 20s, neat short dark hair without glasses, wearing a light powder-blue casual linen button-up shirt with sleeves rolled to the elbows and warm stone-beige chinos. Convert the 2 black-and-white pencil sketch panels in Row 2 (Panel 5 and Panel 6) into a bright, clean, realistic live-action vertical 9:16 video filled with fresh bright midday daylight, airy white curtains, and smooth unhurried camera motion. 0-5s: medium shot of the man (light powder-blue rolled-sleeve linen shirt and warm stone-beige chinos) deliberately closing his laptop lid gently and sliding his phone away across the bright wooden desk. 5-10s: medium shot as he steps slowly to a wide open sunlit window, resting his relaxed shoulder against the frame and taking a slow, full breath as fresh breeze moves the white curtain. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, keep the exact same outfit color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r2_3$,
    $r3_3$Character & Wardrobe Lock (this storyboard only — identical across Row 1, Row 2, Row 3): Man: young Indonesian man in his late 20s, neat short dark hair without glasses, wearing a light powder-blue casual linen button-up shirt with sleeves rolled to the elbows and warm stone-beige chinos. Convert the single black-and-white pencil sketch panel in Row 3 (Panel 7) into one continuous 10-second bright, clean, realistic live-action vertical 9:16 long take in crisp sunny daytime with a clear blue sky and lush vibrant green trees outside. Slow gentle push-in from behind the man (wearing the exact same light powder-blue rolled-sleeve linen shirt and warm stone-beige chinos) standing peacefully by the wide open sunlit window enjoying the fresh air, while the tidy desk with the closed laptop stays softly blurred in the foreground. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, keep the exact same outfit color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r3_3$,
    $vo3$[00:00–00:10 · Row 1 / Panel 1–4]
Kadang kita terus memaksa jalan padahal tenaga sudah habis...
(jeda 1 detik)
cuma karena takut dianggap berhenti berusaha.

[00:10–00:20 · Row 2 / Panel 5–6]
Tutup layarnya sebentar.
(tarik napas pelan)
Beristirahat saat tubuh benar-benar lelah itu bukan menyerah—itu cara kita menjaga langkah untuk esok hari.

[00:20–00:30 · Row 3 / Panel 7]
Dunia tidak akan runtuh hanya karena kamu menarik napas sejenak.
Istirahatlah dulu hari ini.
(jeda penutup 1,5 detik)$vo3$,
    $cap3$Merasa bersalah setiap kali ingin istirahat? Menutup layar sejenak saat tenaga habis bukan tanda menyerah. Memulihkan diri juga bagian dari berusaha yang bertanggung jawab.$cap3$
  ),
  (
    'bella-galih',
    $t4$Menunggu Bersama di Ruang yang Sama$t4$,
    $pl4$Facebook$pl4$,
    $dur4$± 29 detik$dur4$,
    $aud4$Sedang berada di musim tunggu yang panjang bersama pasangan atau keluarga dan mulai kehabisan sabar.$aud4$,
    $val4$Berserah sambil tetap merawat hari ini$val4$,
    $st4$Konsep$st4$,
    $pr4$Siap Rekam$pr4$,
    $nar4$Galih$nar4$,
    $bib4$Mazmur 27:14 & Yesaya 40:31 — menunggu bukan berarti hidup berhenti; kesetiaan dan rasa syukur dirawat lewat hal sederhana di depan mata.$bib4$,
    $not4$Susunan baris: 2 + 2 + 2 (6 scene). Karakter: Berdua. Baju terkunci per storyboard: Pria Henley light-olive + celana beige terang; Wanita blus linen peach-coral + kulot putih bersih. Pencahayaan siang cerah. Status Konsep. Pertanyaan penggalian: 'Saat kalian berada di fase menunggu yang lama bersama, kegiatan sederhana apa di rumah yang paling membantu menjaga hati tetap hangat?'$not4$,
    $sb4$Buat SATU gambar lembar storyboard video berukuran vertikal (rasio 9:16) dengan resolusi setinggi mungkin. SEMUA teks di dalam gambar harus berbahasa Indonesia dan ditulis persis seperti yang ada di dalam tanda kutip di bawah ini. Jangan menambah teks lain, jangan memakai bahasa Inggris, jangan menerjemahkan, dan periksa ejaan setiap kata.

TATA LETAK LEMBAR
1. Bagian paling atas: judul besar "Menunggu Bersama di Ruang yang Sama".
2. Di bawah judul: bar informasi satu baris dengan 4 kolom bersisian:
 - "Tujuan": "Menemani pasangan atau keluarga yang sedang di musim tunggu agar tetap merawat hari ini"
 - "Durasi Video": "± 29 detik"
 - "Format": "Vertikal 9:16 (Facebook Reels)"
 - "Tone & Nuansa": "Cerah, Hangat, Intim, Penuh Harap"
3. Di bawahnya: susunan 3 baris bertumpuk dengan total 6 panel berbingkai garis tipis, berurutan dari kiri ke kanan, atas ke bawah:
 - Baris 1: 2 panel sejajar sama lebar (Panel 1 s/d Panel 2).
 - Baris 2: 2 panel sejajar sama lebar (Panel 3 s/d Panel 4).
 - Baris 3: 2 panel sejajar sama lebar (Panel 5 s/d Panel 6).
Setiap panel terdiri dari: header di atas, gambar sketsa di tengah, baris teknis kecil, dan caption di bawah gambar (maksimal 2 baris, huruf jelas dan mudah dibaca).

TOKOH UTAMA (wajah, rambut, dan pakaian sama persis di semua panel)
Pasangan ilustratif Indonesia usia akhir 20-an: (1) Pria berambut pendek rapi tanpa kacamata, mengenakan kaus Henley lengan pendek warna hijau zaitun muda bersih dan celana katun beige terang; (2) Wanita berambut hitam sebahu dijepit rapi separuh ke belakang, mengenakan blus linen lengan tiga perempat warna peach-coral lembut dan celana kulot putih bersih. Latar konsisten: dapur terang berjendela besar dan meja makan kayu cerah pada siang hari yang terang alami.

ISI 6 PANEL

BARIS 1 (2 Panel)
Panel 1. Header: "01 | Scene 1". Gambar: Medium shot pasangan duduk bersebelahan di meja makan terang menatap selembar amplop dan layar ponsel yang belum membawa kabar baru di siang hari cerah. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 1 – Musim tunggu yang terasa berjalan lambat."

Panel 2. Header: "02 | Scene 2". Gambar: Medium close-up keduanya saling menoleh dengan senyum lembut tanpa saling menyalahkan di ruang makan yang terang alami. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 2 – Memilih tidak saling menyalahkan saat lelah."

BARIS 2 (2 Panel)
Panel 3. Header: "03 | Scene 3". Gambar: Medium shot pasangan berdiri berdampingan di dapur terang bermandikan sinar matahari mulai menyiapkan makan siang segar bersama, wanita memotong sayur dan pria mengaduk panci. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 3 – Tetap merawat rutinitas hangat hari ini."

Panel 4. Header: "04 | Scene 4". Gambar: Close-up tangan keduanya menata dua mangkuk hidangan hangat segar dan piring putih di atas meja makan kayu cerah yang sudah dirapikan. Baris teknis: "Shot: CU | Sudut: Sedikit Tinggi". Caption: "Scene 4 – Hal kecil yang tetap layak disyukuri."

BARIS 3 (2 Panel)
Panel 5. Header: "05 | Scene 5". Gambar: Medium shot pasangan duduk menikmati makan siang bersama di dekat jendela besar yang cerah, ekspresi tenang dan saling hadir penuh. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 5 – Jawaban belum datang, tapi rumah tetap hangat."

Panel 6. Header: "06 | Scene 6". Gambar: Bingkai terang meja makan kayu dengan dua mangkuk hidangan segar, gelas air bening, dan cahaya matahari siang bersih masuk dari jendela. Di ruang kosong atas tertulis "Menunggu bukan berarti hidup berhenti." tanpa elemen promosi. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 6 – Penutup reflektif tentang kesetiaan di masa tunggu."

GAYA VISUAL
Seluruh lembar berupa sketsa pensil hitam-putih (skala abu-abu), bersih, semi-realistis, tanpa warna sama sekali, termasuk bingkai dan teks. Tokoh utama harus konsisten di semua panel.$sb4$,
    $r1_4$Character & Wardrobe Lock (this storyboard only — identical across Row 1, Row 2, Row 3): Man: young Indonesian man in his late 20s, neat short dark hair without glasses, wearing a clean light-olive short-sleeve Henley shirt and light beige cotton pants; Woman: young Indonesian woman in her late 20s, shoulder-length dark hair clipped cleanly half-up, wearing a soft peach-coral three-quarter-sleeve linen blouse and crisp white wide-leg trousers. Convert the 2 black-and-white pencil sketch panels in Row 1 (Panel 1 and Panel 2) into a bright, clean, realistic live-action vertical 9:16 video of the couple at a light wooden dining table in crisp sunny midday light with airy white walls and fresh natural colors. 0-5s: medium shot of them sitting quietly side by side (man in clean light-olive short-sleeve Henley shirt and light beige pants; woman in soft peach-coral three-quarter-sleeve linen blouse and crisp white wide-leg trousers) looking at an unopened envelope and a still smartphone on the sunlit table. 5-10s: medium close-up as they gently turn to each other, sharing a tender understanding smile without blame. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, keep the exact same outfit color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r1_4$,
    $r2_4$Character & Wardrobe Lock (this storyboard only — identical across Row 1, Row 2, Row 3): Man: young Indonesian man in his late 20s, neat short dark hair without glasses, wearing a clean light-olive short-sleeve Henley shirt and light beige cotton pants; Woman: young Indonesian woman in her late 20s, shoulder-length dark hair clipped cleanly half-up, wearing a soft peach-coral three-quarter-sleeve linen blouse and crisp white wide-leg trousers. Convert the 2 black-and-white pencil sketch panels in Row 2 (Panel 3 and Panel 4) into a bright, clean, realistic live-action vertical 9:16 video in a sunlit modern modest Indonesian kitchen filled with crisp bright daylight and vibrant fresh ingredient colors. 0-5s: medium shot of the couple standing side by side preparing a fresh homemade lunch together—the woman (soft peach-coral linen blouse) slices crisp green vegetables while the man (clean light-olive Henley shirt) stirs a simmering pot with calm easy rhythm. 5-10s: close-up of their hands setting two bright ceramic bowls of fresh soup and white plates neatly onto the sunlit wooden table. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, keep the exact same outfit color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r2_4$,
    $r3_4$Character & Wardrobe Lock (this storyboard only — identical across Row 1, Row 2, Row 3): Man: young Indonesian man in his late 20s, neat short dark hair without glasses, wearing a clean light-olive short-sleeve Henley shirt and light beige cotton pants; Woman: young Indonesian woman in her late 20s, shoulder-length dark hair clipped cleanly half-up, wearing a soft peach-coral three-quarter-sleeve linen blouse and crisp white wide-leg trousers. Convert the 2 black-and-white pencil sketch panels in Row 3 (Panel 5 and Panel 6) into a bright, clean, realistic live-action vertical 9:16 video bathed in cheerful natural midday sunlight streaming through large windows with crisp fresh color tones. 0-5s: medium shot of the couple (wearing the exact same light-olive Henley shirt and soft peach-coral linen blouse) peacefully enjoying their fresh lunch together with relaxed smiles and unhurried presence. 5-10s: bright airy wide shot of the sunlit wooden dining table with the two bowls, clear water glasses, and crisp daylight filling the room. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, keep the exact same outfit color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r3_4$,
    $vo4$[00:00–00:10 · Row 1 / Panel 1–2]
Ada musim dalam hidup ketika kita sudah berusaha, tapi pintu yang ditunggu belum juga terbuka.
(jeda 1 detik)
Rasanya lama sekali.

[00:10–00:20 · Row 2 / Panel 3–4]
Tapi menunggu bukan berarti hidup harus berhenti hari ini.
(tarik napas pelan)
Kita masih bisa memasak makanan sederhana dan merawat hangatnya rumah.

[00:20–00:30 · Row 3 / Panel 5–6]
Jawabannya memang belum terlihat sekarang.
Tapi selama kita tetap berjalan bersama, hari ini tetap punya ruang untuk disyukuri.
(jeda penutup 1,5 detik)$vo4$,
    $cap4$Di musim tunggu yang terasa panjang, mudah sekali merasa hidup sedang berhenti. Padahal kita tetap bisa merawat hal-hal sederhana di depan mata—dan tetap bersyukur sambil menunggu jawaban yang tepat.$cap4$
  ),
  (
    'bella-galih',
    $t5$Mencoba Lagi dengan Langkah Lebih Pelan$t5$,
    $pl5$Facebook$pl5$,
    $dur5$± 29 detik$dur5$,
    $aud5$Ragu memulai kembali setelah sempat gagal atau membuat kesalahan yang membuat percaya diri turun.$aud5$,
    $val5$Harapan untuk mencoba lagi$val5$,
    $st5$Konsep$st5$,
    $pr5$Siap Rekam$pr5$,
    $nar5$Galih$nar5$,
    $bib5$Amsal 24:16 & Ratapan 3:22–23 — kegagalan bukan akhir cerita; selalu ada kesempatan baru untuk bangkit dan mencoba lagi dengan tenang.$bib5$,
    $not5$Susunan baris: 3 + 2 + 3 (8 scene). Karakter: Wanita sendiri. Baju terkunci per storyboard: sweter rajut hijau mint segar + celana putih gading. Pencahayaan pagi cerah. Status Konsep. Pertanyaan penggalian: 'Pernah ada satu hal yang sempat gagal lalu sempat bikin ragu mulai lagi? Apa yang akhirnya menguatkan untuk mencoba sekali lagi?'$not5$,
    $sb5$Buat SATU gambar lembar storyboard video berukuran vertikal (rasio 9:16) dengan resolusi setinggi mungkin. SEMUA teks di dalam gambar harus berbahasa Indonesia dan ditulis persis seperti yang ada di dalam tanda kutip di bawah ini. Jangan menambah teks lain, jangan memakai bahasa Inggris, jangan menerjemahkan, dan periksa ejaan setiap kata.

TATA LETAK LEMBAR
1. Bagian paling atas: judul besar "Mencoba Lagi dengan Langkah Lebih Pelan".
2. Di bawah judul: bar informasi satu baris dengan 4 kolom bersisian:
 - "Tujuan": "Menguatkan penonton yang sempat gagal agar berani mencoba lagi tanpa menghukum diri"
 - "Durasi Video": "± 29 detik"
 - "Format": "Vertikal 9:16 (Facebook Reels)"
 - "Tone & Nuansa": "Cerah, Segar, Jujur, Penuh Harap"
3. Di bawahnya: susunan 3 baris bertumpuk dengan total 8 panel berbingkai garis tipis, berurutan dari kiri ke kanan, atas ke bawah:
 - Baris 1: 3 panel sejajar sama lebar (Panel 1 s/d Panel 3).
 - Baris 2: 2 panel sejajar sama lebar lebih luas (Panel 4 s/d Panel 5).
 - Baris 3: 3 panel sejajar sama lebar (Panel 6 s/d Panel 8).
Setiap panel terdiri dari: header di atas, gambar sketsa di tengah, baris teknis kecil, dan caption di bawah gambar (maksimal 2 baris, huruf jelas dan mudah dibaca).

TOKOH UTAMA (wajah, rambut, dan pakaian sama persis di semua panel)
Tokoh ilustratif: Wanita muda Indonesia usia akhir 20-an, rambut hitam sebahu disanggul rendah rapi, mengenakan sweter rajut ringan warna hijau mint segar dan celana panjang putih gading. Properti dan latar konsisten: meja kayu cerah dekat jendela kamar pada pagi hari yang terang benderang, kertas catatan yang tercoret, kertas kosong baru, pulpen, dan gelas air bening.

ISI 8 PANEL

BARIS 1 (3 Panel)
Panel 1. Header: "01 | Scene 1". Gambar: Close-up selembar kertas catatan penuh coretan dan dua gumpalan kertas kusut di atas meja kayu terang bermandikan sinar pagi. Baris teknis: "Shot: CU | Sudut: Sedikit Tinggi". Caption: "Scene 1 – Percobaan sebelumnya belum berjalan sesuai harapan."

Panel 2. Header: "02 | Scene 2". Gambar: Medium shot wanita duduk terdiam di depan kertas tercoret itu di kamar pagi yang terang cerah, bahu turun dan tangan terlipat ragu di meja. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 2 – Rasa gagal sering membuat takut mulai lagi."

Panel 3. Header: "03 | Scene 3". Gambar: Medium close-up wajah wanita menatap kertas kosong di tumpukan samping dengan ekspresi bimbang namun perlahan melunak di cahaya pagi bersih. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 3 – Antara berhenti atau mencoba cara baru."

BARIS 2 (2 Panel)
Panel 4. Header: "04 | Scene 4". Gambar: Close-up kedua tangan wanita menyingkirkan kertas kusut ke pinggir meja lalu meratakan satu lembar kertas bersih baru di depannya. Baris teknis: "Shot: CU | Sudut: Tinggi". Caption: "Scene 4 – Memberi diri sendiri kesempatan baru."

Panel 5. Header: "05 | Scene 5". Gambar: Medium close-up wanita menarik napas pelan di bawah cahaya matahari pagi cerah dari jendela, ekspresi jauh lebih segar dan mantap. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 5 – Mulai lagi tanpa menghukum diri sendiri."

BARIS 3 (3 Panel)
Panel 6. Header: "06 | Scene 6". Gambar: Over-the-shoulder tangan wanita mulai menulis baris pertama dengan tempo tenang dan rapi di lembar kertas baru. Baris teknis: "Shot: OTS | Sudut: Sedikit Tinggi". Caption: "Scene 6 – Melangkah lebih pelan tapi lebih jernih."

Panel 7. Header: "07 | Scene 7". Gambar: Medium close-up wanita tersenyum cerah yang tulus saat melihat tulisan pertamanya mulai terbentuk di kertas. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 7 – Tidak perlu langsung sempurna hari ini."

Panel 8. Header: "08 | Scene 8". Gambar: Bingkai terang lembar kertas bersih dengan beberapa baris rapi, pulpen, dan gelas air bening di atas meja kayu cerah diterpa cahaya pagi segar. Di atas tertulis "Gagal kemarin bukan akhir ceritamu." tanpa elemen promosi. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 8 – Penutup reflektif tentang harapan baru."

GAYA VISUAL
Seluruh lembar berupa sketsa pensil hitam-putih (skala abu-abu), bersih, semi-realistis, tanpa warna sama sekali, termasuk bingkai dan teks. Tokoh utama harus konsisten di semua panel.$sb5$,
    $r1_5$Character & Wardrobe Lock (this storyboard only — identical across Row 1, Row 2, Row 3): Woman: young Indonesian woman in her late 20s, shoulder-length dark hair tied neatly in a low bun, wearing a fresh soft mint-green lightweight knit sweater and ivory-white relaxed trousers. Convert the 3 black-and-white pencil sketch panels in Row 1 (Panel 1, Panel 2, Panel 3) into a bright, clean, realistic live-action vertical 9:16 video at a sunlit light-wood desk in crisp fresh morning daylight with bright airy cream walls and clean natural colors. 0-3.3s: close-up of crossed-out notebook pages and two crumpled paper balls resting on the sunlit wooden table. 3.3-6.6s: medium shot of the woman (fresh soft mint-green lightweight knit sweater and ivory-white relaxed trousers) sitting still with slightly lowered shoulders and hesitant folded hands. 6.6-10s: medium close-up as her eyes gently shift toward a fresh stack of blank white paper beside her in crisp morning light. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, keep the exact same outfit color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r1_5$,
    $r2_5$Character & Wardrobe Lock (this storyboard only — identical across Row 1, Row 2, Row 3): Woman: young Indonesian woman in her late 20s, shoulder-length dark hair tied neatly in a low bun, wearing a fresh soft mint-green lightweight knit sweater and ivory-white relaxed trousers. Convert the 2 black-and-white pencil sketch panels in Row 2 (Panel 4 and Panel 5) into a bright, clean, realistic live-action vertical 9:16 video filled with radiant clear morning sunlight streaming through a wide window and shallow 35mm depth of field. 0-5s: overhead close-up of the woman's hands (fresh soft mint-green knit sweater sleeves visible) calmly brushing the crumpled papers aside and smoothing down a single clean blank sheet on the bright desk. 5-10s: medium close-up of her inhaling slowly in bright morning sunshine, tension leaving her shoulders and a fresh hopeful look returning to her eyes. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, keep the exact same outfit color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r2_5$,
    $r3_5$Character & Wardrobe Lock (this storyboard only — identical across Row 1, Row 2, Row 3): Woman: young Indonesian woman in her late 20s, shoulder-length dark hair tied neatly in a low bun, wearing a fresh soft mint-green lightweight knit sweater and ivory-white relaxed trousers. Convert the 3 black-and-white pencil sketch panels in Row 3 (Panel 6, Panel 7, Panel 8) into a bright, clean, realistic live-action vertical 9:16 video bathed in crisp sparkling morning daylight with vibrant fresh colors. 0-3.3s: over-the-shoulder view of the woman (fresh soft mint-green knit sweater, neat low bun) steadily writing the first calm neat line on the fresh sheet with a pen. 3.3-6.6s: medium close-up as a bright genuine small smile forms on her face while looking at the page. 6.6-10s: serene sunlit wide shot of the clean paper with fresh handwritten lines, resting pen, and clear glass of water glowing in crisp morning light. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, keep the exact same outfit color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r3_5$,
    $vo5$[00:00–00:10 · Row 1 / Panel 1–3]
Setelah sempat gagal sekali, bagian terberatnya sering bukan mengulang pekerjaannya...
(jeda 1 detik)
tapi melawan rasa takut gagal lagi.

[00:10–00:20 · Row 2 / Panel 4–5]
Singkirkan dulu kertas yang kusut.
(tarik napas pelan)
Kamu boleh memberi dirimu lembar baru, tanpa terus menghukum kesalahan kemarin.

[00:20–00:30 · Row 3 / Panel 6–8]
Mulai saja dengan langkah yang lebih pelan dan lebih jernih.
Gagal kemarin tidak pernah berarti ceritamu sudah selesai.
(jeda penutup 1,5 detik)$vo5$,
    $cap5$Sempat gagal bukan berarti kamu harus berhenti di situ. Beri dirimu lembar baru, tarik napas, lalu coba lagi dengan langkah yang lebih pelan dan lebih jernih.$cap5$
  )
returning id, tenant_slug, story_status, production_status, estimated_duration, title;

commit;
