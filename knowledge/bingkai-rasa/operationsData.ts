import type { TenantOperationsConfig } from "../../src/types/knowledge";

export const OPERATIONS_DATA: TenantOperationsConfig = {
  featureSubtitles: {
    "client-brief": "Rundown, Transfer & Revisi",
    "pricing-calculator": "Floor Price & Margin Paket",
    "partners-creators": "WO, Hotel & Talent Pool",
    "field-playbook": "SOP Adat, Candid & Spot",
    "assets-inventory": "Dimiliki, Sewa & Toko",
    "proposal-generator": "Editor & Live Preview",
  },
  placeholders: {
    workActivity: "Contoh: Syuting Acara / Editing Teaser",
    workPic: "Contoh: Tim Kamera A",
    briefClientName: "Contoh: Acara Pernikahan / Wisuda",
    briefLocation: "Contoh: Lokasi Acara / Venue",
    briefRundownUrl: "https://drive.google.com/... atau link catatan rundown",
    briefRundownNotes: "Jam prosesi inti, sesi foto, atau rute perjalanan...",
    briefVipList: "Contoh: Orang tua, keluarga inti, tokoh utama acara",
    pricingPackageName: "Contoh: Paket WCC 6 Jam",
    pricingPackageNotes: "Misal: Termasuk 3 video vertikal, raw via Drive/AirDrop, maks 2x revisi",
    partnerName: "Contoh: Nama WO / Hotel / Agen Tur",
    partnerNotes: "Misal: Fee referral / status proposal",
    creatorName: "Contoh: Nama Kreator",
    creatorGear: "Contoh: Smartphone kamera utama, Gimbal Brica, Clip-on Mic",
    creatorNotes: "Catatan keahlian (candid, komedi BTS, fast cut)",
    playbookTitle: "Contoh: Spot Sunset / Panduan Prosesi",
    playbookContent: "Tulis langkah penting, jam cahaya terbaik, atau ide konten...",
    playbookTags: "Contoh: Hidden Gems, Sunset, Candid",
    assetOwnedName: "Contoh: iPhone 15 Pro / Gimbal Brica B-Steady",
    assetStoreName: "Contoh: Sewa Kamera Jogja / Rental iPhone",
    assetStoreItemName: "Contoh: iPhone 15 Pro Max 256GB / DJI Osmo Mobile",
    assetNotes: "Contoh: Sudah termasuk baterai cadangan & kabel transfer",
    proposalTitle: "Contoh: Proposal Penawaran Jasa WCC / Kolaborasi WO",
    proposalRecipient: "Contoh: Kak Rina & Kak Dimas / Tim WO Harmoni",
    proposalRecipientRole: "Contoh: Pengantin (Akad & Resepsi) / Wedding Organizer Jogja",
  },
  serviceCategories: [
    "WCC (Wedding Content Creator)",
    "Konten Wisuda",
    "Konten Liburan / Wisatawan",
    "Event & Komunitas",
  ],
  traditionTypes: [
    "Umum",
    "Adat Jawa",
    "Tata Cara Islam",
    "Tata Cara Katolik",
    "Kombinasi (Adat & Agama)",
  ],
  transferMethods: [
    "Google Drive",
    "AirDrop",
    "WhatsApp (Dokumen)",
    "Bluetooth",
  ],
  traditionChecklists: {
    Umum: [
      "Rundown acara & jam penting sudah diterima",
      "Referensi lagu & gaya video dari klien sudah dikumpulkan",
      "Daftar anggota keluarga / tokoh VIP yang wajib banyak direkam",
      "Koordinasi sudut pandang dengan fotografer/videografer utama",
      "Momen keakraban & BTS ringan terekam",
      "Fast Transfer selesai dikirim ke klien",
    ],
    "Tata Cara Islam": [
      "Persiapan pengantin & keluarga inti sebelum akad",
      "Prosesi kedatangan pengantin & penyambutan keluarga",
      "Pembacaan ayat suci Al-Qur'an & khutbah nikah",
      "Detik-detik Ijab Kabul (audio jernih via clip-on mic)",
      "Penyerahan mahar & pemasangan cincin",
      "Sungkeman ke kedua orang tua & keakraban saudara",
      "Fast Transfer selesai dikirim ke klien",
    ],
    "Tata Cara Katolik": [
      "Prosesi masuk gereja & penyerahan pengantin di altar",
      "Liturgia sabda & homili singkat",
      "Pengucapan Janji Nikah & Pemberkatan oleh Romo",
      "Pemberkatan & penyematan cincin",
      "Penandatanganan berkas perkawinan & berkat penutup",
      "Foto/video keakraban keluarga di pelataran gereja",
      "Fast Transfer selesai dikirim ke klien",
    ],
    "Adat Jawa": [
      "Prosesi Siraman & Sungkeman (jika paket penuh)",
      "Upacara Panggih (Balangan Gantal, Wijikan/Ranupada)",
      "Sinduran & Bobot Timbang oleh orang tua",
      "Kacar-Kucur & Dulangan (momen ekspresif & hangat)",
      "Sungkeman pengantin kepada kedua pasang orang tua",
      "Momen keakraban & BTS lucu bersama saudara/bridesmaid",
      "Fast Transfer selesai dikirim ke klien",
    ],
    "Kombinasi (Adat & Agama)": [
      "Rundown gabungan prosesi sakral agama & upacara adat",
      "Momen inti Ijab Kabul / Pemberkatan Altar",
      "Momen inti Adat Jawa (Panggih, Wijikan, Kacar-Kucur, Sungkeman)",
      "Koordinasi backup footage dengan fotografer/videografer utama",
      "Referensi lagu & daftar VIP keluarga terpenuhi",
      "Fast Transfer selesai dikirim ke klien",
    ],
  },
  pricingDefaults: {
    defaultDurationHours: 6,
    defaultCrewCount: 3,
    defaultDeviceRent: 175000,
    defaultTransportCost: 50000,
    defaultCrewFeePerPerson: 150000,
    defaultEditingCost: 150000,
    defaultGiftCost: 35000,
    defaultMarginPct: 30,
    maxRevisions: 2,
    deviceRentHint: "Acuan sewa HP: ±Rp175.000 per 6 jam",
  },
  partnerCategories: [
    "Wedding Organizer (WO)",
    "Vendor Wedding / Fotografer",
    "Hotel & Homestay",
    "Agen Tur & Pemandu Wisata",
    "Komunitas / Event",
  ],
  creatorRoles: [
    "Lead Content Creator",
    "Second Shooter / BTS",
    "Mobile Editor (Fast Cut)",
    "Director / Pengarah Gaya",
  ],
  playbookCategories: [
    "SOP Tata Cara & Adat",
    "Teknik Lapangan & Candid",
    "Spot Tersembunyi & Liburan",
    "Strategi Trust & Algoritma",
  ],
  assetCategories: [
    "Kamera / Smartphone",
    "Gimbal / Stabilizer",
    "Audio / Clip-on Mic",
    "Lighting",
    "Memori & Powerbank",
    "Aksesori / Properti",
  ],
  defaultPlaybookItems: [
    {
      id: "pb-islam",
      category: "SOP Tata Cara & Adat",
      title: "Momen Wajib Tata Cara Islam (Akad Nikah)",
      content:
        "Pelajari rundown sebelum akad: persiapan pengantin & orang tua, prosesi masuk, khutbah nikah, momen sakral Ijab Kabul (pastikan mic/clip-on dekat agar audio sah/qabul jernih), penyerahan mahar, tukar cincin, dan sungkeman. Jika sudut pandang terhalang saat ijab, segera koordinasi minta backup video ke videografer utama.",
      tags: "WCC, Islam, Akad, Audio",
    },
    {
      id: "pb-katolik",
      category: "SOP Tata Cara & Adat",
      title: "Momen Wajib Tata Cara Katolik (Pemberkatan Gereja)",
      content:
        "Jaga ketenangan dan aturan tata tertib gereja: perarakan masuk altar, pengucapan Janji Nikah di depan Romo, pemberkatan & tukar cincin, penandatanganan akta nikah, serta momen hangat saat keluar gereja bersama saudara dan sahabat.",
      tags: "WCC, Katolik, Gereja, Sakral",
    },
    {
      id: "pb-jawa",
      category: "SOP Tata Cara & Adat",
      title: "Urutan Momen Krusial Adat Jawa (Panggih & Sungkeman)",
      content:
        "Pahami alur Panggih agar tidak ketinggalan detik penting: Balangan Gantal (lempar sirih), Wijikan (basuh kaki), Sinduran (kain merah putih oleh orang tua), Bobot Timbang, Kacar-Kucur, Dulangan, dan Sungkeman. Rekam ekspresi haru orang tua dan tawa saudara di sela prosesi.",
      tags: "WCC, Adat Jawa, Panggih",
    },
    {
      id: "pb-candid",
      category: "Teknik Lapangan & Candid",
      title: "Mengatasi Klien Canggung & Cuaca / Lokasi Ramai",
      content:
        "Jika klien kaku atau canggung di depan kamera, jangan paksa pose formal—alihkan ke obrolan ringan atau aktivitas berjalan sambil mengambil momen candid dan BTS komedi. Saat lokasi wisata ramai atau cuaca berubah, segera cari sudut yang paling cakep dan paling seru agar suasana pengambilan tetap happy.",
      tags: "Wisatawan, Candid, Cuaca, Happy Vibe",
    },
    {
      id: "pb-fast-transfer",
      category: "Teknik Lapangan & Candid",
      title: "Standar Perangkat, Tipografi & Fast Transfer",
      content:
        "Pastikan HP (bisa sewa ±175k/6 jam), gimbal Brica, dan clip-on mic siap sebelum sesi. Gunakan standar tipografi dan tone warna hangat khas Bingkai Rasa (#eae6d9, #6d2e35, #a8482c, #b8944a). Kirim materi segera setelah sesi via AirDrop, Google Drive, WA Dokumen, atau Bluetooth, dan batasi revisi maksimal 2x sesuai referensi awal.",
      tags: "Fast Transfer, Revisi 2x, Gear",
    },
    {
      id: "pb-wisata-jogja",
      category: "Spot Tersembunyi & Liburan",
      title: "Nilai Jual Jasa Konten Wisatawan (Membeli Waktu + Hidden Gems)",
      content:
        "Wisatawan membayar kita untuk 'membeli waktu'—fokus menikmati liburan tanpa ribet pasang tripod, minta tolong orang lain, atau malas edit. Tawarkan konsep video TikTok/Reels yang berpotensi viral di spot tersembunyi Jogja, dan pastikan rombongan inti mendapat jumlah dokumentasi yang melimpah.",
      tags: "Liburan, Wisatawan, Hidden Gems",
    },
    {
      id: "pb-algo-trust",
      category: "Strategi Trust & Algoritma",
      title: "Evaluasi Hook 3–5 Detik, Lonjakan 3 Jam & Merawat Trust",
      content:
        "Evaluasi apakah video berpotensi viral dalam 3 jam pertama pasca-upload, lalu pantau 1 minggu ke depan. Optimalkan 3–5 detik pertama agar terhitung view (terutama Instagram) dan selalu selipkan testimoni klien di tengah alur konten untuk merawat trust agar calon klien tidak sekadar membandingkan harga.",
      tags: "Algoritma, Testimoni, Cold vs Warm Market",
    },
  ],
  proposalTemplates: [
    {
      key: "client-offer",
      label: "Penawaran Paket Klien (WCC / Wisuda / Liburan)",
      badge: "Penawaran Klien",
      defaultTitle: "Proposal Penawaran Dokumentasi Konten Vertikal",
      recipientLabel: "Kepada Calon Klien",
      recipientRolePlaceholder: "Acara Pernikahan / Wisuda / Liburan Keluarga — Tanggal & Lokasi",
      openingLetter:
        "Halo Kak! Terima kasih sudah menghubungi Bingkai Rasa. Kami hadir sebagai pendamping konten video langsung (On-the-Spot Mobile Content Creator) agar Kakak, pasangan, dan keluarga bisa menikmati setiap detik momen tanpa repot memegang HP atau mengedit sendiri—sementara cerita hangat, candid, dan BTS tetap terekam estetik dan siap tayang cepat.",
      highlights: [
        "Menguasai urutan prosesi sakral (Tata Cara Islam, Katolik, dan Adat Jawa) agar momen penting tidak terlewat.",
        "Pengiriman file super cepat (Fast Transfer) di hari yang sama via AirDrop, Google Drive, atau WA Dokumen.",
        "Fokus pada emosi tulus, keakraban keluarga, sudut candid natural, hingga sentuhan BTS hangat.",
        "Standar tipografi & tone warna sinematik khas Bingkai Rasa yang rapi untuk Reels & TikTok.",
      ],
      packages: [
        {
          id: "tpl-wcc-6",
          name: "Paket Intimate / Akad 6 Jam",
          priceLabel: "Mulai Rp1.150.000",
          description:
            "2 Video Reels/TikTok teredit (30–60 detik) + seluruh footage mentah via Fast Transfer + 1–2 kreator lapangan + gratis bingkisan apresiasi.",
        },
        {
          id: "tpl-wcc-full",
          name: "Paket Full Day (Akad & Resepsi)",
          priceLabel: "Mulai Rp1.750.000",
          description:
            "4 Video Reels/TikTok teredit + seluruh footage mentah + koordinasi rundown & VIP bersama fotografer utama + 2–3 kreator.",
        },
      ],
      deliverables:
        "• Video pendek vertikal rasio 9:16 (siap unggah Instagram Reels & TikTok)\n• Seluruh file mentah (raw clips) dikirim langsung via AirDrop / Google Drive di akhir acara\n• Pengarahan gaya santai & candid sehingga klien tidak canggung di depan kamera",
      terms:
        "• Briefing wajib pra-acara: rundown, referensi gaya video, referensi lagu, & daftar keluarga VIP\n• Kuota revisi maksimal 2x sesuai arahan referensi awal\n• Pembayaran DP 50% untuk mengunci jadwal tanggal acara, pelunasan H-1 / setelah pengiriman awal",
      closingCta:
        "Mari kita kunci tanggal spesial Kakak dan diskusikan referensi video impiannya via WhatsApp admin Bingkai Rasa.",
    },
    {
      key: "b2b-partnership",
      label: "Proposal Kerja Sama B2B (WO, Vendor, Hotel & Tur)",
      badge: "Kolaborasi B2B",
      defaultTitle: "Proposal Kolaborasi & Kemitraan On-the-Spot Content Creator",
      recipientLabel: "Kepada Mitra Potensial",
      recipientRolePlaceholder: "Wedding Organizer / Vendor / Hotel / Agen Wisata",
      openingLetter:
        "Salam hangat dari Bingkai Rasa! Kami memahami betapa padatnya jadwal tim di lapangan saat menangani acara klien maupun tamu wisata. Melalui proposal singkat ini, kami ingin mengajak bekerja sama secara ringan dan saling menguntungkan sebagai mitra pelengkap konten video vertikal (Reels & TikTok) yang cepat tayang tanpa mengganggu alur fotografer/videografer utama.",
      highlights: [
        "Siap berkolaborasi ramah di lapangan: saling bantu tukar footage dengan fotografer/videografer utama tanpa menghalangi sudut pandang.",
        "Nilai tambah langsung bagi klien mitra Anda: video teaser sudah bisa diunggah pada hari yang sama (Fast Transfer).",
        "Skema kemitraan fleksibel: paket khusus klien mitra, fee referral transparan, atau dokumentasi konten promosi mitra.",
        "Tim kreator terkurasi lengkap dengan gimbal/stabilizer & audio clip-on yang taat rundown acara.",
      ],
      packages: [
        {
          id: "tpl-b2b-referral",
          name: "Skema Kemitraan Referral & Bundling WO/Vendor",
          priceLabel: "Komisi / Harga Mitra Khusus",
          description:
            "Harga spesial untuk dimasukkan ke dalam paket layanan mitra atau komisi referral langsung per proyek deal.",
        },
        {
          id: "tpl-b2b-wisata",
          name: "Paket Pendampingan Wisatawan / Tamu Hotel & Tur",
          priceLabel: "Mulai Rp550.000 / Sesi",
          description:
            "Pendampingan konten 3–4 jam di spot pilihan & hidden gems agar tamu fokus berlibur dan langsung menerima video siap unggah.",
        },
      ],
      deliverables:
        "• Konten Reels/TikTok harian atau per acara untuk kebutuhan tamu maupun branding akun mitra\n• Pengiriman file cepat (AirDrop / Google Drive / WA Dokumen) langsung setelah sesi selesai\n• Penyebutan/tagging akun mitra pada konten kolaborasi (sesuai kesepakatan)",
      terms:
        "• Koordinasi rundown & titik penting minimal H-2 sebelum acara/trip berlangsung\n• Batas revisi editing maksimal 2x per video teredit sesuai brief awal\n• Terbuka untuk sesi perkenalan/uji coba proyek perdana bersama tim mitra",
      closingCta:
        "Senang sekali bila dapat berbincang santai 10–15 menit atau langsung menjadwalkan kolaborasi perdana bersama tim Anda.",
    },
  ],
};
