-- ==============================================================================
-- Seed: 5 Ide Konten Healthy Lengkap (Storyboard 3 Baris + 3 Row Animasi + VO <= 30 dtk)
-- Profil: Mbakb / Bella (mbakb) — Olahraga Lari, Main Basket & Active Healthy Lifestyle
-- Karakter: 100% Wanita (Bella), 0% Pria · Pencahayaan: 100% Cerah Pagi/Siang
-- Idempotent: aman dijalankan ulang tanpa duplikasi judul per tenant
-- ==============================================================================

begin;

with payload(
  tenant_slug, title, platform, estimated_duration, audience_state, core_value,
  story_status, production_status, narrator, health_reference, internal_notes,
  storyboard_prompt, row1_animation_prompt, row2_animation_prompt, row3_animation_prompt,
  voiceover_script, caption
) as (
  values
  (
    'mbakb',
    $t1$Lari Pelan Itu Tetap Lari$t1$,
    $pl1$TikTok / Reels$pl1$,
    $dur1$± 28 detik$dur1$,
    $aud1$Pemula yang minder karena pace larinya masih lambat dan takut dibanding-bandingkan.$aud1$,
    $val1$Konsistensi lari ramah pemula tanpa membandingkan pace$val1$,
    $st1$Konsep$st1$,
    $pr1$Siap Rekam$pr1$,
    $nar1$Bella$nar1$,
    $ref1$Prinsip easy run / conversational pace: berlari santai di zona napas nyaman membantu membangun daya tahan secara konsisten tanpa cepat kelelahan.$ref1$,
    $not1$Fokus: Lari. Susunan baris: 3 + 2 + 1 (6 scene). Karakter: 100% wanita (Bella). Outfit terkunci: singlet hijau mint + celana abu-abu terang + sepatu putih. Cahaya pagi cerah. Pertanyaan penggalian Bella: 'Kapan Bella pertama kali merasa berdamai dengan pace santai saat lari pagi?'$not1$,
    $sb1$Buat SATU gambar lembar storyboard video berukuran vertikal (rasio 9:16) dengan resolusi setinggi mungkin. SEMUA teks di dalam gambar harus berbahasa Indonesia dan ditulis persis seperti yang ada di dalam tanda kutip di bawah ini. Jangan menambah teks lain, jangan memakai bahasa Inggris, jangan menerjemahkan, dan periksa ejaan setiap kata.

TATA LETAK LEMBAR
1. Bagian paling atas: judul besar "Lari Pelan Itu Tetap Lari".
2. Di bawah judul: bar informasi satu baris dengan 4 kolom bersisian:
 - "Tujuan": "Menemani pelari pemula agar percaya diri menikmati lari santai tanpa minder soal pace"
 - "Durasi Video": "± 28 detik"
 - "Format": "Vertikal 9:16 (TikTok / Reels)"
 - "Tone & Nuansa": "Cerah, Segar, Sportif, Suportif"
3. Di bawahnya: susunan 3 baris bertumpuk dengan total 6 panel berbingkai garis tipis, berurutan dari kiri ke kanan, atas ke bawah:
 - Baris 1: 3 panel sejajar sama lebar (Panel 1 s/d Panel 3).
 - Baris 2: 2 panel sejajar sama lebar lebih luas (Panel 4 s/d Panel 5).
 - Baris 3: 1 panel lebar penuh melintang (Panel 6).
Setiap panel terdiri dari: header di atas, gambar sketsa di tengah, baris teknis kecil, dan caption di bawah gambar (maksimal 2 baris, huruf jelas dan mudah dibaca).

TOKOH UTAMA (wajah, rambut, dan pakaian sama persis di semua panel — HANYA WANITA, TANPA PRIA)
Bella, wanita muda Indonesia usia pertengahan 20-an, tubuh atletis sehat, rambut hitam diikat kuda tinggi rapi, mengenakan singlet lari warna hijau mint segar, celana pendek lari abu-abu terang, jam olahraga putih, dan sepatu lari putih bersih. Latar konsisten: lintasan lari taman kota yang luas, pepohonan hijau rimbun, langit biru pagi yang cerah dan terang.

ISI 6 PANEL

BARIS 1 (3 Panel)
Panel 1. Header: "01 | Scene 1". Gambar: Close-up pergelangan tangan Bella melihat jam olahraga putihnya saat berdiri di tepi lintasan lari taman pagi cerah dengan ekspresi sedikit ragu. Baris teknis: "Shot: CU | Sudut: Sedikit Tinggi". Caption: "Scene 1 – Sempat minder melihat angka pace di jam."

Panel 2. Header: "02 | Scene 2". Gambar: Medium shot Bella berhenti sejenak di lintasan lari taman yang terang, kedua tangan di pinggang sambil mengatur napas yang sempat memburu. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 2 – Terlalu memaksa cepat justru cepat lelah."

Panel 3. Header: "03 | Scene 3". Gambar: Medium close-up Bella menatap pepohonan hijau cerah di taman pagi lalu menggeleng kecil sambil tersenyum tipis memilih melambat. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 3 – Memilih menikmati ritme napas sendiri."

BARIS 2 (2 Panel)
Panel 4. Header: "04 | Scene 4". Gambar: Medium shot Bella mulai joging pelan dengan postur rileks dan ayunan tangan santai di jalur taman pagi yang bermandikan sinar matahari cerah. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 4 – Langkah lebih santai, napas terasa lega."

Panel 5. Header: "05 | Scene 5". Gambar: Close-up langkah sepatu lari putih Bella menapak ritmis dan ringan di jalur lari bersih diterpa cahaya pagi segar. Baris teknis: "Shot: CU | Sudut: Rendah". Caption: "Scene 5 – Pelan tapi terus bergerak maju."

BARIS 3 (1 Panel Penuh)
Panel 6. Header: "06 | Scene 6". Gambar: Wide shot cerah dan segar Bella berlari santai penuh senyum menyusuri lintasan taman hijau di bawah langit pagi biru cerah tanpa ada orang lain yang mendominasi bingkai. Di ruang kosong atas tertulis "Lari pelan itu tetap lari." tanpa elemen jualan. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 6 – Penutup segar: konsisten jauh lebih penting."

GAYA VISUAL
Seluruh lembar berupa sketsa pensil hitam-putih (skala abu-abu), bersih, semi-realistis, tanpa warna sama sekali, termasuk bingkai dan teks. Tokoh utama wanita harus konsisten di semua panel tanpa karakter pria.$sb1$,
    $r1_1$Character & Wardrobe Lock (this storyboard only — woman only, no men, identical across Row 1, Row 2, Row 3): Bella, an athletic young Indonesian woman in her mid-20s with a bright natural face, dark hair tied in a neat high ponytail, wearing a fresh mint-green running singlet, light charcoal running shorts, a white sports watch, and crisp white running sneakers. Convert the 3 black-and-white pencil sketch panels in Row 1 (Panel 1, Panel 2, Panel 3) into a bright, clean, energetic yet natural realistic live-action vertical 9:16 video on a sunny green city park running track under a clear bright morning sky with crisp vivid colors and 35mm shallow depth of field. 0-3.3s: close-up of Bella checking her white sports watch at the track edge with slight hesitation, mint-green singlet visible. 3.3-6.6s: medium shot of her pausing with hands on hips catching her breath in clear bright morning sunlight. 6.6-10s: medium close-up as she looks up at bright green sunlit trees and gives a small relaxed smile deciding to slow down. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, woman character only with no men in frame, keep the exact same sportswear color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r1_1$,
    $r2_1$Character & Wardrobe Lock (this storyboard only — woman only, no men, identical across Row 1, Row 2, Row 3): Bella, an athletic young Indonesian woman in her mid-20s with a bright natural face, dark hair tied in a neat high ponytail, wearing a fresh mint-green running singlet, light charcoal running shorts, a white sports watch, and crisp white running sneakers. Convert the 2 black-and-white pencil sketch panels in Row 2 (Panel 4 and Panel 5) into a bright, clean, realistic live-action vertical 9:16 video bathed in crisp sparkling morning sunshine and fresh vibrant park greenery. 0-5s: smooth tracking medium shot of Bella (mint-green running singlet, light charcoal shorts, high ponytail) jogging easily at a relaxed smiling pace along the sunlit park path. 5-10s: low-angle tracking close-up of her crisp white running sneakers stepping rhythmically and lightly across the bright clean track. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, woman character only with no men in frame, keep the exact same sportswear color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r2_1$,
    $r3_1$Character & Wardrobe Lock (this storyboard only — woman only, no men, identical across Row 1, Row 2, Row 3): Bella, an athletic young Indonesian woman in her mid-20s with a bright natural face, dark hair tied in a neat high ponytail, wearing a fresh mint-green running singlet, light charcoal running shorts, a white sports watch, and crisp white running sneakers. Convert the single black-and-white pencil sketch panel in Row 3 (Panel 6) into one continuous 10-second bright, clean, uplifting realistic live-action vertical 9:16 long take under a vivid blue morning sky with fresh sunlight filtering through bright green park trees. Smooth wide tracking shot following Bella (mint-green running singlet, light charcoal running shorts, crisp white sneakers, high ponytail) jogging happily and effortlessly down the sunlit tree-lined running path with a genuine refreshed smile. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, woman character only with no men in frame, keep the exact same sportswear color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r3_1$,
    $vo1$[00:00–00:10 · Row 1 / Panel 1–3]
Sering minder pas lari karena merasa pace masih pelan?
(jeda 1 detik)
Tenang, kamu tidak sedang lomba melawan siapa-siapa pagi ini.

[00:10–00:20 · Row 2 / Panel 4–5]
Turunkan temponya sampai napasmu terasa nyaman.
(tarik napas segar)
Lari santai bikin badan lebih menikmati geraknya, bukan cuma capek di awal.

[00:20–00:30 · Row 3 / Panel 6]
Mau cepat atau pelan, selama kamu tetap melangkah keluar pagi ini...
lari pelan itu tetap lari.
(jeda penutup 1 detik)$vo1$,
    $cap1$Masih sering minder lihat pace lari orang lain? Coba lari santai dulu di ritme napas yang nyaman. Yang penting badan senang bergerak dan konsisten—lari pelan itu tetap lari!$cap1$
  ),
  (
    'mbakb',
    $t2$Trik 5 Menit Mengalahkan Malas Lari Pagi$t2$,
    $pl2$TikTok / Reels$pl2$,
    $dur2$± 28 detik$dur2$,
    $aud2$Tahu olahraga itu baik tapi berat sekali melawan rasa malas saat baru bangun pagi.$aud2$,
    $val2$Memulai kebiasaan sehat dari komitmen kecil 5 menit$val2$,
    $st2$Konsep$st2$,
    $pr2$Siap Rekam$pr2$,
    $nar2$Bella$nar2$,
    $ref2$Aturan 5 menit (5-minute rule): menurunkan hambatan awal dengan cukup pakai sepatu dan keluar rumah 5 menit membantu membangun kebiasaan lari rutin.$ref2$,
    $not2$Fokus: Lari. Susunan baris: 4 + 2 + 1 (7 scene). Karakter: 100% wanita (Bella). Outfit terkunci: kaus dri-fit koral lembut + celana lari putih bersih + sepatu krem-putih, rambut kepang. Cahaya pagi cerah. Pertanyaan penggalian Bella: 'Apa ritual kecil yang paling ampuh bikin Bella akhirnya keluar pintu saat lagi malas lari?'$not2$,
    $sb2$Buat SATU gambar lembar storyboard video berukuran vertikal (rasio 9:16) dengan resolusi setinggi mungkin. SEMUA teks di dalam gambar harus berbahasa Indonesia dan ditulis persis seperti yang ada di dalam tanda kutip di bawah ini. Jangan menambah teks lain, jangan memakai bahasa Inggris, jangan menerjemahkan, dan periksa ejaan setiap kata.

TATA LETAK LEMBAR
1. Bagian paling atas: judul besar "Trik 5 Menit Mengalahkan Malas Lari Pagi".
2. Di bawah judul: bar informasi satu baris dengan 4 kolom bersisian:
 - "Tujuan": "Membantu penonton melawan rasa malas olahraga dengan langkah awal lima menit saja"
 - "Durasi Video": "± 28 detik"
 - "Format": "Vertikal 9:16 (TikTok / Reels)"
 - "Tone & Nuansa": "Cerah, Energik, Relatable, Ringan"
3. Di bawahnya: susunan 3 baris bertumpuk dengan total 7 panel berbingkai garis tipis, berurutan dari kiri ke kanan, atas ke bawah:
 - Baris 1: 4 panel sejajar sama lebar (Panel 1 s/d Panel 4).
 - Baris 2: 2 panel sejajar sama lebar lebih luas (Panel 5 s/d Panel 6).
 - Baris 3: 1 panel lebar penuh melintang (Panel 7).
Setiap panel terdiri dari: header di atas, gambar sketsa di tengah, baris teknis kecil, dan caption di bawah gambar (maksimal 2 baris, huruf jelas dan mudah dibaca).

TOKOH UTAMA (wajah, rambut, dan pakaian sama persis di semua panel — HANYA WANITA, TANPA PRIA)
Bella, wanita muda Indonesia usia pertengahan 20-an, rambut hitam dikepang rapi ke belakang, mengenakan kaus olahraga dri-fit warna koral lembut, celana pendek lari putih bersih, dan sepatu lari krem-putih. Latar konsisten: kamar dan teras rumah yang terang bermandikan matahari pagi, dilanjutkan trotoar kompleks hijau yang cerah dan bersih.

ISI 7 PANEL

BARIS 1 (4 Panel)
Panel 1. Header: "01 | Scene 1". Gambar: Medium close-up Bella duduk di tepi meja teras terang menatap sepatu larinya di lantai dengan wajah masih mengantuk dan malas. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 1 – Bagian paling berat memang sebelum mulai."

Panel 2. Header: "02 | Scene 2". Gambar: Close-up tangan Bella mengikat tali sepatu lari krem-putih dengan cepat dan rapi di teras rumah terang pagi hari. Baris teknis: "Shot: CU | Sudut: Sedikit Tinggi". Caption: "Scene 2 – Cukup pakai sepatu dulu tanpa banyak mikir."

Panel 3. Header: "03 | Scene 3". Gambar: Close-up tangan Bella mengisi botol minum bening dengan air dingin segar di dapur terang pagi hari. Baris teknis: "Shot: CU | Sudut: Sejajar Mata". Caption: "Scene 3 – Siapkan minum dan langsung bergerak."

Panel 4. Header: "04 | Scene 4". Gambar: Medium shot Bella membuka pagar rumah yang terang bermandikan sinar matahari pagi dengan langkah mantap. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 4 – Begitu keluar pintu, rasa malas mulai kalah."

BARIS 2 (2 Panel)
Panel 5. Header: "05 | Scene 5". Gambar: Medium shot Bella melakukan peregangan dinamis ringan mengayunkan kaki dan bahu di trotoar teduh pagi yang cerah. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 5 – Mulai pemanasan ringan lima menit dulu."

Panel 6. Header: "06 | Scene 6". Gambar: Medium shot Bella mulai berlari ringan di jalur kompleks hijau penuh sinar matahari pagi dengan senyum yang mulai muncul alami. Baris teknis: "Shot: MS | Sudut: Sedikit Rendah". Caption: "Scene 6 – Setelah menit kelima, badan malah ketagihan."

BARIS 3 (1 Panel Penuh)
Panel 7. Header: "07 | Scene 7". Gambar: Wide shot cerah Bella berlari ringan penuh semangat di jalanan hijau bersih pagi hari di bawah langit biru cerah. Di ruang kosong atas tertulis "Cukup mulai lima menit dulu." tanpa elemen promosi. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 7 – Penutup energik: mulai kecil, badan segar."

GAYA VISUAL
Seluruh lembar berupa sketsa pensil hitam-putih (skala abu-abu), bersih, semi-realistis, tanpa warna sama sekali, termasuk bingkai dan teks. Tokoh utama wanita harus konsisten di semua panel tanpa karakter pria.$sb2$,
    $r1_2$Character & Wardrobe Lock (this storyboard only — woman only, no men, identical across Row 1, Row 2, Row 3): Bella, an energetic young Indonesian woman in her mid-20s with a warm natural face, dark hair neatly braided back, wearing a soft coral breathable dri-fit t-shirt, crisp white running shorts, and cream-white athletic sneakers. Convert the 4 black-and-white pencil sketch panels in Row 1 (Panel 1, Panel 2, Panel 3, Panel 4) into a bright, clean, crisp realistic live-action vertical 9:16 morning montage filled with fresh sunlight and clean vivid colors. 0-2.5s: medium close-up of Bella (soft coral dri-fit t-shirt, white running shorts, neat braid) sitting sleepily looking at her sneakers on the sunny porch. 2.5-5s: close-up of her hands briskly tying her cream-white running sneakers. 5-7.5s: close-up of her filling a clear sports bottle with cool fresh water in a bright sunlit kitchen. 7.5-10s: medium shot of her opening the sunlit front gate stepping outside into crisp morning air. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, woman character only with no men in frame, keep the exact same sportswear color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r1_2$,
    $r2_2$Character & Wardrobe Lock (this storyboard only — woman only, no men, identical across Row 1, Row 2, Row 3): Bella, an energetic young Indonesian woman in her mid-20s with a warm natural face, dark hair neatly braided back, wearing a soft coral breathable dri-fit t-shirt, crisp white running shorts, and cream-white athletic sneakers. Convert the 2 black-and-white pencil sketch panels in Row 2 (Panel 5 and Panel 6) into a bright, clean, realistic live-action vertical 9:16 video on a sunny leafy neighborhood sidewalk in clear morning daylight with shallow 35mm depth of field. 0-5s: medium shot of Bella (soft coral dri-fit t-shirt, crisp white running shorts, neat braid, cream-white sneakers) doing cheerful light dynamic shoulder rolls and leg swings. 5-10s: smooth tracking medium shot as she breaks into an easy smiling morning jog down the sunlit green sidewalk. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, woman character only with no men in frame, keep the exact same sportswear color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r2_2$,
    $r3_2$Character & Wardrobe Lock (this storyboard only — woman only, no men, identical across Row 1, Row 2, Row 3): Bella, an energetic young Indonesian woman in her mid-20s with a warm natural face, dark hair neatly braided back, wearing a soft coral breathable dri-fit t-shirt, crisp white running shorts, and cream-white athletic sneakers. Convert the single black-and-white pencil sketch panel in Row 3 (Panel 7) into one continuous 10-second bright, clean, energetic realistic live-action vertical 9:16 long take along a sunlit tree-lined road under a bright clear blue morning sky. Smooth forward-moving wide shot of Bella (soft coral dri-fit t-shirt, crisp white running shorts, neat braid, cream-white sneakers) running lightly and joyfully into the fresh sunlit morning with vibrant green leaves glowing around her. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, woman character only with no men in frame, keep the exact same sportswear color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r3_2$,
    $vo2$[00:00–00:10 · Row 1 / Panel 1–4]
Bagian paling berat dari olahraga pagi itu bukan larinya...
(jeda 1 detik)
tapi 5 menit pertama saat melawan rasa malas.

[00:10–00:20 · Row 2 / Panel 5–6]
Triknya sederhana: jangan pikirkan harus lari jauh.
Cukup ikat sepatu, keluar rumah, lalu janji ke diri sendiri cuma gerak lima menit dulu.

[00:20–00:30 · Row 3 / Panel 7]
Biasanya setelah lewat menit kelima, badan malah jadi segar dan pengin lanjut.
Coba mulai lima menit dulu pagi ini!
(jeda penutup 1 detik)$vo2$,
    $cap2$Lagi malas banget buat mulai olahraga pagi? Pakai trik 5 menit aja: cukup ikat sepatu, keluar rumah, dan gerak ringan 5 menit dulu. Biasanya setelah itu badan langsung semangat lanjut!$cap2$
  ),
  (
    'mbakb',
    $t3$Sepuluh Tembakan Pertama di Lapangan Pagi$t3$,
    $pl3$TikTok / Reels$pl3$,
    $dur3$± 29 detik$dur3$,
    $aud3$Cepat menyerah saat latihan olahraga atau skill baru belum langsung berhasil di percobaan awal.$aud3$,
    $val3$Melatih fokus dan ketenangan lewat latihan basket rutin$val3$,
    $st3$Konsep$st3$,
    $pr3$Siap Rekam$pr3$,
    $nar3$Bella$nar3$,
    $ref3$Latihan form shooting & free-throw basket melatih koordinasi tangan-mata, kontrol napas, dan konsistensi teknik lewat repetisi tenang.$ref3$,
    $not3$Fokus: Main Basket. Susunan baris: 2 + 3 + 2 (7 scene). Karakter: 100% wanita (Bella). Outfit terkunci: jersey basket biru langit + celana putih + headband putih + sepatu putih-biru. Cahaya pagi cerah di lapangan basket outdoor. Pertanyaan penggalian Bella: 'Latihan tembakan basket apa yang paling sering Bella lakukan buat pemanasan di lapangan?'$not3$,
    $sb3$Buat SATU gambar lembar storyboard video berukuran vertikal (rasio 9:16) dengan resolusi setinggi mungkin. SEMUA teks di dalam gambar harus berbahasa Indonesia dan ditulis persis seperti yang ada di dalam tanda kutip di bawah ini. Jangan menambah teks lain, jangan memakai bahasa Inggris, jangan menerjemahkan, dan periksa ejaan setiap kata.

TATA LETAK LEMBAR
1. Bagian paling atas: judul besar "Sepuluh Tembakan Pertama di Lapangan Pagi".
2. Di bawah judul: bar informasi satu baris dengan 4 kolom bersisian:
 - "Tujuan": "Menunjukkan serunya latihan basket untuk melatih fokus dan ketenangan tanpa takut meleset"
 - "Durasi Video": "± 29 detik"
 - "Format": "Vertikal 9:16 (TikTok / Reels)"
 - "Tone & Nuansa": "Cerah, Fokus, Sportif, Positif"
3. Di bawahnya: susunan 3 baris bertumpuk dengan total 7 panel berbingkai garis tipis, berurutan dari kiri ke kanan, atas ke bawah:
 - Baris 1: 2 panel sejajar sama lebar (Panel 1 s/d Panel 2).
 - Baris 2: 3 panel sejajar sama lebar (Panel 3 s/d Panel 5).
 - Baris 3: 2 panel sejajar sama lebar (Panel 6 s/d Panel 7).
Setiap panel terdiri dari: header di atas, gambar sketsa di tengah, baris teknis kecil, dan caption di bawah gambar (maksimal 2 baris, huruf jelas dan mudah dibaca).

TOKOH UTAMA (wajah, rambut, dan pakaian sama persis di semua panel — HANYA WANITA, TANPA PRIA)
Bella, wanita muda Indonesia usia pertengahan 20-an, atletis, rambut hitam diikat kuda tinggi dengan ikat kepala kain putih, mengenakan jersey basket tanpa lengan warna biru langit cerah, celana pendek basket putih, dan sepatu basket putih-biru. Properti dan latar konsisten: bola basket kulit oranye, lapangan basket outdoor yang bersih dan cerah bermandikan sinar matahari pagi dengan langit biru terang.

ISI 7 PANEL

BARIS 1 (2 Panel)
Panel 1. Header: "01 | Scene 1". Gambar: Medium shot Bella berdiri di garis tembakan bebas lapangan basket outdoor pagi cerah, memantulkan bola basket sekali lalu bersiap menembak. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 1 – Tembakan pertama di lapangan pagi yang cerah."

Panel 2. Header: "02 | Scene 2". Gambar: Wide shot bola basket memantul di bibir ring lalu meleset jatuh ke lapangan, Bella tersenyum kecil sambil berlari mengambil bola kembali. Baris teknis: "Shot: WS | Sudut: Sedikit Rendah". Caption: "Scene 2 – Meleset di awal itu bagian dari latihan."

BARIS 2 (3 Panel)
Panel 3. Header: "03 | Scene 3". Gambar: Medium close-up Bella memegang bola basket di dada, menarik napas tenang sambil menatap ring basket dengan fokus di bawah langit cerah. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 3 – Tarik napas dan rapikan posisi siku."

Panel 4. Header: "04 | Scene 4". Gambar: Medium shot Bella menekuk lutut lalu melompat ringan melepas tembakan basket dengan gerakan pergelangan tangan mulus. Baris teknis: "Shot: MS | Sudut: Sedikit Rendah". Caption: "Scene 4 – Lepas tembakan dengan ritme yang tenang."

Panel 5. Header: "05 | Scene 5". Gambar: Close-up bola basket oranye masuk bersih menembus jaring ring putih dengan latar langit biru pagi yang cerah. Baris teknis: "Shot: CU | Sudut: Rendah". Caption: "Scene 5 – Bola masuk bersih menembus jaring."

BARIS 3 (2 Panel)
Panel 6. Header: "06 | Scene 6". Gambar: Medium close-up Bella tersenyum puas dan segar sambil memutar bola basket ringan di tangannya di lapangan pagi cerah. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 6 – Rasa puas datang dari mau mencoba lagi."

Panel 7. Header: "07 | Scene 7". Gambar: Wide shot cerah lapangan basket outdoor dengan Bella berdiri santai memegang bola di pinggang di bawah langit biru cerah. Di ruang kosong atas tertulis "Meleset sekali? Ambil bola, coba lagi." tanpa elemen jualan. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 7 – Penutup sportif tentang ketekunan latihan."

GAYA VISUAL
Seluruh lembar berupa sketsa pensil hitam-putih (skala abu-abu), bersih, semi-realistis, tanpa warna sama sekali, termasuk bingkai dan teks. Tokoh utama wanita harus konsisten di semua panel tanpa karakter pria.$sb3$,
    $r1_3$Character & Wardrobe Lock (this storyboard only — woman only, no men, identical across Row 1, Row 2, Row 3): Bella, an athletic young Indonesian woman in her mid-20s with a determined cheerful face, dark hair in a neat high ponytail with a clean white fabric headband, wearing a bright sky-blue sleeveless basketball jersey, crisp white basketball shorts, and white-and-blue court sneakers. Convert the 2 black-and-white pencil sketch panels in Row 1 (Panel 1 and Panel 2) into a bright, clean, realistic live-action vertical 9:16 video on a sunny outdoor basketball court under a vivid clear blue morning sky with crisp bright colors. 0-5s: medium shot of Bella (bright sky-blue sleeveless basketball jersey, crisp white basketball shorts, white headband, high ponytail) dribbling an orange basketball once at the free-throw line and taking a shot. 5-10s: wide shot as the basketball bounces off the rim, and Bella gives an upbeat small smile while jogging lightly to rebound the ball. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, woman character only with no men in frame, keep the exact same sportswear color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r1_3$,
    $r2_3$Character & Wardrobe Lock (this storyboard only — woman only, no men, identical across Row 1, Row 2, Row 3): Bella, an athletic young Indonesian woman in her mid-20s with a determined cheerful face, dark hair in a neat high ponytail with a clean white fabric headband, wearing a bright sky-blue sleeveless basketball jersey, crisp white basketball shorts, and white-and-blue court sneakers. Convert the 3 black-and-white pencil sketch panels in Row 2 (Panel 3, Panel 4, Panel 5) into a bright, clean, dynamic realistic live-action vertical 9:16 video in crisp clear morning sunshine with vibrant blue sky and shallow 35mm depth of field. 0-3.3s: medium close-up of Bella (bright sky-blue jersey, white headband) holding the basketball calmly at chest height, inhaling steadily while focusing on the hoop. 3.3-6.6s: low-angle medium shot of her bending her knees smoothly and releasing a clean jump shot with crisp wrist follow-through. 6.6-10s: crisp close-up of the orange basketball swishing cleanly through the white hoop net against a vivid bright blue sky. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, woman character only with no men in frame, keep the exact same sportswear color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r2_3$,
    $r3_3$Character & Wardrobe Lock (this storyboard only — woman only, no men, identical across Row 1, Row 2, Row 3): Bella, an athletic young Indonesian woman in her mid-20s with a determined cheerful face, dark hair in a neat high ponytail with a clean white fabric headband, wearing a bright sky-blue sleeveless basketball jersey, crisp white basketball shorts, and white-and-blue court sneakers. Convert the 2 black-and-white pencil sketch panels in Row 3 (Panel 6 and Panel 7) into a bright, clean, uplifting realistic live-action vertical 9:16 video bathed in fresh morning sunshine on the outdoor court. 0-5s: medium close-up of Bella (bright sky-blue basketball jersey, white headband, high ponytail) smiling brightly and spinning the basketball lightly between her hands. 5-10s: crisp wide shot of Bella standing relaxed with the basketball tucked at her hip on the sunlit outdoor court beneath a clear bright blue sky. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, woman character only with no men in frame, keep the exact same sportswear color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r3_3$,
    $vo3$[00:00–00:10 · Row 1 / Panel 1–2]
Salah satu hal paling seru dari main basket pagi itu...
(jeda 1 detik)
tembakan pertama meleset itu biasa banget.

[00:10–00:20 · Row 2 / Panel 3–5]
Nggak perlu kesal. Ambil bolanya, tarik napas, rapikan posisi siku, lalu tembak lagi dengan tenang.
(jeda 1 detik)
Sampai akhirnya masuk bersih ke ring.

[00:20–00:30 · Row 3 / Panel 6–7]
Olahraga bukan soal langsung jago di percobaan pertama, tapi soal menikmati prosesnya.
Yuk gerak hari ini!
(jeda penutup 1 detik)$vo3$,
    $cap3$Main basket pagi itu cara paling seru buat melatih fokus. Tembakan awal meleset? Nggak masalah—ambil bolanya, atur napas, dan coba lagi sampai masuk bersih!$cap3$
  ),
  (
    'mbakb',
    $t4$Main Basket Bareng Biar Olahraga Terasa Main$t4$,
    $pl4$TikTok / Reels$pl4$,
    $dur4$± 28 detik$dur4$,
    $aud4$Cepat bosan saat olahraga sendirian sehingga susah menjaga jadwal rutin tiap minggu.$aud4$,
    $val4$Energi komunitas suportif membuat olahraga jadi menyenangkan$val4$,
    $st4$Konsep$st4$,
    $pr4$Siap Rekam$pr4$,
    $nar4$Bella$nar4$,
    $ref4$Olahraga sosial bersama teman meningkatkan rasa senang (enjoyment) dan kepatuhan rutinitas latihan mingguan dibanding berlatih sendirian terus-menerus.$ref4$,
    $not4$Fokus: Main Basket bersama teman wanita (100% wanita, 0% pria). Susunan baris: 2 + 2 + 2 (6 scene). Outfit terkunci: Bella kaus putih + celana hijau sage; teman wanita atasan basket kuning mentega pastel + celana putih. Cahaya pagi cerah. Pertanyaan penggalian Bella: 'Siapa teman main basket atau teman lari yang paling bikin sesi olahraga terasa cepat berlalu?'$not4$,
    $sb4$Buat SATU gambar lembar storyboard video berukuran vertikal (rasio 9:16) dengan resolusi setinggi mungkin. SEMUA teks di dalam gambar harus berbahasa Indonesia dan ditulis persis seperti yang ada di dalam tanda kutip di bawah ini. Jangan menambah teks lain, jangan memakai bahasa Inggris, jangan menerjemahkan, dan periksa ejaan setiap kata.

TATA LETAK LEMBAR
1. Bagian paling atas: judul besar "Main Basket Bareng Biar Olahraga Terasa Main".
2. Di bawah judul: bar informasi satu baris dengan 4 kolom bersisian:
 - "Tujuan": "Mengajak penonton mencoba olahraga bareng teman agar terasa seru dan tidak membosankan"
 - "Durasi Video": "± 28 detik"
 - "Format": "Vertikal 9:16 (TikTok / Reels)"
 - "Tone & Nuansa": "Cerah, Ceria, Akrab, Sportif"
3. Di bawahnya: susunan 3 baris bertumpuk dengan total 6 panel berbingkai garis tipis, berurutan dari kiri ke kanan, atas ke bawah:
 - Baris 1: 2 panel sejajar sama lebar (Panel 1 s/d Panel 2).
 - Baris 2: 2 panel sejajar sama lebar (Panel 3 s/d Panel 4).
 - Baris 3: 2 panel sejajar sama lebar (Panel 5 s/d Panel 6).
Setiap panel terdiri dari: header di atas, gambar sketsa di tengah, baris teknis kecil, dan caption di bawah gambar (maksimal 2 baris, huruf jelas dan mudah dibaca).

TOKOH UTAMA (wajah, rambut, dan pakaian sama persis di semua panel — SEMUA WANITA, TANPA PRIA)
Dua wanita muda Indonesia usia pertengahan 20-an: (1) Bella, rambut hitam diikat kuda tinggi, mengenakan kaus olahraga putih bersih, celana pendek olahraga hijau sage, dan sepatu basket putih; (2) Teman wanita Bella, rambut sebahu diikat rapi, mengenakan atasan basket tanpa lengan warna kuning mentega pastel, celana pendek putih, dan sepatu olahraga putih. Latar konsisten: lapangan basket outdoor bersih di pagi hari cerah dengan langit biru terang dan pepohonan hijau di sekeliling.

ISI 6 PANEL

BARIS 1 (2 Panel)
Panel 1. Header: "01 | Scene 1". Gambar: Medium shot Bella memantulkan bola basket sendirian di pinggir lapangan pagi cerah lalu menoleh ceria saat melihat teman wanitanya datang melambai. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 1 – Olahraga sendirian kadang cepat terasa sepi."

Panel 2. Header: "02 | Scene 2". Gambar: Medium shot Bella dan teman wanitanya saling tos tangan ceria di tengah lapangan basket yang terang bermandikan matahari pagi. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 2 – Ajak satu teman biar langsung semangat."

BARIS 2 (2 Panel)
Panel 3. Header: "03 | Scene 3". Gambar: Wide shot Bella mengoper bola basket dengan sigap ke teman wanitanya sambil sama-sama bergerak lincah di lapangan cerah. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 3 – Operan santai sambil ketawa bareng."

Panel 4. Header: "04 | Scene 4". Gambar: Medium shot Bella menerima operan balik lalu melakukan lay-up ringan menuju ring basket dengan ekspresi penuh semangat. Baris teknis: "Shot: MS | Sudut: Sedikit Rendah". Caption: "Scene 4 – Keringat keluar tanpa terasa terpaksa."

BARIS 3 (2 Panel)
Panel 5. Header: "05 | Scene 5". Gambar: Medium close-up Bella dan teman wanitanya duduk bersebelahan di bangku pinggir lapangan sambil minum air dingin dan tertawa segar. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 5 – Badan bugar, suasana hati ikut naik."

Panel 6. Header: "06 | Scene 6". Gambar: Wide shot cerah kedua wanita berjalan santai berdampingan membawa bola basket dan botol minum di lapangan pagi terang. Di ruang kosong atas tertulis "Cari teman gerak, biar sehat jadi seru." tanpa elemen promosi. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 6 – Penutup ceria tentang serunya gerak bersama."

GAYA VISUAL
Seluruh lembar berupa sketsa pensil hitam-putih (skala abu-abu), bersih, semi-realistis, tanpa warna sama sekali, termasuk bingkai dan teks. Hanya karakter wanita di semua panel tanpa karakter pria.$sb4$,
    $r1_4$Character & Wardrobe Lock (this storyboard only — women only, no men, identical across Row 1, Row 2, Row 3): Bella, a cheerful athletic young Indonesian woman in her mid-20s with dark hair in a neat high ponytail, wearing a crisp white athletic t-shirt, sage-green sports shorts, and white court sneakers; accompanied only by one female friend, a young Indonesian woman in her mid-20s with shoulder-length tied hair wearing a pastel butter-yellow sleeveless basketball top and white athletic shorts. Convert the 2 black-and-white pencil sketch panels in Row 1 (Panel 1 and Panel 2) into a bright, clean, cheerful realistic live-action vertical 9:16 video on a sunny outdoor basketball court under crisp clear morning daylight and vivid blue sky. 0-5s: medium shot of Bella (crisp white athletic t-shirt, sage-green shorts) dribbling a basketball casually then turning with a bright smile as her female friend (pastel butter-yellow sleeveless top, white shorts) waves walking onto the court. 5-10s: medium shot of the two women exchanging an upbeat high-five in the middle of the sunlit court. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, woman character only with no men in frame, keep the exact same sportswear color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r1_4$,
    $r2_4$Character & Wardrobe Lock (this storyboard only — women only, no men, identical across Row 1, Row 2, Row 3): Bella, a cheerful athletic young Indonesian woman in her mid-20s with dark hair in a neat high ponytail, wearing a crisp white athletic t-shirt, sage-green sports shorts, and white court sneakers; accompanied only by one female friend, a young Indonesian woman in her mid-20s with shoulder-length tied hair wearing a pastel butter-yellow sleeveless basketball top and white athletic shorts. Convert the 2 black-and-white pencil sketch panels in Row 2 (Panel 3 and Panel 4) into a bright, clean, energetic realistic live-action vertical 9:16 video in crisp morning sunlight with vivid fresh colors and smooth camera movement. 0-5s: wide shot of Bella (crisp white athletic t-shirt, sage-green shorts) chest-passing the orange basketball cleanly to her female friend (pastel butter-yellow top, white shorts) as both move lightly with happy smiles. 5-10s: low-angle medium shot of Bella catching the return pass and gliding into an effortless bright smiling layup toward the sunlit hoop. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, woman character only with no men in frame, keep the exact same sportswear color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r2_4$,
    $r3_4$Character & Wardrobe Lock (this storyboard only — women only, no men, identical across Row 1, Row 2, Row 3): Bella, a cheerful athletic young Indonesian woman in her mid-20s with dark hair in a neat high ponytail, wearing a crisp white athletic t-shirt, sage-green sports shorts, and white court sneakers; accompanied only by one female friend, a young Indonesian woman in her mid-20s with shoulder-length tied hair wearing a pastel butter-yellow sleeveless basketball top and white athletic shorts. Convert the 2 black-and-white pencil sketch panels in Row 3 (Panel 5 and Panel 6) into a bright, clean, refreshing realistic live-action vertical 9:16 video in crisp morning sunshine surrounded by green trees. 0-5s: medium close-up of Bella and her female friend sitting side by side on the court bench drinking cool water and laughing happily with fresh glowing faces. 5-10s: sunlit wide shot of the two women walking together across the bright court carrying the basketball and water bottles. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, woman character only with no men in frame, keep the exact same sportswear color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r3_4$,
    $vo4$[00:00–00:10 · Row 1 / Panel 1–2]
Kalau olahraga sendirian sering bikin cepat bosan...
(jeda 1 detik)
coba ajak satu teman buat main basket santai pagi ini.

[00:10–00:20 · Row 2 / Panel 3–4]
Cukup oper-operan, latihan lay-up, dan ketawa bareng di lapangan.
(tarik napas ceria)
Tiba-tiba keringat sudah keluar deras tanpa terasa terpaksa.

[00:20–00:30 · Row 3 / Panel 5–6]
Olahraga tidak harus selalu terasa seperti tugas berat.
Cari teman gerak, biar hidup sehat terasa kayak main!
(jeda penutup 1 detik)$vo4$,
    $cap4$Bosan olahraga sendirian terus? Ajak teman buat main basket atau jogging santai bareng! Saat olahraga terasa kayak main, menjaga rutinitas sehat jadi jauh lebih ringan.$cap4$
  ),
  (
    'mbakb',
    $t5$Jangan Langsung Duduk Setelah Lari atau Basket$t5$,
    $pl5$TikTok / Reels$pl5$,
    $dur5$± 29 detik$dur5$,
    $aud5$Suka langsung duduk atau rebahan setelah selesai olahraga lalu badan terasa kaku keesokan harinya.$aud5$,
    $val5$Merawat pemulihan tubuh lewat pendinginan 5 menit dan hidrasi$val5$,
    $st5$Konsep$st5$,
    $pr5$Siap Rekam$pr5$,
    $nar5$Bella$nar5$,
    $ref5$Pendinginan (cool-down) berupa jalan pelan 2 menit, peregangan statis ringan 3 menit, dan rehidrasi air putih membantu transisi detak jantung dan mengurangi kekakuan otot.$ref5$,
    $not5$Fokus: Healthy Recovery setelah lari/basket. Susunan baris: 3 + 2 + 3 (8 scene). Karakter: 100% wanita (Bella). Outfit terkunci: jaket olahraga kuning mentega pastel terbuka + atasan putih + legging abu-abu muda + sepatu putih. Cahaya pagi cerah. Pertanyaan penggalian Bella: 'Gerakan peregangan pendinginan apa yang paling wajib Bella lakukan setelah lari atau basket?'$not5$,
    $sb5$Buat SATU gambar lembar storyboard video berukuran vertikal (rasio 9:16) dengan resolusi setinggi mungkin. SEMUA teks di dalam gambar harus berbahasa Indonesia dan ditulis persis seperti yang ada di dalam tanda kutip di bawah ini. Jangan menambah teks lain, jangan memakai bahasa Inggris, jangan menerjemahkan, dan periksa ejaan setiap kata.

TATA LETAK LEMBAR
1. Bagian paling atas: judul besar "Jangan Langsung Duduk Setelah Lari atau Basket".
2. Di bawah judul: bar informasi satu baris dengan 4 kolom bersisian:
 - "Tujuan": "Mengingatkan kebiasaan pendinginan lima menit dan minum air setelah selesai olahraga"
 - "Durasi Video": "± 29 detik"
 - "Format": "Vertikal 9:16 (TikTok / Reels)"
 - "Tone & Nuansa": "Cerah, Segar, Edukatif, Ringan"
3. Di bawahnya: susunan 3 baris bertumpuk dengan total 8 panel berbingkai garis tipis, berurutan dari kiri ke kanan, atas ke bawah:
 - Baris 1: 3 panel sejajar sama lebar (Panel 1 s/d Panel 3).
 - Baris 2: 2 panel sejajar sama lebar lebih luas (Panel 4 s/d Panel 5).
 - Baris 3: 3 panel sejajar sama lebar (Panel 6 s/d Panel 8).
Setiap panel terdiri dari: header di atas, gambar sketsa di tengah, baris teknis kecil, dan caption di bawah gambar (maksimal 2 baris, huruf jelas dan mudah dibaca).

TOKOH UTAMA (wajah, rambut, dan pakaian sama persis di semua panel — HANYA WANITA, TANPA PRIA)
Bella, wanita muda Indonesia usia pertengahan 20-an, rambut hitam disanggul sporty rapi, mengenakan jaket olahraga ringan resleting terbuka warna kuning mentega pastel di atas atasan olahraga putih, legging abu-abu muda, dan sepatu olahraga putih. Properti dan latar konsisten: rumput hijau bersih di pinggir taman olahraga pagi yang cerah bermandikan sinar matahari, botol minum bening, dan handuk kecil putih.

ISI 8 PANEL

BARIS 1 (3 Panel)
Panel 1. Header: "01 | Scene 1". Gambar: Medium shot Bella baru selesai olahraga pagi dengan napas sedikit terengah di pinggir bangku taman cerah, hampir menjatuhkan diri duduk. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 1 – Selesai berkeringat rasanya ingin langsung duduk."

Panel 2. Header: "02 | Scene 2". Gambar: Medium close-up Bella berhenti sejenak sambil menggeleng ringan dengan senyum ramah mengingat kebiasaan pendinginan. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 2 – Berhenti mendadak sering bikin kaki terasa kaku."

Panel 3. Header: "03 | Scene 3". Gambar: Wide shot Bella memilih berjalan pelan dua menit di jalur taman cerah sambil mengayunkan lengan rileks menurunkan napas. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 3 – Jalan pelan dulu biar detak jantung turun lembut."

BARIS 2 (2 Panel)
Panel 4. Header: "04 | Scene 4". Gambar: Medium shot Bella melakukan peregangan betis dan paha depan santai di pinggir rumput hijau cerah bermandikan sinar pagi. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 4 – Peregangan ringan tiga menit buat otot kaki."

Panel 5. Header: "05 | Scene 5". Gambar: Medium shot Bella mengangkat kedua lengan lurus ke atas meregangkan punggung dan bahu dengan ekspresi lega di bawah langit biru cerah. Baris teknis: "Shot: MS | Sudut: Sedikit Rendah". Caption: "Scene 5 – Regangkan bahu dan tarik napas penuh."

BARIS 3 (3 Panel)
Panel 6. Header: "06 | Scene 6". Gambar: Close-up Bella meneguk air putih segar dari botol minum beningnya di bawah sinar matahari pagi yang bersih. Baris teknis: "Shot: CU | Sudut: Sejajar Mata". Caption: "Scene 6 – Kembalikan cairan tubuh dengan air putih."

Panel 7. Header: "07 | Scene 7". Gambar: Medium close-up Bella menyeka keringat pelan dengan handuk putih sambil tersenyum segar dan bugar. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 7 – Badan enteng dan siap beraktivitas seharian."

Panel 8. Header: "08 | Scene 8". Gambar: Wide shot cerah Bella berdiri segar di taman hijau pagi terang memegang botol minum bening dengan langit biru di belakang. Di ruang kosong atas tertulis "Lima menit pendinginan, besok badan tetap ringan." tanpa elemen jualan. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 8 – Penutup sehat: rawat tubuh setelah bergerak."

GAYA VISUAL
Seluruh lembar berupa sketsa pensil hitam-putih (skala abu-abu), bersih, semi-realistis, tanpa warna sama sekali, termasuk bingkai dan teks. Tokoh utama wanita harus konsisten di semua panel tanpa karakter pria.$sb5$,
    $r1_5$Character & Wardrobe Lock (this storyboard only — woman only, no men, identical across Row 1, Row 2, Row 3): Bella, a fit young Indonesian woman in her mid-20s with a refreshed natural face, dark hair tied in a neat sporty bun, wearing an unzipped pastel butter-yellow lightweight sports jacket over a crisp white athletic top, light grey leggings, and white sneakers. Convert the 3 black-and-white pencil sketch panels in Row 1 (Panel 1, Panel 2, Panel 3) into a bright, clean, realistic live-action vertical 9:16 video beside a sunny green sports park in crisp morning daylight with fresh vivid colors and 35mm shallow depth of field. 0-3.3s: medium shot of Bella (unzipped pastel butter-yellow sports jacket over crisp white top, light grey leggings, sporty bun) catching her breath near a park bench about to sit right down. 3.3-6.6s: medium close-up as she pauses and shakes her head gently with a friendly smile. 6.6-10s: wide shot of her walking slowly and calmly along the bright sunlit park path letting her arms swing relaxed. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, woman character only with no men in frame, keep the exact same sportswear color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r1_5$,
    $r2_5$Character & Wardrobe Lock (this storyboard only — woman only, no men, identical across Row 1, Row 2, Row 3): Bella, a fit young Indonesian woman in her mid-20s with a refreshed natural face, dark hair tied in a neat sporty bun, wearing an unzipped pastel butter-yellow lightweight sports jacket over a crisp white athletic top, light grey leggings, and white sneakers. Convert the 2 black-and-white pencil sketch panels in Row 2 (Panel 4 and Panel 5) into a bright, clean, refreshing realistic live-action vertical 9:16 video on lush sunlit green park grass under a clear blue morning sky. 0-5s: medium shot of Bella (pastel butter-yellow unzipped sports jacket over crisp white top, light grey leggings, white sneakers) doing calm gentle calf and quad stretches smoothly. 5-10s: low-angle medium shot of her reaching both arms up high toward the bright blue sky stretching her back and shoulders with a deep relaxed breath. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, woman character only with no men in frame, keep the exact same sportswear color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r2_5$,
    $r3_5$Character & Wardrobe Lock (this storyboard only — woman only, no men, identical across Row 1, Row 2, Row 3): Bella, a fit young Indonesian woman in her mid-20s with a refreshed natural face, dark hair tied in a neat sporty bun, wearing an unzipped pastel butter-yellow lightweight sports jacket over a crisp white athletic top, light grey leggings, and white sneakers. Convert the 3 black-and-white pencil sketch panels in Row 3 (Panel 6, Panel 7, Panel 8) into a bright, clean, uplifting realistic live-action vertical 9:16 video bathed in crisp sparkling morning sunlight. 0-3.3s: close-up of Bella taking a refreshing drink of clear water from her sports bottle in bright daylight. 3.3-6.6s: medium close-up as she dabs light sweat softly with a small white towel and smiles brightly with fresh glowing energy. 6.6-10s: wide shot of Bella standing refreshed on the sunlit green lawn holding her water bottle under a clear blue sky. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, woman character only with no men in frame, keep the exact same sportswear color, clothing style, hairstyle, and facial features identical across all scenes in this storyboard with bright natural daylight, smooth natural motion, and no morphing.$r3_5$,
    $vo5$[00:00–00:10 · Row 1 / Panel 1–3]
Habis lari atau main basket, jangan langsung menjatuhkan badan untuk duduk ya.
(jeda 1 detik)
Jalan pelan dulu dua menit biar napas turun perlahan.

[00:10–00:20 · Row 2 / Panel 4–5]
Lanjut peregangan ringan tiga menit buat kaki, punggung, dan bahu.
(tarik napas segar)
Kebiasaan kecil ini bikin otot nggak gampang kaku besok pagi.

[00:20–00:30 · Row 3 / Panel 6–8]
Tutup dengan minum air putih yang cukup.
Cuma lima menit pendinginan, tapi tubuhmu bakal berterima kasih seharian!
(jeda penutup 1 detik)$vo5$,
    $cap5$Selesai lari atau main basket, tahan dulu buat langsung duduk ya! Cukup jalan pelan 2 menit, stretching ringan 3 menit, dan minum air putih biar badan tetap enteng besok pagi.$cap5$
  )
),
updated as (
  update public.healthy_contents hc
  set
    platform = p.platform,
    estimated_duration = p.estimated_duration,
    audience_state = p.audience_state,
    core_value = p.core_value,
    story_status = p.story_status,
    production_status = p.production_status,
    narrator = p.narrator,
    health_reference = p.health_reference,
    internal_notes = p.internal_notes,
    storyboard_prompt = p.storyboard_prompt,
    row1_animation_prompt = p.row1_animation_prompt,
    row2_animation_prompt = p.row2_animation_prompt,
    row3_animation_prompt = p.row3_animation_prompt,
    voiceover_script = p.voiceover_script,
    caption = p.caption,
    updated_at = now()
  from payload p
  where hc.tenant_slug = p.tenant_slug
    and hc.title = p.title
  returning hc.id, hc.tenant_slug, hc.title
)
insert into public.healthy_contents (
  tenant_slug, title, platform, estimated_duration, audience_state, core_value,
  story_status, production_status, narrator, health_reference, internal_notes,
  storyboard_prompt, row1_animation_prompt, row2_animation_prompt, row3_animation_prompt,
  voiceover_script, caption
)
select
  p.tenant_slug, p.title, p.platform, p.estimated_duration, p.audience_state, p.core_value,
  p.story_status, p.production_status, p.narrator, p.health_reference, p.internal_notes,
  p.storyboard_prompt, p.row1_animation_prompt, p.row2_animation_prompt, p.row3_animation_prompt,
  p.voiceover_script, p.caption
from payload p
where not exists (
  select 1
  from public.healthy_contents hc
  where hc.tenant_slug = p.tenant_slug
    and hc.title = p.title
)
returning id, tenant_slug, story_status, production_status, estimated_duration, title;

commit;
