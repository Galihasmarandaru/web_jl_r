-- ==============================================================================
-- Seed: 5 Ide Konten Spiritual Lengkap (Storyboard 9 Scene + 3 Row Animasi + VO <= 30 dtk)
-- Profil: Bella & Galih (bella-galih) · Landasan: SPIRITUAL_FACEBOOK.md
-- Distribusi Karakter: 3 Berdua (60%), 1 Pria (20%), 1 Wanita (20%)
-- Aman dijalankan ulang: otomatis memperbarui baris lama dengan judul sama atau insert baru
-- ==============================================================================

begin;

-- Hapus judul lama Ide 4 bila sebelumnya sudah ter-insert agar diganti versi berdua yang lebih pas
delete from public.spiritual_contents
where tenant_slug = 'bella-galih'
  and title = 'Tiga Menit Sebelum Membalas Pesan Saat Marah';

with payload(
  tenant_slug, title, platform, estimated_duration, audience_state, core_value,
  story_status, production_status, narrator, bible_reference, internal_notes,
  storyboard_prompt, row1_animation_prompt, row2_animation_prompt, row3_animation_prompt,
  voiceover_script, facebook_caption
) as (
  values
  (
    'bella-galih',
    $t1$Satu Hal yang Masih Bisa Dikerjakan Hari Ini$t1$,
    $pl1$Facebook$pl1$,
    $dur1$± 28 detik$dur1$,
    $aud1$Lelah dan cemas menunggu kabar yang belum pasti setelah berusaha.$aud1$,
    $val1$Berserah sambil tetap bertanggung jawab$val1$,
    $st1$Konsep$st1$,
    $pr1$Siap Rekam$pr1$,
    $nar1$Galih$nar1$,
    $bib1$Matius 6:25–34 & 1 Petrus 5:7 — memercayakan hasil di luar kendali sambil tetap mengerjakan bagian hari ini.$bib1$,
    $not1$Karakter: Pria sendiri (sesuai nuansa menunggu kabar sendirian). Status Konsep (VO reflektif bebas klaim pribadi). Pertanyaan penggalian: 'Kapan terakhir kali menunggu kabar penting bikin gelisah, lalu memilih fokus ke satu hal kecil hari itu?'$not1$,
    $sb1$Buat SATU gambar lembar storyboard video berukuran vertikal (rasio 9:16) dengan resolusi setinggi mungkin. SEMUA teks di dalam gambar harus berbahasa Indonesia dan ditulis persis seperti yang ada di dalam tanda kutip di bawah ini. Jangan menambah teks lain, jangan memakai bahasa Inggris, jangan menerjemahkan, dan periksa ejaan setiap kata.

TATA LETAK LEMBAR
1. Bagian paling atas: judul besar "Satu Hal yang Masih Bisa Dikerjakan Hari Ini".
2. Di bawah judul: bar informasi satu baris dengan 4 kolom bersisian:
 - "Tujuan": "Menemani penonton yang cemas menunggu kabar agar fokus pada satu langkah kecil"
 - "Durasi Video": "± 28 detik"
 - "Format": "Vertikal 9:16 (Facebook Reels)"
 - "Tone & Nuansa": "Tenang, Jujur, Hangat, Reflektif"
3. Di bawahnya: grid 3 kolom × 3 baris berisi 9 panel vertikal berukuran sama dengan bingkai garis tipis, berurutan dari kiri ke kanan, atas ke bawah. Setiap panel terdiri dari: header di atas, gambar sketsa di tengah, baris teknis kecil, dan caption di bawah gambar (maksimal 2 baris, huruf jelas dan mudah dibaca).

TOKOH UTAMA (wajah, rambut, dan pakaian sama persis di semua panel)
Tokoh ilustratif seorang pria muda Indonesia usia akhir 20-an, rambut hitam pendek rapi sedikit bergelombang, wajah teduh tanpa kacamata, mengenakan kaus lengan panjang polos dengan lengan sedikit digulung. Properti dan latar konsisten: meja kayu sederhana dekat jendela sore, ponsel, buku catatan kecil, pulpen, dan gelas air bening.

ISI 9 PANEL
Panel 1. Header: "01 | Scene 1". Gambar: Close-up tangan tokoh menyentuh layar ponsel di meja kayu, jempol menggeser layar gelisah di samping gelas air bening. Baris teknis: "Shot: CU | Sudut: Sedikit Tinggi". Caption: "Scene 1 – Layar ponsel terus dicek menunggu kabar."

Panel 2. Header: "02 | Scene 2". Gambar: Tokoh duduk sendiri di meja kayu dekat jendela berhorden tipis pada sore hari, menatap ponsel dengan buku catatan tertutup di sampingnya. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 2 – Sore terasa panjang saat jawaban belum datang."

Panel 3. Header: "03 | Scene 3". Gambar: Medium close-up tokoh menyandarkan dahi pada satu tangan, mata tampak lelah sementara ponsel tetap menyala redup di depannya. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 3 – Rasa cemas mulai menguras tenaga."

Panel 4. Header: "04 | Scene 4". Gambar: Tokoh membalikkan ponsel hingga layarnya menghadap ke bawah di atas meja kayu, lalu menarik napas pelan meluruskan bahu. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 4 – Memilih berhenti mengecek layar sejenak."

Panel 5. Header: "05 | Scene 5". Gambar: Over-the-shoulder dari belakang bahu tokoh saat ia membuka buku catatan kosong dan menulis dua kolom singkat dengan pulpen. Baris teknis: "Shot: OTS | Sudut: Sedikit Tinggi". Caption: "Scene 5 – Memilah mana yang masih bisa dikerjakan."

Panel 6. Header: "06 | Scene 6". Gambar: Close-up halaman buku catatan; tangan tokoh melingkari satu baris bertuliskan "Bagianku Hari Ini" dengan rapi. Baris teknis: "Shot: CU | Sudut: Tinggi". Caption: "Scene 6 – Memilih satu langkah kecil hari ini."

Panel 7. Header: "07 | Scene 7". Gambar: Tokoh merapikan berkas dan menulis dengan fokus di meja kayu, ekspresi lebih tenang sementara ponsel tetap tertelungkup di sudut meja. Baris teknis: "Shot: MS | Sudut: Sedikit Rendah". Caption: "Scene 7 – Satu bagian kecil mulai dikerjakan."

Panel 8. Header: "08 | Scene 8". Gambar: Tokoh meneguk air bening sambil memandang jendela sore yang mulai redup, bahu lebih rileks meski jawaban belum tiba. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 8 – Kabar belum datang, tapi hati lebih lapang."

Panel 9. Header: "09 | Scene 9". Gambar: Bingkai tenang meja kayu rapi dengan buku catatan terbuka, pulpen di atasnya, dan cahaya jendela lembut. Di ruang kosong atas tertulis "Lepaskan hasilnya. Kerjakan bagianmu hari ini." tanpa elemen promosi. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 9 – Penutup reflektif yang tenang."

GAYA VISUAL
Seluruh lembar berupa sketsa pensil hitam-putih (skala abu-abu), bersih, semi-realistis, tanpa warna sama sekali, termasuk bingkai dan teks. Tokoh utama harus konsisten di semua panel.$sb1$,
    $r1_1$Convert the 3 black-and-white storyboard panels in Row 1 (Panel 1, Panel 2, Panel 3) into a warm cinematic realistic live-action vertical 9:16 video, preserving the exact shot framing, character appearance, and wooden desk near a curtained window in soft late-afternoon golden daylight with warm earthy tones and 35mm shallow depth of field. 0-3s: close-up of a young Indonesian man's thumb anxiously swiping and checking a quiet smartphone screen beside a clear glass of water with subtle camera push-in. 3-6.5s: smooth cut to a wide shot of him sitting alone hunched slightly over the wooden desk as sheer curtains sway gently in the breeze. 6.5-10s: medium close-up as he rests his forehead slowly on one hand, exhaling visibly with tired eyes while the phone dims on the table. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, preserve consistent character appearance and smooth natural motion without morphing.$r1_1$,
    $r2_1$Convert the 2 key storyboard panels in Row 2 (Panel 4 and Panel 6, bridging naturally through Panel 5) into a warm cinematic realistic live-action vertical 9:16 video with soft late-afternoon window light, warm linen and natural wood color palette, and gentle 35mm film depth of field. 0-5s: medium shot of the same young Indonesian man calmly turning his smartphone face-down on the wooden desk, taking a slow deep breath, relaxing his shoulders, and opening a small notebook. 5-10s: overhead close-up of his hand steadily circling a single short handwritten line in the notebook with a pen as dust motes drift softly in the warm light. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, preserve consistent character appearance and smooth natural motion without morphing.$r2_1$,
    $r3_1$Convert the 3 black-and-white storyboard panels in Row 3 (Panel 7, Panel 8, Panel 9) into a warm cinematic realistic live-action vertical 9:16 video with mellow sunset indoor lighting, earthy warm colors, and gentle handheld drift. 0-3.5s: medium shot of the same young Indonesian man neatly organizing papers and writing calmly at the wooden desk while the phone stays face-down in the corner. 3.5-7s: medium close-up of him taking a calm sip from the clear water glass while gazing peacefully out the window as warm dusk light softens his face. 7-10s: slow static wide shot of the tidy wooden desk with the open notebook, resting pen, and soft afternoon sunbeam across the surface. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, preserve consistent character appearance and smooth natural motion without morphing.$r3_1$,
    $vo1$[00:00–00:10 · Row 1 / Panel 1–3]
Menunggu kabar yang belum pasti itu sering lebih melelahkan dari usahanya.
(jeda 1 detik)
Ponsel terus dicek, tapi layar tetap sepi.

[00:10–00:20 · Row 2 / Panel 4–6]
Wajar kalau hati terasa cemas.
(tarik napas pelan)
Coba balikkan ponsel sebentar, lalu pilih satu bagian kecil yang masih bisa kamu kerjakan hari ini.

[00:20–00:30 · Row 3 / Panel 7–9]
Kerjakan pelan-pelan.
Kabarnya mungkin belum datang hari ini, tapi hatimu tidak habis terbakar oleh cemas.
(jeda penutup 1,5 detik)$vo1$,
    $cap1$Menunggu jawaban setelah berusaha itu memang melelahkan. Kalau hari ini hasilnya masih di luar kendali, tidak apa-apa berhenti mengecek layar sebentar, lalu fokus pada satu bagian kecil yang masih sanggup kamu kerjakan.$cap1$
  ),
  (
    'bella-galih',
    $t2$Saat Rencana yang Sudah Disiapkan Mendadak Batal$t2$,
    $pl2$Facebook$pl2$,
    $dur2$± 29 detik$dur2$,
    $aud2$Kecewa berat karena rencana yang sudah lama dipersiapkan bersama mendadak batal.$aud2$,
    $val2$Harapan di tengah kecewa$val2$,
    $st2$Konsep$st2$,
    $pr2$Siap Rekam$pr2$,
    $nar2$Galih$nar2$,
    $bib2$Ratapan 3:21–26 & Mazmur 34:19 — memberi ruang jujur untuk rasa kecewa sebelum perlahan menata langkah baru.$bib2$,
    $not2$Karakter: Berdua (pasangan pria & wanita). Status Konsep (VO reflektif bebas klaim pribadi). Pertanyaan penggalian: 'Pernah ada rencana besar yang sudah kalian siapkan berdua lalu mendadak batal? Bagaimana kalian saling menemani saat itu?'$not2$,
    $sb2$Buat SATU gambar lembar storyboard video berukuran vertikal (rasio 9:16) dengan resolusi setinggi mungkin. SEMUA teks di dalam gambar harus berbahasa Indonesia dan ditulis persis seperti yang ada di dalam tanda kutip di bawah ini. Jangan menambah teks lain, jangan memakai bahasa Inggris, jangan menerjemahkan, dan periksa ejaan setiap kata.

TATA LETAK LEMBAR
1. Bagian paling atas: judul besar "Saat Rencana yang Sudah Disiapkan Mendadak Batal".
2. Di bawah judul: bar informasi satu baris dengan 4 kolom bersisian:
 - "Tujuan": "Memberi ruang jujur bagi pasangan atau penonton yang kecewa tanpa memaksa langsung kuat"
 - "Durasi Video": "± 29 detik"
 - "Format": "Vertikal 9:16 (Facebook Reels)"
 - "Tone & Nuansa": "Empatik, Jujur, Hangat, Menenangkan"
3. Di bawahnya: grid 3 kolom × 3 baris berisi 9 panel vertikal berukuran sama dengan bingkai garis tipis, berurutan dari kiri ke kanan, atas ke bawah. Setiap panel terdiri dari: header di atas, gambar sketsa di tengah, baris teknis kecil, dan caption di bawah gambar (maksimal 2 baris, huruf jelas dan mudah dibaca).

TOKOH UTAMA (wajah, rambut, dan pakaian sama persis di semua panel)
Pasangan ilustratif Indonesia usia akhir 20-an: (1) Wanita berambut hitam sebahu diikat rendah sederhana mengenakan kardigan rajut tipis di atas kaus polos; (2) Pria berambut pendek rapi mengenakan kemeja kasual lengan panjang digulung ke siku. Latar konsisten: ruang makan rumah yang teduh dengan meja kayu, kalender meja, map rencana, dan dua cangkir keramik hangat.

ISI 9 PANEL
Panel 1. Header: "01 | Scene 1". Gambar: Close-up tangan wanita mencoret pelan satu tanggal yang sebelumnya dilingkari tebal pada kalender meja di atas meja kayu. Baris teknis: "Shot: CU | Sudut: Sedikit Tinggi". Caption: "Scene 1 – Satu tanggal penting akhirnya harus dicoret."

Panel 2. Header: "02 | Scene 2". Gambar: Wide shot pasangan duduk bersebelahan di meja makan yang sepi menatap map rencana terbuka dan kalender meja di bawah cahaya sore. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 2 – Rencana panjang mendadak terhenti."

Panel 3. Header: "03 | Scene 3". Gambar: Medium close-up wajah keduanya menunduk jujur menahan kecewa, bahu sedikit turun tanpa dibuat-buat di dekat map kertas. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 3 – Rasa kecewa hadir dan terasa nyata."

Panel 4. Header: "04 | Scene 4". Gambar: Tangan pria menutup map rencana perlahan lalu meletakkan tangannya lembut di atas punggung tangan wanita di meja kayu. Baris teknis: "Shot: CU | Sudut: Sedikit Tinggi". Caption: "Scene 4 – Memberi jeda tanpa memaksa langsung bangkit."

Panel 5. Header: "05 | Scene 5". Gambar: Medium shot pria berdiri di dapur sederhana menyeduh dua cangkir minuman hangat dengan uap tipis naik di cahaya jendela. Baris teknis: "Shot: MS | Sudut: Sedikit Tinggi". Caption: "Scene 5 – Memilih menenangkan hati terlebih dahulu."

Panel 6. Header: "06 | Scene 6". Gambar: Medium shot pasangan duduk kembali memegang cangkir keramik hangat masing-masing, map catatan kini rapi di pinggir meja. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 6 – Duduk tenang bersama sebelum berpikir jauh."

Panel 7. Header: "07 | Scene 7". Gambar: Over-the-shoulder tangan wanita membalik kalender meja ke minggu depan tanpa menulis apa pun dulu, memberi ruang kosong bersih. Baris teknis: "Shot: OTS | Sudut: Sedikit Tinggi". Caption: "Scene 7 – Menunda rencana baru sampai hati siap."

Panel 8. Header: "08 | Scene 8". Gambar: Medium close-up pasangan saling bertukar senyum tipis yang teduh sambil memandang keluar jendela sore, wajah lebih damai. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 8 – Belum tahu langkahnya, tapi tak lagi terburu-buru."

Panel 9. Header: "09 | Scene 9". Gambar: Bingkai tenang meja kayu dengan dua cangkir keramik hangat di samping map rencana tertutup rapi. Di ruang kosong atas tertulis "Boleh kecewa hari ini. Langkah baru tunggu besok." tanpa grafik promosi. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 9 – Penutup reflektif tentang ruang untuk kecewa."

GAYA VISUAL
Seluruh lembar berupa sketsa pensil hitam-putih (skala abu-abu), bersih, semi-realistis, tanpa warna sama sekali, termasuk bingkai dan teks. Tokoh utama harus konsisten di semua panel.$sb2$,
    $r1_2$Convert the 3 black-and-white storyboard panels in Row 1 (Panel 1, Panel 2, Panel 3) into a warm cinematic realistic live-action vertical 9:16 video of a young Indonesian couple at a quiet wooden dining table in soft overcast afternoon light with warm linen and earthy tones. 0-3s: close-up of the woman's hand gently crossing out a circled date on a small desk calendar with a pen. 3-6.5s: wide shot slowly drifting sideways as the couple sits side by side silently looking down at open planning papers and the calendar. 6.5-10s: medium close-up of both looking down with honest quiet disappointment, soft natural breathing and slight shoulder drop. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, preserve consistent character appearance and smooth natural motion without morphing.$r1_2$,
    $r2_2$Convert the 2 key storyboard panels in Row 2 (Panel 4 and Panel 6, with a brief natural flow from Panel 5) into a warm cinematic realistic live-action vertical 9:16 video with warm afternoon indoor lighting and 35mm shallow depth of field. 0-5s: close-up of the man's hand calmly closing the paper folder and resting his hand warmly over the woman's hand on the wooden table in quiet comfort. 5-10s: medium shot of the couple sitting together calmly holding two warm ceramic mugs with faint rising steam while the closed folder rests neatly at the edge of the table. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, preserve consistent character appearance and smooth natural motion without morphing.$r2_2$,
    $r3_2$Convert the 3 black-and-white storyboard panels in Row 3 (Panel 7, Panel 8, Panel 9) into a warm cinematic realistic live-action vertical 9:16 video with golden late-afternoon window glow and calm camera movement. 0-3.5s: over-the-shoulder shot of the woman's hand softly flipping the desk calendar to a blank fresh week without writing anything. 3.5-7s: medium close-up of the couple sharing a gentle, peaceful small smile as they gaze toward the sunlit window. 7-10s: steady wide shot of the two warm ceramic mugs beside the closed folder on the wooden table bathed in quiet afternoon light. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, preserve consistent character appearance and smooth natural motion without morphing.$r3_2$,
    $vo2$[00:00–00:10 · Row 1 / Panel 1–3]
Rasanya tidak enak sekali, saat rencana yang sudah disiapkan lama mendadak batal.
(jeda 1 detik)
Kalau hari ini kecewa, kamu tidak harus pura-pura kuat.

[00:10–00:20 · Row 2 / Panel 4–6]
Tutup dulu rencananya sebentar.
(tarik napas pelan)
Seduh minuman hangat, lalu beri hatimu waktu bernapas sebelum mencari jalan keluar.

[00:20–00:30 · Row 3 / Panel 7–9]
Hari ini cukup akui rasanya memang berat.
Besok, saat hati lebih tenang, kita selalu bisa mulai melangkah lagi.
(jeda penutup 1,5 detik)$vo2$,
    $cap2$Saat rencana yang sudah disiapkan matang tiba-tiba batal, tidak apa-apa mengakui bahwa rasanya memang mengecewakan. Istirahatlah dulu hari ini, lalu tata langkah berikutnya saat hati sudah sedikit lebih tenang.$cap2$
  ),
  (
    'bella-galih',
    $t3$Secangkir Teh Tanpa Banyak Nasihat$t3$,
    $pl3$Facebook$pl3$,
    $dur3$± 28 detik$dur3$,
    $aud3$Merasa sendirian saat kewalahan atau sulit merasakan kebaikan kasih di tengah hari yang berat.$aud3$,
    $val3$Kasih yang hadir$val3$,
    $st3$Konsep$st3$,
    $pr3$Siap Rekam$pr3$,
    $nar3$Galih$nar3$,
    $bib3$Lukas 10:25–37 (Orang Samaria yang Baik Hati) & Roma 12:15 — kasih yang nyata lewat hadir dan mendengarkan orang yang kewalahan.$bib3$,
    $not3$Karakter: Berdua (pasangan pria & wanita). Status Konsep (VO reflektif bebas klaim pribadi). Pertanyaan penggalian: 'Kapan kehadiran pasangan tanpa banyak nasihat justru jadi pertolongan paling terasa saat salah satu sedang kewalahan?'$not3$,
    $sb3$Buat SATU gambar lembar storyboard video berukuran vertikal (rasio 9:16) dengan resolusi setinggi mungkin. SEMUA teks di dalam gambar harus berbahasa Indonesia dan ditulis persis seperti yang ada di dalam tanda kutip di bawah ini. Jangan menambah teks lain, jangan memakai bahasa Inggris, jangan menerjemahkan, dan periksa ejaan setiap kata.

TATA LETAK LEMBAR
1. Bagian paling atas: judul besar "Secangkir Teh Tanpa Banyak Nasihat".
2. Di bawah judul: bar informasi satu baris dengan 4 kolom bersisian:
 - "Tujuan": "Menggambarkan kasih yang terasa nyata lewat kehadiran dan kemauan mendengarkan"
 - "Durasi Video": "± 28 detik"
 - "Format": "Vertikal 9:16 (Facebook Reels)"
 - "Tone & Nuansa": "Hangat, Sederhana, Tulus, Teduh"
3. Di bawahnya: grid 3 kolom × 3 baris berisi 9 panel vertikal berukuran sama dengan bingkai garis tipis, berurutan dari kiri ke kanan, atas ke bawah. Setiap panel terdiri dari: header di atas, gambar sketsa di tengah, baris teknis kecil, dan caption di bawah gambar (maksimal 2 baris, huruf jelas dan mudah dibaca).

TOKOH UTAMA (wajah, rambut, dan pakaian sama persis di semua panel)
Pasangan ilustratif Indonesia usia akhir 20-an: (1) Pria berkaus polo kasual polos yang tampak kewalahan di depan tumpukan kertas catatan di meja ruang tamu; (2) Wanita berambut ikat rapi berkemeja lengan panjang santai yang hadir menemani. Latar konsisten: ruang tamu sederhana dengan meja kayu rendah, dua cangkir teh hangat, dan lampu sore lembut.

ISI 9 PANEL
Panel 1. Header: "01 | Scene 1". Gambar: Close-up tumpukan kertas catatan, kalkulator, dan tangan pria mengusap pelipis lelah di atas meja kayu ruang tamu. Baris teknis: "Shot: CU | Sudut: Sedikit Tinggi". Caption: "Scene 1 – Hari terasa terlalu penuh untuk dipikul sendiri."

Panel 2. Header: "02 | Scene 2". Gambar: Wide shot pria duduk termenung di depan catatan, sementara wanita memperhatikan dari ambang pintu dapur dengan tatapan peduli. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 2 – Yang berat sering terlihat dari diamnya seseorang."

Panel 3. Header: "03 | Scene 3". Gambar: Medium close-up pria menatap kosong ke meja, bahu kaku dan wajah lelah karena semua terasa mendesak. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 3 – Kewalahan membuat orang bingung mulai cerita."

Panel 4. Header: "04 | Scene 4". Gambar: Wanita berdiri di dapur menyiapkan dua cangkir teh hangat dengan tenang tanpa tergesa-gesa. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 4 – Memilih hadir dulu daripada langsung menasihati."

Panel 5. Header: "05 | Scene 5". Gambar: Close-up tangan wanita meletakkan satu cangkir teh hangat perlahan di meja kayu di samping tangan pria. Baris teknis: "Shot: CU | Sudut: Sedikit Tinggi". Caption: "Scene 5 – Satu cangkir hangat tanda kepedulian."

Panel 6. Header: "06 | Scene 6". Gambar: Medium shot wanita duduk di sebelah pria dengan tenang, ponsel diletakkan menjauh, tubuh condong lembut menemani. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 6 – Duduk tenang dan benar-benar hadir."

Panel 7. Header: "07 | Scene 7". Gambar: Over-the-shoulder dari belakang wanita terlihat bahu pria perlahan mengendur saat kedua tangannya menggenggam cangkir teh hangat. Baris teknis: "Shot: OTS | Sudut: Sejajar Mata". Caption: "Scene 7 – Beban belum hilang, tapi tak lagi sendirian."

Panel 8. Header: "08 | Scene 8". Gambar: Medium shot pasangan duduk berdampingan dalam keheningan yang nyaman sementara tumpukan kertas masih ada di meja. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 8 – Kebaikan sering terasa nyata lewat ditemani."

Panel 9. Header: "09 | Scene 9". Gambar: Bingkai tenang dua cangkir teh hangat berdampingan di atas meja kayu di cahaya lampu sore. Di atas tertulis "Hadir dan mendengarkan itu sudah pertolongan." tanpa elemen komersial. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 9 – Penutup reflektif tentang kasih yang sederhana."

GAYA VISUAL
Seluruh lembar berupa sketsa pensil hitam-putih (skala abu-abu), bersih, semi-realistis, tanpa warna sama sekali, termasuk bingkai dan teks. Tokoh utama harus konsisten di semua panel.$sb3$,
    $r1_3$Convert the 3 black-and-white storyboard panels in Row 1 (Panel 1, Panel 2, Panel 3) into a warm cinematic realistic live-action vertical 9:16 video set in a cozy Indonesian living room during warm late afternoon light with soft wood and cream tones. 0-3s: close-up of a young Indonesian man rubbing his temple over cluttered paper notes and a calculator on a low wooden table. 3-6.5s: wide shot as his partner, a young Indonesian woman in a relaxed long-sleeve shirt, pauses thoughtfully in the kitchen doorway watching him with quiet care. 6.5-10s: medium close-up of the man staring blankly at the papers with tense shoulders and slow tired blinking. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, preserve consistent character appearance and smooth natural motion without morphing.$r1_3$,
    $r2_3$Convert the 3 black-and-white storyboard panels in Row 2 (Panel 4, Panel 5, Panel 6) into a warm cinematic realistic live-action vertical 9:16 video with gentle amber lamp light, warm earthy tones, and natural 35mm depth of field. 0-3.5s: medium shot of the woman calmly pouring hot tea into two simple mugs in the cozy kitchen as gentle steam rises. 3.5-6.5s: close-up of her hand quietly placing one warm mug onto the wooden table right beside the man's resting hand. 6.5-10s: medium shot as she sets her phone aside and sits peacefully beside him with a warm, attentive, unhurried posture. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, preserve consistent character appearance and smooth natural motion without morphing.$r2_3$,
    $r3_3$Convert the 3 black-and-white storyboard panels in Row 3 (Panel 7, Panel 8, Panel 9) into a warm cinematic realistic live-action vertical 9:16 video with intimate warm evening indoor lighting and smooth slow camera drift. 0-3.5s: over-the-shoulder view from behind the woman as the man's shoulders visibly soften while both his hands wrap around the warm tea mug. 3.5-7s: medium shot of the couple sitting side by side in comfortable peaceful silence while the papers still remain on the table. 7-10s: calm static wide shot of the two steaming tea mugs resting side by side on the wooden table in soft evening glow. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, preserve consistent character appearance and smooth natural motion without morphing.$r3_3$,
    $vo3$[00:00–00:10 · Row 1 / Panel 1–3]
Saat seseorang sedang kewalahan, ia sering tidak butuh nasihat yang panjang.
(jeda 1 detik)
Ia cuma butuh tahu, ia tidak sendirian.

[00:10–00:20 · Row 2 / Panel 4–6]
Secangkir teh hangat yang diletakkan pelan...
(tarik napas pelan)
ponsel yang ditaruh sebentar, dan kehadiran yang mau mendengarkan tanpa menghakimi.

[00:20–00:30 · Row 3 / Panel 7–9]
Masalahnya memang belum langsung selesai hari itu.
Tapi kadang, kasih paling nyata hadir lewat hal sesederhana: duduk menemani.
(jeda penutup 1,5 detik)$vo3$,
    $cap3$Tidak semua orang yang sedang kewalahan membutuhkan solusi cepat atau nasihat panjang. Kadang, menyeduhkan minuman hangat, meletakkan ponsel sebentar, dan duduk menemani dengan tulus sudah menjadi pertolongan yang berarti.$cap3$
  ),
  (
    'bella-galih',
    $t4$Tiga Menit Jeda Saat Obrolan Mulai Memanas$t4$,
    $pl4$Facebook$pl4$,
    $dur4$± 29 detik$dur4$,
    $aud4$Marah atau tegang di tengah percakapan yang melukai perasaan bersama orang terdekat.$aud4$,
    $val4$Kejujuran saat marah$val4$,
    $st4$Konsep$st4$,
    $pr4$Siap Rekam$pr4$,
    $nar4$Galih$nar4$,
    $bib4$Efesus 4:26 & Yakobus 1:19 — mengakui emosi marah tanpa membalas menyakiti, memberi jeda sebelum berkata jujur dengan jernih.$bib4$,
    $not4$Karakter: Berdua (pasangan pria & wanita). Status Konsep (VO reflektif bebas klaim pribadi). Pertanyaan penggalian: 'Pernah ada momen obrolan kalian mulai tegang, lalu salah satu mengusulkan jeda 3 menit sebelum lanjut bicara jujur? Apa yang paling membantu saat itu?'$not4$,
    $sb4$Buat SATU gambar lembar storyboard video berukuran vertikal (rasio 9:16) dengan resolusi setinggi mungkin. SEMUA teks di dalam gambar harus berbahasa Indonesia dan ditulis persis seperti yang ada di dalam tanda kutip di bawah ini. Jangan menambah teks lain, jangan memakai bahasa Inggris, jangan menerjemahkan, dan periksa ejaan setiap kata.

TATA LETAK LEMBAR
1. Bagian paling atas: judul besar "Tiga Menit Jeda Saat Obrolan Mulai Memanas".
2. Di bawah judul: bar informasi satu baris dengan 4 kolom bersisian:
 - "Tujuan": "Menemani penonton yang sedang marah agar memberi jeda sebelum berkata jujur tanpa melukai"
 - "Durasi Video": "± 29 detik"
 - "Format": "Vertikal 9:16 (Facebook Reels)"
 - "Tone & Nuansa": "Jujur, Dewasa, Tenang, Hangat"
3. Di bawahnya: grid 3 kolom × 3 baris berisi 9 panel vertikal berukuran sama dengan bingkai garis tipis, berurutan dari kiri ke kanan, atas ke bawah. Setiap panel terdiri dari: header di atas, gambar sketsa di tengah, baris teknis kecil, dan caption di bawah gambar (maksimal 2 baris, huruf jelas dan mudah dibaca).

TOKOH UTAMA (wajah, rambut, dan pakaian sama persis di semua panel)
Pasangan ilustratif Indonesia usia akhir 20-an: (1) Pria rambut pendek rapi mengenakan kemeja kasual lengan pendek; (2) Wanita rambut hitam sebahu tergerai rapi mengenakan blus katun polos berlengan tiga perempat. Latar konsisten: ruang keluarga rumah sederhana dengan sofa kain, meja kayu kecil, dua gelas air, dan jendela menghadap pepohonan luar.

ISI 9 PANEL
Panel 1. Header: "01 | Scene 1". Gambar: Medium shot pasangan duduk berjarak di sofa ruang keluarga, kedua bahu tampak tegang dan pandangan sempat saling menghindar. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 1 – Suasana obrolan mendadak terasa tegang."

Panel 2. Header: "02 | Scene 2". Gambar: Medium close-up wajah pria mengerut menahan kesal, tangan mengepal pelan di atas lutut di dekat meja kayu. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 2 – Emosi naik saat merasa tidak dipahami."

Panel 3. Header: "03 | Scene 3". Gambar: Medium close-up wanita menunduk memegang ujung lengan bajunya dengan wajah terluka dan mata berkaca-kaca. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 3 – Kata tajam hampir saja ikut terucap."

Panel 4. Header: "04 | Scene 4". Gambar: Pria mengangkat satu telapak tangan lembut sebagai isyarat tenang minta jeda, lalu berdiri pelan melangkah ke dekat jendela. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 4 – Memilih mengambil jeda tiga menit sejenak."

Panel 5. Header: "05 | Scene 5". Gambar: Medium close-up pria berdiri di dekat jendela memandang pepohonan luar, menarik napas dalam hingga rahangnya mengendur. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 5 – Rasa marah diakui, tapi tidak dibiarkan meledak."

Panel 6. Header: "06 | Scene 6". Gambar: Close-up tangan pria menuangkan air bening ke dua gelas lalu meletakkan satu gelas pelan di meja di depan wanita. Baris teknis: "Shot: CU | Sudut: Sedikit Tinggi". Caption: "Scene 6 – Kembali duduk dengan hati lebih jernih."

Panel 7. Header: "07 | Scene 7". Gambar: Medium shot pasangan duduk kembali lebih rileks saling berhadapan tenang, menyimak satu sama lain tanpa gestur defensif. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 7 – Menyampaikan batas dan perasaan dengan jujur."

Panel 8. Header: "08 | Scene 8". Gambar: Close-up kedua tangan mereka berada tenang di atas meja kayu di dekat gelas air, jarak tidak lagi terasa kaku. Baris teknis: "Shot: CU | Sudut: Sedikit Tinggi". Caption: "Scene 8 – Tetap jujur tanpa harus menambah luka baru."

Panel 9. Header: "09 | Scene 9". Gambar: Bingkai tenang jendela terbuka dengan cahaya sore lembut menyinari ruang keluarga dan dua gelas air di meja kayu. Di atas tertulis "Boleh marah. Beri jeda sebelum menjawab." tanpa elemen promosi. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 9 – Penutup reflektif tentang jeda dan kejujuran."

GAYA VISUAL
Seluruh lembar berupa sketsa pensil hitam-putih (skala abu-abu), bersih, semi-realistis, tanpa warna sama sekali, termasuk bingkai dan teks. Tokoh utama harus konsisten di semua panel.$sb4$,
    $r1_4$Convert the 3 black-and-white storyboard panels in Row 1 (Panel 1, Panel 2, Panel 3) into a warm cinematic realistic live-action vertical 9:16 video of a young Indonesian couple in a sunlit modest living room with natural wood and linen tones. 0-3.5s: medium shot of the couple sitting slightly apart on a fabric sofa with tense posture and averted eyes. 3.5-6.5s: medium close-up of the man with a furrowed brow, clenched hand resting on his knee as he holds back frustration. 6.5-10s: medium close-up of the woman looking downward, gently gripping her sleeve with quiet hurt in her eyes. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, preserve consistent character appearance and smooth natural motion without morphing.$r1_4$,
    $r2_4$Convert the 2 key storyboard panels in Row 2 (Panel 5 and Panel 6, opening smoothly from Panel 4) into a warm cinematic realistic live-action vertical 9:16 video with soft daylight through green trees outside the window and 35mm shallow depth of field. 0-5s: medium close-up of the man standing calmly by the window looking out at swaying green leaves, taking a slow deep breath as his tense jaw and shoulders visibly relax. 5-10s: close-up of his hands calmly pouring clear water into two glasses and setting one gently on the wooden table in front of the woman. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, preserve consistent character appearance and smooth natural motion without morphing.$r2_4$,
    $r3_4$Convert the 3 black-and-white storyboard panels in Row 3 (Panel 7, Panel 8, Panel 9) into a warm cinematic realistic live-action vertical 9:16 video with warm gentle late-afternoon light and calm steady framing. 0-3.5s: medium shot of the couple sitting calmly facing each other again with open, softened body language, nodding gently in quiet understanding. 3.5-7s: close-up of their hands resting peacefully closer together on the wooden coffee table beside the two water glasses. 7-10s: tranquil wide shot of the open window letting soft warm afternoon light fall across the living room and the two glasses. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, preserve consistent character appearance and smooth natural motion without morphing.$r3_4$,
    $vo4$[00:00–00:10 · Row 1 / Panel 1–3]
Saat obrolan mulai memanas, marah itu manusiawi.
(jeda 1 detik)
Kamu tidak harus berpura-pura tidak terluka.

[00:10–00:20 · Row 2 / Panel 4–6]
Tapi sebelum kata tajam terucap, ambil jeda tiga menit saja.
(tarik napas pelan)
Menjauh sebentar, tarik napas, lalu kembali dengan hati yang lebih jernih.

[00:20–00:30 · Row 3 / Panel 7–9]
Jeda bukan berarti mengalah.
Jeda membantu kita tetap jujur pada perasaan sendiri, tanpa menambah luka baru.
(jeda penutup 1,5 detik)$vo4$,
    $cap4$Saat obrolan mulai menegang, kita tetap berhak jujur soal apa yang terasa tidak nyaman. Memberi jeda tiga menit sebelum menjawab membantu kita menyampaikan batas dengan jernih tanpa menambah luka baru.$cap4$
  ),
  (
    'bella-galih',
    $t5$Target Kecil yang Cukup untuk Hari Ini$t5$,
    $pl5$Facebook$pl5$,
    $dur5$± 28 detik$dur5$,
    $aud5$Merasa tertinggal atau kehilangan tenaga karena kemajuan hidup terasa sangat lambat.$aud5$,
    $val5$Ketekunan dalam hal kecil$val5$,
    $st5$Konsep$st5$,
    $pr5$Siap Rekam$pr5$,
    $nar5$Galih$nar5$,
    $bib5$Zakharia 4:10 & Lukas 16:10 — menghargai langkah kecil dan tetap setia melanjutkan bagian yang masuk akal untuk hari ini.$bib5$,
    $not5$Karakter: Wanita sendiri (sesuai suasana refleksi pagi personal). Status Konsep (VO reflektif bebas klaim pribadi). Pertanyaan penggalian: 'Kapan target mingguan terasa terlalu berat lalu mengecilkannya jadi satu langkah sederhana justru menyelamatkan hari itu?'$not5$,
    $sb5$Buat SATU gambar lembar storyboard video berukuran vertikal (rasio 9:16) dengan resolusi setinggi mungkin. SEMUA teks di dalam gambar harus berbahasa Indonesia dan ditulis persis seperti yang ada di dalam tanda kutip di bawah ini. Jangan menambah teks lain, jangan memakai bahasa Inggris, jangan menerjemahkan, dan periksa ejaan setiap kata.

TATA LETAK LEMBAR
1. Bagian paling atas: judul besar "Target Kecil yang Cukup untuk Hari Ini".
2. Di bawah judul: bar informasi satu baris dengan 4 kolom bersisian:
 - "Tujuan": "Menguatkan penonton yang merasa kemajuannya lambat agar menghargai satu langkah kecil"
 - "Durasi Video": "± 28 detik"
 - "Format": "Vertikal 9:16 (Facebook Reels)"
 - "Tone & Nuansa": "Lembut, Realistis, Hangat, Menguatkan"
3. Di bawahnya: grid 3 kolom × 3 baris berisi 9 panel vertikal berukuran sama dengan bingkai garis tipis, berurutan dari kiri ke kanan, atas ke bawah. Setiap panel terdiri dari: header di atas, gambar sketsa di tengah, baris teknis kecil, dan caption di bawah gambar (maksimal 2 baris, huruf jelas dan mudah dibaca).

TOKOH UTAMA (wajah, rambut, dan pakaian sama persis di semua panel)
Tokoh ilustratif seorang wanita muda Indonesia usia akhir 20-an, rambut hitam sebahu terurai rapi, mengenakan kaus lengan panjang polos santai. Properti dan latar konsisten: meja belajar kayu di kamar terang pagi hari, buku agenda berdaftar panjang, selembar kertas catatan kecil, dan pulpen.

ISI 9 PANEL
Panel 1. Header: "01 | Scene 1". Gambar: Close-up buku agenda terbuka penuh daftar panjang berkotak kosong yang belum tercentang, bayangan tangan tokoh melayang ragu. Baris teknis: "Shot: CU | Sudut: Tinggi". Caption: "Scene 1 – Daftar panjang membuat langkah terasa berat."

Panel 2. Header: "02 | Scene 2". Gambar: Wide shot tokoh duduk di meja belajar kamar pagi hari menatap buku agenda dengan bahu melorot. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 2 – Hari dimulai dengan rasa tertinggal."

Panel 3. Header: "03 | Scene 3". Gambar: Medium close-up tokoh menopang dagu dengan wajah letih sambil memutar pelan pulpen di antara jari. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 3 – Rasanya semua target terlalu jauh dikejar."

Panel 4. Header: "04 | Scene 4". Gambar: Tokoh menutup buku agenda tebal itu sejenak lalu mengambil selembar kertas catatan kecil kosong di sudut meja. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 4 – Memilih mengecilkan target hari ini."

Panel 5. Header: "05 | Scene 5". Gambar: Close-up tangan tokoh menulis satu kotak kecil bertuliskan "1 Langkah Hari Ini" di kertas catatan kecil itu. Baris teknis: "Shot: CU | Sudut: Sedikit Tinggi". Caption: "Scene 5 – Menulis satu hal yang masuk akal."

Panel 6. Header: "06 | Scene 6". Gambar: Over-the-shoulder tokoh mulai mengerjakan satu pekerjaannya di meja dengan gerakan tenang dan fokus. Baris teknis: "Shot: OTS | Sudut: Sedikit Tinggi". Caption: "Scene 6 – Melangkah pelan tanpa membandingkan diri."

Panel 7. Header: "07 | Scene 7". Gambar: Close-up ujung pulpen memberi satu tanda centang mantap di dalam kotak kecil pada kertas catatan. Baris teknis: "Shot: CU | Sudut: Tinggi". Caption: "Scene 7 – Satu centang kecil akhirnya selesai."

Panel 8. Header: "08 | Scene 8". Gambar: Medium close-up tokoh tersenyum tipis yang tulus sambil meletakkan pulpen, wajah lebih ringan meski belum semua tuntas. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 8 – Pelan bukan berarti berhenti."

Panel 9. Header: "09 | Scene 9". Gambar: Bingkai tenang kertas catatan kecil dengan satu tanda centang di atas meja kayu diterpa cahaya pagi hangat. Di atas tertulis "Satu langkah kecil hari ini sudah cukup." tanpa elemen jualan. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 9 – Penutup reflektif tentang ketekunan sederhana."

GAYA VISUAL
Seluruh lembar berupa sketsa pensil hitam-putih (skala abu-abu), bersih, semi-realistis, tanpa warna sama sekali, termasuk bingkai dan teks. Tokoh utama harus konsisten di semua panel.$sb5$,
    $r1_5$Convert the 3 black-and-white storyboard panels in Row 1 (Panel 1, Panel 2, Panel 3) into a warm cinematic realistic live-action vertical 9:16 video of a young Indonesian woman at a wooden desk in a softly lit morning bedroom with warm linen and soft natural sunlight. 0-3s: top-down close-up of an open planner filled with long unchecked lists as her hesitant hand hovers gently over the page. 3-6.5s: wide shot slowly moving closer as she sits slumped slightly at the quiet morning desk. 6.5-10s: medium close-up of her resting her chin tiredly on one hand while slowly twirling a pen between her fingers. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, preserve consistent character appearance and smooth natural motion without morphing.$r1_5$,
    $r2_5$Convert the 2 key storyboard panels in Row 2 (Panel 4 and Panel 6, flowing naturally through Panel 5) into a warm cinematic realistic live-action vertical 9:16 video with crisp warm morning window light and 35mm shallow depth of field. 0-5s: medium shot of the same young Indonesian woman calmly closing the thick planner, setting it aside, and pulling out a single small blank note card to jot down one simple task. 5-10s: over-the-shoulder shot as she works steadily and peacefully on that single task at the tidy wooden desk. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, preserve consistent character appearance and smooth natural motion without morphing.$r2_5$,
    $r3_5$Convert the 3 black-and-white storyboard panels in Row 3 (Panel 7, Panel 8, Panel 9) into a warm cinematic realistic live-action vertical 9:16 video with golden morning sunlight and delicate film grain. 0-3s: macro close-up of the pen tip drawing one clean, steady checkmark inside a small box on the note card. 3-6.5s: medium close-up of the woman placing the pen down and giving a soft, genuine small smile with visibly lighter shoulders. 6.5-10s: peaceful static wide shot of the small checked note card resting on the sunlit wooden desk. Duration: 10 seconds max. Silent visual only, no talking, no lip-sync, no on-screen text or subtitles, preserve consistent character appearance and smooth natural motion without morphing.$r3_5$,
    $vo5$[00:00–00:10 · Row 1 / Panel 1–3]
Ada hari ketika kita menatap daftar rencana sendiri, lalu merasa kalah duluan.
(jeda 1 detik)
Kemajuan terasa lambat sekali.

[00:10–00:20 · Row 2 / Panel 4–6]
Tutup dulu daftar panjangnya.
(tarik napas pelan)
Ambil kertas kecil, tulis satu langkah yang paling masuk akal buat hari ini, lalu kerjakan pelan-pelan.

[00:20–00:30 · Row 3 / Panel 7–9]
Jalan kita memang masih panjang.
Tapi melangkah pelan itu tetap melangkah—dan untuk hari ini, itu sudah cukup.
(jeda penutup 1,5 detik)$vo5$,
    $cap5$Kalau kemajuan terasa lambat dan daftar target terlihat terlalu menumpuk, tidak apa-apa mengecilkan target hari ini jadi satu langkah yang paling masuk akal. Pelan bukan berarti berhenti.$cap5$
  )
),
updated as (
  update public.spiritual_contents sc
  set
    platform = p.platform,
    estimated_duration = p.estimated_duration,
    audience_state = p.audience_state,
    core_value = p.core_value,
    story_status = p.story_status,
    production_status = p.production_status,
    narrator = p.narrator,
    bible_reference = p.bible_reference,
    internal_notes = p.internal_notes,
    storyboard_prompt = p.storyboard_prompt,
    row1_animation_prompt = p.row1_animation_prompt,
    row2_animation_prompt = p.row2_animation_prompt,
    row3_animation_prompt = p.row3_animation_prompt,
    voiceover_script = p.voiceover_script,
    facebook_caption = p.facebook_caption,
    updated_at = now()
  from payload p
  where sc.tenant_slug = p.tenant_slug
    and sc.title = p.title
  returning sc.id, sc.tenant_slug, sc.title
)
insert into public.spiritual_contents (
  tenant_slug, title, platform, estimated_duration, audience_state, core_value,
  story_status, production_status, narrator, bible_reference, internal_notes,
  storyboard_prompt, row1_animation_prompt, row2_animation_prompt, row3_animation_prompt,
  voiceover_script, facebook_caption
)
select
  p.tenant_slug, p.title, p.platform, p.estimated_duration, p.audience_state, p.core_value,
  p.story_status, p.production_status, p.narrator, p.bible_reference, p.internal_notes,
  p.storyboard_prompt, p.row1_animation_prompt, p.row2_animation_prompt, p.row3_animation_prompt,
  p.voiceover_script, p.facebook_caption
from payload p
where not exists (
  select 1
  from public.spiritual_contents sc
  where sc.tenant_slug = p.tenant_slug
    and sc.title = p.title
)
returning id, tenant_slug, story_status, production_status, title;

commit;
