-- ==============================================================================
-- Seed: 5 Ide Konten Spiritual Lengkap (Storyboard 9 Scene + Voice Over Siap Baca)
-- Profil: Bella & Galih (bella-galih) · Landasan: SPIRITUAL_FACEBOOK.md
-- Idempotent: aman dijalankan berulang tanpa duplikasi judul per tenant
-- ==============================================================================

begin;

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
  voiceover_script,
  facebook_caption
)
select
  v.tenant_slug,
  v.title,
  v.platform,
  v.estimated_duration,
  v.audience_state,
  v.core_value,
  v.story_status,
  v.production_status,
  v.narrator,
  v.bible_reference,
  v.internal_notes,
  v.storyboard_prompt,
  v.voiceover_script,
  v.facebook_caption
from (values
  (
    'bella-galih',
    $t1$Satu Hal yang Masih Bisa Dikerjakan Hari Ini$t1$,
    $pl1$Facebook$pl1$,
    $dur1$± 36 detik$dur1$,
    $aud1$Lelah dan cemas menunggu kabar atau hasil yang belum pasti setelah sudah berusaha.$aud1$,
    $val1$Berserah sambil tetap bertanggung jawab$val1$,
    $st1$Konsep$st1$,
    $pr1$Siap Rekam$pr1$,
    $nar1$Galih$nar1$,
    $bib1$Matius 6:25–34 & 1 Petrus 5:7 — memercayakan hasil yang berada di luar kendali kita, sambil tetap setia mengerjakan bagian yang masih bisa dikerjakan hari ini.$bib1$,
    $not1$Status Konsep (visual ilustratif, VO reflektif bebas klaim pengalaman pribadi). Pertanyaan penggalian untuk Bella/Galih agar bisa jadi Pengalaman Terkonfirmasi: 'Kapan terakhir kali kalian menunggu kabar penting yang bikin gelisah, lalu memilih tetap mengerjakan satu hal kecil daripada terus memantau HP?'$not1$,
    $sb1$Buat SATU gambar lembar storyboard video berukuran vertikal (rasio 9:16) dengan resolusi setinggi mungkin. SEMUA teks di dalam gambar harus berbahasa Indonesia dan ditulis persis seperti yang ada di dalam tanda kutip di bawah ini. Jangan menambah teks lain, jangan memakai bahasa Inggris, jangan menerjemahkan, dan periksa ejaan setiap kata.

TATA LETAK LEMBAR
1. Bagian paling atas: judul besar "Satu Hal yang Masih Bisa Dikerjakan Hari Ini".
2. Di bawah judul: bar informasi satu baris dengan 4 kolom bersisian:
 - "Tujuan": "Menemani penonton yang cemas menunggu kabar agar fokus pada satu langkah kecil yang masih dalam kendali"
 - "Durasi Video": "± 36 detik"
 - "Format": "Vertikal 9:16 (Facebook Reels)"
 - "Tone & Nuansa": "Tenang, Jujur, Hangat, Reflektif"
3. Di bawahnya: grid 3 kolom × 3 baris berisi 9 panel vertikal berukuran sama dengan bingkai garis tipis, berurutan dari kiri ke kanan, atas ke bawah. Setiap panel terdiri dari: header di atas, gambar sketsa di tengah, baris teknis kecil, dan caption di bawah gambar (maksimal 2 baris, huruf jelas dan mudah dibaca).

TOKOH UTAMA (wajah, rambut, dan pakaian sama persis di semua panel)
Tokoh ilustratif seorang pria muda Indonesia usia akhir 20-an, rambut hitam pendek rapi sedikit bergelombang, wajah teduh tanpa kacamata, mengenakan kaus lengan panjang polos berkerah bulat dengan lengan sedikit digulung. Properti dan latar konsisten di semua panel: meja kayu sederhana di dekat jendela rumah, sebuah ponsel, buku catatan kecil, pulpen, dan gelas air bening.

ISI 9 PANEL
Panel 1. Header: "01 | Scene 1". Gambar: Close-up tangan tokoh menyentuh layar ponsel yang tergeletak di meja kayu, jempol menggeser layar berulang kali dengan gerak gelisah di samping gelas air bening. Baris teknis: "Shot: CU | Sudut: Sedikit Tinggi". Caption: "Scene 1 – Layar ponsel terus dicek menunggu kabar."

Panel 2. Header: "02 | Scene 2". Gambar: Tokoh duduk sendiri di meja kayu dekat jendela berhorden tipis pada sore hari, tubuh sedikit membungkuk menatap ponsel dengan berkas dan buku catatan tertutup di sampingnya. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 2 – Sore terasa panjang saat jawaban belum datang."

Panel 3. Header: "03 | Scene 3". Gambar: Medium close-up wajah tokoh menyandarkan dahi pada satu tangan, mata tampak lelah dan pikiran penuh, ponsel tetap menyala redup di atas meja kayu di depannya. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 3 – Rasa cemas mulai menguras tenaga."

Panel 4. Header: "04 | Scene 4". Gambar: Tokoh membalikkan posisi ponsel hingga layarnya menghadap ke bawah di atas meja kayu, lalu menarik napas pelan sambil meluruskan bahu di dekat jendela. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 4 – Memilih berhenti mengecek layar sejenak."

Panel 5. Header: "05 | Scene 5". Gambar: Over-the-shoulder dari belakang bahu tokoh saat ia membuka buku catatan kosong dan mulai menulis dua kolom sederhana dengan pulpen di meja kayu. Baris teknis: "Shot: OTS | Sudut: Sedikit Tinggi". Caption: "Scene 5 – Memilah mana yang bisa dan tidak bisa diatur."

Panel 6. Header: "06 | Scene 6". Gambar: Close-up halaman buku catatan; tangan tokoh melingkari satu baris singkat bertuliskan "Bagianku Hari Ini" dengan pulpen secara rapi dan tenang. Baris teknis: "Shot: CU | Sudut: Tinggi". Caption: "Scene 6 – Memilih satu bagian kecil yang masih sanggup dilakukan."

Panel 7. Header: "07 | Scene 7". Gambar: Tokoh mulai merapikan berkas dan menulis dengan fokus di meja kayu, ekspresi wajah jauh lebih tenang sementara ponsel tetap tertelungkup di pojok meja. Baris teknis: "Shot: MS | Sudut: Sedikit Rendah". Caption: "Scene 7 – Satu langkah kecil mulai dikerjakan."

Panel 8. Header: "08 | Scene 8". Gambar: Tokoh meneguk air dari gelas bening sambil menatap keluar jendela sore yang mulai redup, bahu tampak lebih rileks meski jawaban yang ditunggu belum juga tiba. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 8 – Kabar belum datang, tapi hati lebih lapang."

Panel 9. Header: "09 | Scene 9". Gambar: Bingkai tenang meja kayu rapi dengan buku catatan terbuka, pulpen di atasnya, dan cahaya jendela lembut. Di bagian atas ruang kosong tertulis kalimat refleksi singkat "Lepaskan hasilnya. Kerjakan bagianmu hari ini." tanpa ikon komersial atau kontak apa pun. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 9 – Penutup reflektif yang tenang."

GAYA VISUAL
Seluruh lembar berupa sketsa pensil hitam-putih (skala abu-abu), bersih, semi-realistis, tanpa warna sama sekali, termasuk bingkai dan teks. Tokoh utama harus konsisten di semua panel.$sb1$,
    $vo1$[00:00–00:08 · Panel 1–2]
Menunggu kabar yang belum pasti itu sering kali lebih melelahkan daripada usahanya sendiri.
(jeda 1 detik)
Ponsel terus dicek, tapi layar tetap sepi.

[00:08–00:16 · Panel 3–4]
Wajar kalau di titik ini rasanya cemas, atau capek karena pikiran terus berlari ke mana-mana.
(tarik napas pelan)
Tapi ada hal-hal yang memang sudah di luar jangkauan tangan kita.

[00:16–00:25 · Panel 5–6]
Mungkin hari ini kita tidak harus menyelesaikan semuanya.
Cukup taruh ponsel sebentar... (jeda 1 detik)
lalu pilah: mana hasil yang perlu dipercayakan, dan mana satu hal kecil yang masih jadi bagian kita hari ini.

[00:25–00:36 · Panel 7–9]
Kerjakan satu bagian itu pelan-pelan.
(jeda 1 detik)
Kabarnya memang belum tentu datang hari ini... tapi setidaknya, hati kita tidak habis terbakar oleh cemas.
(jeda penutup 2 detik)$vo1$,
    $cap1$Menunggu jawaban setelah berusaha itu memang melelahkan. Kalau hari ini hasilnya masih di luar kendali, tidak apa-apa berhenti mengecek layar sebentar, lalu pilih satu bagian kecil yang masih sanggup kamu kerjakan. Sisanya, biarkan waktu dan kepercayaan yang menjaga.$cap1$
  ),
  (
    'bella-galih',
    $t2$Saat Rencana yang Sudah Disiapkan Mendadak Batal$t2$,
    $pl2$Facebook$pl2$,
    $dur2$± 38 detik$dur2$,
    $aud2$Kecewa berat dan kehilangan arah karena rencana yang sudah lama dipersiapkan batal di tengah jalan.$aud2$,
    $val2$Harapan di tengah kecewa$val2$,
    $st2$Konsep$st2$,
    $pr2$Siap Rekam$pr2$,
    $nar2$Galih$nar2$,
    $bib2$Ratapan 3:21–26 & Mazmur 34:19 — memberi ruang jujur untuk rasa kecewa sebelum perlahan menata ulang langkah berikutnya.$bib2$,
    $not2$Status Konsep (visual ilustratif, VO reflektif). Pertanyaan penggalian untuk Bella/Galih: 'Pernah ada rencana besar yang sudah kalian siapkan matang lalu batal? Apa hal paling jujur yang kalian rasakan hari itu, dan kapan akhirnya siap membahas langkah baru?'$not2$,
    $sb2$Buat SATU gambar lembar storyboard video berukuran vertikal (rasio 9:16) dengan resolusi setinggi mungkin. SEMUA teks di dalam gambar harus berbahasa Indonesia dan ditulis persis seperti yang ada di dalam tanda kutip di bawah ini. Jangan menambah teks lain, jangan memakai bahasa Inggris, jangan menerjemahkan, dan periksa ejaan setiap kata.

TATA LETAK LEMBAR
1. Bagian paling atas: judul besar "Saat Rencana yang Sudah Disiapkan Mendadak Batal".
2. Di bawah judul: bar informasi satu baris dengan 4 kolom bersisian:
 - "Tujuan": "Memberi ruang jujur bagi penonton yang kecewa agar tidak memaksa diri langsung kuat"
 - "Durasi Video": "± 38 detik"
 - "Format": "Vertikal 9:16 (Facebook Reels)"
 - "Tone & Nuansa": "Empatik, Jujur, Pelan, Menenangkan"
3. Di bawahnya: grid 3 kolom × 3 baris berisi 9 panel vertikal berukuran sama dengan bingkai garis tipis, berurutan dari kiri ke kanan, atas ke bawah. Setiap panel terdiri dari: header di atas, gambar sketsa di tengah, baris teknis kecil, dan caption di bawah gambar (maksimal 2 baris, huruf jelas dan mudah dibaca).

TOKOH UTAMA (wajah, rambut, dan pakaian sama persis di semua panel)
Tokoh ilustratif seorang wanita muda Indonesia usia akhir 20-an, rambut hitam sebahu diikat rendah sederhana, wajah lembut tanpa riasan mencolok, mengenakan kardigan rajut tipis di atas kaus polos. Properti dan latar konsisten: ruang makan rumah yang tenang, meja kayu dengan kalender meja, map kertas rencana, dan cangkir keramik hangat.

ISI 9 PANEL
Panel 1. Header: "01 | Scene 1". Gambar: Close-up tangan tokoh mencoret pelan satu tanggal yang sebelumnya dilingkari tebal pada kalender meja di atas meja kayu. Baris teknis: "Shot: CU | Sudut: Sedikit Tinggi". Caption: "Scene 1 – Satu tanggal penting akhirnya dicoret."

Panel 2. Header: "02 | Scene 2". Gambar: Tokoh duduk di kursi meja makan yang sepi, di depannya terbuka map kertas catatan persiapan dan kalender meja di bawah cahaya sore yang teduh. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 2 – Semua yang disiapkan tiba-tiba berhenti."

Panel 3. Header: "03 | Scene 3". Gambar: Medium close-up tokoh menunduk menatap map kertas di depannya, bahu sedikit turun, raut wajah jujur menahan kecewa tanpa dibuat-buat. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 3 – Rasa kecewa hadir dan terasa nyata."

Panel 4. Header: "04 | Scene 4". Gambar: Tokoh menutup map kertas itu perlahan dengan kedua tangan, lalu menyandarkan punggung ke sandaran kursi sambil menghela napas panjang. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 4 – Memberi jeda tanpa memaksa langsung bangkit."

Panel 5. Header: "05 | Scene 5". Gambar: Tokoh berdiri di sudut dapur sederhana menuangkan air hangat ke dalam cangkir keramik polos, uap tipis naik lembut di cahaya jendela. Baris teknis: "Shot: MS | Sudut: Sedikit Tinggi". Caption: "Scene 5 – Memilih menenangkan diri terlebih dahulu."

Panel 6. Header: "06 | Scene 6". Gambar: Close-up kedua telapak tangan tokoh menggenggam cangkir keramik hangat di atas meja kayu sementara map catatan kini tersimpan rapi di pinggir meja. Baris teknis: "Shot: CU | Sudut: Sedikit Tinggi". Caption: "Scene 6 – Menghangatkan hati sebelum berpikir jauh."

Panel 7. Header: "07 | Scene 7". Gambar: Over-the-shoulder tangan tokoh membalik halaman kalender meja ke minggu depan tanpa menulis apa pun dulu, hanya memberi ruang kosong yang bersih. Baris teknis: "Shot: OTS | Sudut: Sedikit Tinggi". Caption: "Scene 7 – Menunda rencana baru sampai hati siap."

Panel 8. Header: "08 | Scene 8". Gambar: Tokoh duduk tenang memegang cangkir hangat sambil memandang keluar jendela, raut wajah masih sendu namun sudah jauh lebih damai dan tidak terburu-buru. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 8 – Belum tahu jawabannya, tapi tidak lagi memaksa diri."

Panel 9. Header: "09 | Scene 9". Gambar: Bingkai tenang meja kayu dengan cangkir keramik hangat di samping map catatan tertutup rapi. Di ruang kosong atas tertulis kalimat singkat "Boleh kecewa hari ini. Langkah berikutnya tunggu besok." tanpa grafik promosi atau kontak. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 9 – Penutup reflektif tentang ruang untuk kecewa."

GAYA VISUAL
Seluruh lembar berupa sketsa pensil hitam-putih (skala abu-abu), bersih, semi-realistis, tanpa warna sama sekali, termasuk bingkai dan teks. Tokoh utama harus konsisten di semua panel.$sb2$,
    $vo2$[00:00–00:08 · Panel 1–2]
Rasanya tidak enak sekali, ya...
(jeda 1 detik)
saat sesuatu yang sudah kita persiapkan lama, tiba-tiba batal begitu saja.

[00:08–00:17 · Panel 3–4]
Kalau hari ini kamu sedang kecewa, kamu tidak perlu buru-buru bilang "tidak apa-apa".
(tarik napas pelan)
Kecewa itu bukan tanda kamu kurang kuat. Itu cuma tanda kamu sungguh-sungguh peduli.

[00:17–00:27 · Panel 5–7]
Tutup dulu rencananya sebentar.
Seduh minuman hangat... beri hatimu waktu untuk bernapas.
(jeda 1 detik)
Kita tidak wajib langsung menemukan jalan keluar di hari yang sama saat rencana itu runtuh.

[00:27–00:38 · Panel 8–9]
Hari ini, cukup akui bahwa rasanya memang berat.
(jeda 1 detik)
Besok, saat hati sedikit lebih tenang, kita selalu bisa mulai lagi dengan langkah yang baru.
(jeda penutup 2 detik)$vo2$,
    $cap2$Saat rencana yang sudah disiapkan matang tiba-tiba batal, tidak apa-apa kalau hari ini kamu hanya ingin mengakui bahwa rasanya memang mengecewakan. Kamu boleh istirahat dulu, lalu menata langkah berikutnya saat hati sudah sedikit lebih tenang.$cap2$
  ),
  (
    'bella-galih',
    $t3$Secangkir Teh Tanpa Banyak Nasihat$t3$,
    $pl3$Facebook$pl3$,
    $dur3$± 36 detik$dur3$,
    $aud3$Merasa sendirian saat kewalahan atau sulit merasakan kebaikan kasih di tengah hari yang berat.$aud3$,
    $val3$Kasih yang hadir$val3$,
    $st3$Konsep$st3$,
    $pr3$Siap Rekam$pr3$,
    $nar3$Galih$nar3$,
    $bib3$Lukas 10:25–37 (Orang Samaria yang Baik Hati) & Roma 12:15 — kasih yang terasa nyata lewat tindakan sederhana untuk hadir dan mendengarkan orang yang sedang kewalahan.$bib3$,
    $not3$Status Konsep (visual ilustratif, VO reflektif). Pertanyaan penggalian untuk Bella/Galih: 'Pernah ada momen ketika salah satu dari kalian atau teman dekat sedang kewalahan, lalu kehadiran sederhana tanpa banyak nasihat justru jadi pertolongan paling terasa? Ceritakan momen itu.'$not3$,
    $sb3$Buat SATU gambar lembar storyboard video berukuran vertikal (rasio 9:16) dengan resolusi setinggi mungkin. SEMUA teks di dalam gambar harus berbahasa Indonesia dan ditulis persis seperti yang ada di dalam tanda kutip di bawah ini. Jangan menambah teks lain, jangan memakai bahasa Inggris, jangan menerjemahkan, dan periksa ejaan setiap kata.

TATA LETAK LEMBAR
1. Bagian paling atas: judul besar "Secangkir Teh Tanpa Banyak Nasihat".
2. Di bawah judul: bar informasi satu baris dengan 4 kolom bersisian:
 - "Tujuan": "Menggambarkan kasih yang terasa nyata lewat kehadiran dan kemauan mendengarkan"
 - "Durasi Video": "± 36 detik"
 - "Format": "Vertikal 9:16 (Facebook Reels)"
 - "Tone & Nuansa": "Hangat, Sederhana, Tulus, Teduh"
3. Di bawahnya: grid 3 kolom × 3 baris berisi 9 panel vertikal berukuran sama dengan bingkai garis tipis, berurutan dari kiri ke kanan, atas ke bawah. Setiap panel terdiri dari: header di atas, gambar sketsa di tengah, baris teknis kecil, dan caption di bawah gambar (maksimal 2 baris, huruf jelas dan mudah dibaca).

TOKOH UTAMA (wajah, rambut, dan pakaian sama persis di semua panel)
Dua tokoh ilustratif: (1) Tokoh A, pria muda akhir 20-an berkaus polo kasual polos yang tampak kewalahan di depan tumpukan kertas catatan di meja ruang tamu; (2) Tokoh B, wanita muda akhir 20-an berambut ikat rapi berkemeja lengan panjang santai yang hadir menemani. Latar konsisten: ruang tamu rumah sederhana dengan meja kayu rendah, dua cangkir teh hangat, dan pencahayaan lampu sore yang lembut.

ISI 9 PANEL
Panel 1. Header: "01 | Scene 1". Gambar: Close-up tumpukan kertas catatan, kalkulator, dan tangan Tokoh A yang mengusap pelipis dengan lelah di atas meja kayu ruang tamu. Baris teknis: "Shot: CU | Sudut: Sedikit Tinggi". Caption: "Scene 1 – Hari yang terasa terlalu penuh untuk dipikul sendiri."

Panel 2. Header: "02 | Scene 2". Gambar: Wide shot Tokoh A duduk termenung di meja ruang tamu penuh catatan, sementara dari ambang pintu dapur Tokoh B memperhatikannya dengan tatapan peduli. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 2 – Kadang yang berat terlihat dari diamnya seseorang."

Panel 3. Header: "03 | Scene 3". Gambar: Medium close-up Tokoh A menatap kosong ke meja, bahu tampak kaku dan lelah karena semua terasa harus dibereskan sekaligus. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 3 – Kewalahan sering bikin orang bingung harus cerita apa."

Panel 4. Header: "04 | Scene 4". Gambar: Tokoh B berdiri di meja dapur menyiapkan dua cangkir teh hangat, memilih tidak langsung berbicara panjang dan hanya menyiapkan sesuatu yang sederhana. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 4 – Memilih hadir dulu daripada langsung menasihati."

Panel 5. Header: "05 | Scene 5". Gambar: Close-up tangan Tokoh B meletakkan satu cangkir teh hangat perlahan di meja kayu tepat di samping tangan Tokoh A. Baris teknis: "Shot: CU | Sudut: Sedikit Tinggi". Caption: "Scene 5 – Satu cangkir hangat sebagai tanda kepedulian."

Panel 6. Header: "06 | Scene 6". Gambar: Medium shot Tokoh B duduk di sebelah Tokoh A dengan sikap tenang, tidak memegang ponsel, tubuh condong sedikit mendengarkan saat Tokoh A mulai angkat bicara. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 6 – Duduk tenang dan benar-benar mendengarkan."

Panel 7. Header: "07 | Scene 7". Gambar: Over-the-shoulder dari belakang Tokoh B terlihat bahu Tokoh A mulai mengendur dan wajahnya sedikit lebih lega saat menggenggam cangkir hangat. Baris teknis: "Shot: OTS | Sudut: Sejajar Mata". Caption: "Scene 7 – Beban belum hilang, tapi tak lagi sendirian."

Panel 8. Header: "08 | Scene 8". Gambar: Medium shot keduanya duduk berdampingan dalam keheningan yang nyaman di ruang tamu sore hari dengan tumpukan catatan masih ada di meja. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 8 – Kadang kebaikan terasa paling nyata lewat ditemani."

Panel 9. Header: "09 | Scene 9". Gambar: Bingkai tenang dua cangkir teh hangat berdampingan di atas meja kayu di cahaya lampu sore. Di bagian atas tertulis kalimat singkat "Hadir dan mendengarkan itu sudah pertolongan." tanpa elemen komersial atau kontak. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 9 – Penutup reflektif tentang kasih yang sederhana."

GAYA VISUAL
Seluruh lembar berupa sketsa pensil hitam-putih (skala abu-abu), bersih, semi-realistis, tanpa warna sama sekali, termasuk bingkai dan teks. Tokoh utama harus konsisten di semua panel.$sb3$,
    $vo3$[00:00–00:08 · Panel 1–2]
Saat seseorang sedang benar-benar kewalahan, kadang ia tidak sedang mencari jawaban yang panjang.
(jeda 1 detik)
Ia cuma butuh tahu, ia tidak sendirian.

[00:08–00:16 · Panel 3–4]
Kita sering bingung mau membantu apa, lalu refleks memberi banyak nasihat.
(tarik napas pelan)
Padahal, kehadiran yang tenang sering jauh lebih menolong.

[00:16–00:26 · Panel 5–7]
Secangkir teh hangat yang diletakkan tanpa diminta...
ponsel yang ditaruh sebentar...
dan telinga yang mau benar-benar mendengarkan tanpa menghakimi.

[00:26–00:36 · Panel 8–9]
Masalahnya memang belum langsung selesai hari itu juga.
(jeda 1 detik)
Tapi kadang, kebaikan paling nyata di dunia ini hadir lewat hal sesederhana: duduk menemani.
(jeda penutup 2 detik)$vo3$,
    $cap3$Tidak semua orang yang sedang kewalahan membutuhkan solusi cepat atau nasihat panjang. Kadang, meletakkan ponsel sebentar, menyeduhkan minuman hangat, dan duduk mendengarkan dengan tulus sudah menjadi pertolongan yang sangat berarti.$cap3$
  ),
  (
    'bella-galih',
    $t4$Tiga Menit Sebelum Membalas Pesan Saat Marah$t4$,
    $pl4$Facebook$pl4$,
    $dur4$± 36 detik$dur4$,
    $aud4$Marah, tersinggung, atau tegang karena percakapan yang melukai perasaan.$aud4$,
    $val4$Kejujuran saat marah$val4$,
    $st4$Konsep$st4$,
    $pr4$Siap Rekam$pr4$,
    $nar4$Galih$nar4$,
    $bib4$Efesus 4:26 & Yakobus 1:19 — mengakui emosi marah tanpa membalas dengan kata yang melukai, lalu menyampaikan kebutuhan atau batas dengan jujur dan jernih.$bib4$,
    $not4$Status Konsep (visual ilustratif, VO reflektif). Pertanyaan penggalian untuk Bella/Galih: 'Pernah ada momen ketika kalian merasa sangat kesal dalam obrolan, lalu memilih mengambil jeda beberapa menit sebelum menjawab? Apa yang berubah setelah jeda itu?'$not4$,
    $sb4$Buat SATU gambar lembar storyboard video berukuran vertikal (rasio 9:16) dengan resolusi setinggi mungkin. SEMUA teks di dalam gambar harus berbahasa Indonesia dan ditulis persis seperti yang ada di dalam tanda kutip di bawah ini. Jangan menambah teks lain, jangan memakai bahasa Inggris, jangan menerjemahkan, dan periksa ejaan setiap kata.

TATA LETAK LEMBAR
1. Bagian paling atas: judul besar "Tiga Menit Sebelum Membalas Pesan Saat Marah".
2. Di bawah judul: bar informasi satu baris dengan 4 kolom bersisian:
 - "Tujuan": "Menemani penonton yang sedang marah agar memberi jeda sebelum berkata jujur tanpa melukai"
 - "Durasi Video": "± 36 detik"
 - "Format": "Vertikal 9:16 (Facebook Reels)"
 - "Tone & Nuansa": "Jujur, Tegas, Tenang, Dewasa"
3. Di bawahnya: grid 3 kolom × 3 baris berisi 9 panel vertikal berukuran sama dengan bingkai garis tipis, berurutan dari kiri ke kanan, atas ke bawah. Setiap panel terdiri dari: header di atas, gambar sketsa di tengah, baris teknis kecil, dan caption di bawah gambar (maksimal 2 baris, huruf jelas dan mudah dibaca).

TOKOH UTAMA (wajah, rambut, dan pakaian sama persis di semua panel)
Tokoh ilustratif seorang pria muda Indonesia usia akhir 20-an, rambut pendek rapi, mengenakan kemeja kasual lengan pendek berkancing rapi. Properti dan latar konsisten: ruang kerja kecil di rumah dengan meja kayu, kursi, ponsel genggam, dan jendela yang menghadap pepohonan luar.

ISI 9 PANEL
Panel 1. Header: "01 | Scene 1". Gambar: Close-up kedua ibu jari tokoh mengetik sangat cepat di layar ponsel dengan genggaman kencang di atas meja kayu. Baris teknis: "Shot: CU | Sudut: Sedikit Tinggi". Caption: "Scene 1 – Tangan langsung ingin membalas saat emosi naik."

Panel 2. Header: "02 | Scene 2". Gambar: Tokoh duduk kaku di ruang kerja kecilnya, menatap layar ponsel dengan alis berkerut dan rahang sedikit tegang. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 2 – Satu pesan singkat membuat suasana hati memanas."

Panel 3. Header: "03 | Scene 3". Gambar: Close-up jempol tokoh melayang tepat di atas tombol kirim pada layar ponsel yang penuh paragraf draf pesan, tanpa menampilkan nama pengirim. Baris teknis: "Shot: CU | Sudut: Tinggi". Caption: "Scene 3 – Kalimat tajam sudah siap dikirim."

Panel 4. Header: "04 | Scene 4". Gambar: Tokoh menurunkan ponselnya ke meja kayu dan berdiri menjauh sebentar menuju jendela, menarik napas dalam dengan mata terpejam sejenak. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 4 – Memilih mengambil jeda tiga menit sebelum membalas."

Panel 5. Header: "05 | Scene 5". Gambar: Medium close-up tokoh memandang pepohonan di luar jendela, bahu yang tadinya kaku perlahan turun dan ekspresi mulai jernih. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 5 – Rasa marah diakui, tapi tidak dibiarkan mengendalikan."

Panel 6. Header: "06 | Scene 6". Gambar: Over-the-shoulder tangan tokoh kembali mengambil ponsel dan menghapus draf kalimat panjang yang emosional satu per satu. Baris teknis: "Shot: OTS | Sudut: Sedikit Tinggi". Caption: "Scene 6 – Menghapus kalimat yang hanya akan menambah luka."

Panel 7. Header: "07 | Scene 7". Gambar: Close-up tangan tokoh mengetik pesan yang jauh lebih pendek dan tenang, lalu menekan tombol kirim dengan mantap. Baris teknis: "Shot: CU | Sudut: Sedikit Tinggi". Caption: "Scene 7 – Menyampaikan rasa tidak nyaman dengan jelas."

Panel 8. Header: "08 | Scene 8". Gambar: Tokoh meletakkan ponsel kembali di meja dan duduk tegak dengan ekspresi lega meski percakapan belum selesai sepenuhnya. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 8 – Tetap jujur tanpa harus menyesali ucapan sendiri."

Panel 9. Header: "09 | Scene 9". Gambar: Bingkai tenang jendela terbuka dengan cahaya lembut menyinari meja kerja dan ponsel yang diam. Di bagian atas tertulis "Boleh marah. Beri jeda sebelum menjawab." tanpa elemen promosi atau kontak. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 9 – Penutup reflektif tentang jeda dan kejujuran."

GAYA VISUAL
Seluruh lembar berupa sketsa pensil hitam-putih (skala abu-abu), bersih, semi-realistis, tanpa warna sama sekali, termasuk bingkai dan teks. Tokoh utama harus konsisten di semua panel.$sb4$,
    $vo4$[00:00–00:08 · Panel 1–2]
Pernah mengetik balasan panjang saat hati lagi panas...
(jeda 1 detik)
karena rasanya benar-benar tidak terima?

[00:08–00:16 · Panel 3–4]
Marah saat terluka itu manusiawi. Kamu tidak harus berpura-pura tidak tersinggung.
(tarik napas pelan)
Tapi sebelum menekan tombol kirim, coba beri diri sendiri jeda tiga menit saja.

[00:16–00:26 · Panel 5–7]
Taruh ponselnya sebentar. Tarik napas.
Bukan supaya kamu mengalah dan memendam semuanya...
(jeda 1 detik)
tapi supaya kamu bisa menghapus kata yang melukai, lalu tetap berkata jujur tentang batas yang kamu butuhkan.

[00:26–00:36 · Panel 8–9]
Masalahnya mungkin masih perlu dibicarakan lagi nanti.
(jeda 1 detik)
Setidaknya, kamu jujur pada perasaanmu—tanpa harus menyesali ucapanmu sendiri.
(jeda penutup 2 detik)$vo4$,
    $cap4$Saat tersinggung atau marah dalam percakapan, kamu tetap berhak jujur soal apa yang terasa tidak nyaman. Bedanya, memberi jeda tiga menit sebelum membalas membantu kita menyampaikan batas dengan jelas tanpa menambah luka baru.$cap4$
  ),
  (
    'bella-galih',
    $t5$Target Kecil yang Cukup untuk Hari Ini$t5$,
    $pl5$Facebook$pl5$,
    $dur5$± 35 detik$dur5$,
    $aud5$Merasa tertinggal, gagal, atau kehilangan tenaga karena kemajuan hidup terasa sangat lambat.$aud5$,
    $val5$Ketekunan dalam hal kecil$val5$,
    $st5$Konsep$st5$,
    $pr5$Siap Rekam$pr5$,
    $nar5$Galih$nar5$,
    $bib5$Zakharia 4:10 & Lukas 16:10 — tidak meremehkan langkah kecil dan tetap setia melanjutkan bagian yang masuk akal untuk hari ini.$bib5$,
    $not5$Status Konsep (visual ilustratif, VO reflektif). Pertanyaan penggalian untuk Bella/Galih: 'Pernah ada minggu ketika target kalian terasa terlalu berat dan kemajuan terasa lambat, lalu kalian sengaja mengecilkan target jadi satu hal sederhana saja? Apa hal kecil itu?'$not5$,
    $sb5$Buat SATU gambar lembar storyboard video berukuran vertikal (rasio 9:16) dengan resolusi setinggi mungkin. SEMUA teks di dalam gambar harus berbahasa Indonesia dan ditulis persis seperti yang ada di dalam tanda kutip di bawah ini. Jangan menambah teks lain, jangan memakai bahasa Inggris, jangan menerjemahkan, dan periksa ejaan setiap kata.

TATA LETAK LEMBAR
1. Bagian paling atas: judul besar "Target Kecil yang Cukup untuk Hari Ini".
2. Di bawah judul: bar informasi satu baris dengan 4 kolom bersisian:
 - "Tujuan": "Menguatkan penonton yang merasa kemajuannya lambat agar tetap menghargai satu langkah kecil"
 - "Durasi Video": "± 35 detik"
 - "Format": "Vertikal 9:16 (Facebook Reels)"
 - "Tone & Nuansa": "Lembut, Realistis, Hangat, Menguatkan"
3. Di bawahnya: grid 3 kolom × 3 baris berisi 9 panel vertikal berukuran sama dengan bingkai garis tipis, berurutan dari kiri ke kanan, atas ke bawah. Setiap panel terdiri dari: header di atas, gambar sketsa di tengah, baris teknis kecil, dan caption di bawah gambar (maksimal 2 baris, huruf jelas dan mudah dibaca).

TOKOH UTAMA (wajah, rambut, dan pakaian sama persis di semua panel)
Tokoh ilustratif seorang wanita muda Indonesia usia akhir 20-an, rambut hitam sebahu terurai rapi, mengenakan kaus lengan panjang santai berpotongan sederhana. Properti dan latar konsisten: meja belajar kayu di kamar yang terang alami, buku agenda dengan daftar panjang, selembar kertas catatan tempel kecil, dan pulpen.

ISI 9 PANEL
Panel 1. Header: "01 | Scene 1". Gambar: Close-up buku agenda terbuka penuh daftar panjang berisi banyak kotak kosong yang belum tercentang, bayangan tangan tokoh melayang ragu di atasnya. Baris teknis: "Shot: CU | Sudut: Tinggi". Caption: "Scene 1 – Daftar panjang yang membuat langkah terasa berat."

Panel 2. Header: "02 | Scene 2". Gambar: Wide shot tokoh duduk di meja belajar di sudut kamar pagi hari, menatap buku agenda dengan bahu melorot dan suasana kamar yang sunyi. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 2 – Hari baru dimulai dengan rasa tertinggal."

Panel 3. Header: "03 | Scene 3". Gambar: Medium close-up tokoh menopang dagu dengan wajah letih, pulpen hanya diputar pelan di antara jari-jarinya. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 3 – Rasanya semua target terlalu jauh untuk dikejar."

Panel 4. Header: "04 | Scene 4". Gambar: Tokoh menutup buku agenda tebal itu sejenak, lalu mengambil selembar kertas catatan kecil yang masih kosong di sudut meja. Baris teknis: "Shot: MS | Sudut: Sejajar Mata". Caption: "Scene 4 – Memilih mengecilkan target hari ini."

Panel 5. Header: "05 | Scene 5". Gambar: Close-up tangan tokoh menuliskan satu kotak kecil dan tulisan singkat "1 Langkah Hari Ini" di atas kertas catatan kecil tersebut. Baris teknis: "Shot: CU | Sudut: Sedikit Tinggi". Caption: "Scene 5 – Menulis satu hal yang benar-benar masuk akal."

Panel 6. Header: "06 | Scene 6". Gambar: Over-the-shoulder tokoh mulai mengerjakan satu pekerjaannya di meja dengan gerakan tenang dan fokus tanpa terganggu daftar panjang tadi. Baris teknis: "Shot: OTS | Sudut: Sedikit Tinggi". Caption: "Scene 6 – Melangkah pelan tanpa membandingkan kecepatan."

Panel 7. Header: "07 | Scene 7". Gambar: Close-up ujung pulpen memberi satu tanda centang mantap di dalam kotak kecil pada kertas catatan itu. Baris teknis: "Shot: CU | Sudut: Tinggi". Caption: "Scene 7 – Satu centang kecil akhirnya selesai."

Panel 8. Header: "08 | Scene 8". Gambar: Medium close-up tokoh tersenyum tipis yang tulus sambil membereskan pulpen, wajah terlihat lebih ringan meski masih banyak hal belum tuntas. Baris teknis: "Shot: MCU | Sudut: Sejajar Mata". Caption: "Scene 8 – Pelan bukan berarti berhenti."

Panel 9. Header: "09 | Scene 9". Gambar: Bingkai tenang kertas catatan kecil dengan satu tanda centang di atas meja kayu diterpa cahaya pagi yang hangat. Di ruang kosong atas tertulis "Satu langkah kecil hari ini sudah cukup." tanpa grafik jualan atau kontak. Baris teknis: "Shot: WS | Sudut: Sejajar Mata". Caption: "Scene 9 – Penutup reflektif tentang ketekunan sederhana."

GAYA VISUAL
Seluruh lembar berupa sketsa pensil hitam-putih (skala abu-abu), bersih, semi-realistis, tanpa warna sama sekali, termasuk bingkai dan teks. Tokoh utama harus konsisten di semua panel.$sb5$,
    $vo5$[00:00–00:08 · Panel 1–2]
Ada hari-hari ketika kita menatap daftar rencana sendiri...
(jeda 1 detik)
dan sebelum mulai saja, rasanya sudah kalah duluan.

[00:08–00:16 · Panel 3–4]
Saat kemajuan terasa lambat, kita sering terlalu keras menilai diri sendiri.
(tarik napas pelan)
Seolah kalau belum bisa melompat jauh, berarti tidak ada artinya.

[00:16–00:25 · Panel 5–7]
Coba tutup dulu daftar panjangnya.
Ambil kertas kecil... lalu tulis satu langkah saja yang paling masuk akal buat hari ini.
(jeda 1 detik)
Kerjakan pelan-pelan, sampai satu kotak kecil itu tercentang.

[00:25–00:35 · Panel 8–9]
Jalan kita memang masih panjang.
(jeda 1 detik)
Tapi melangkah pelan itu tetap melangkah—dan untuk hari ini, itu sudah cukup.
(jeda penutup 2 detik)$vo5$,
    $cap5$Kalau kemajuanmu terasa lambat dan daftar target terlihat terlalu menumpuk, tidak apa-apa mengecilkan target hari ini jadi satu langkah yang paling masuk akal. Pelan bukan berarti berhenti.$cap5$
  )
) as v(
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
  voiceover_script,
  facebook_caption
)
where not exists (
  select 1
  from public.spiritual_contents sc
  where sc.tenant_slug = v.tenant_slug
    and sc.title = v.title
)
returning id, tenant_slug, story_status, production_status, title;

commit;
