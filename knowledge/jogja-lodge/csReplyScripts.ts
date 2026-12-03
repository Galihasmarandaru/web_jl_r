import type { CsReplyScriptsConfig } from "../../src/types/knowledge";

export const JOGJA_LODGE_CS_REPLY_CONFIG: CsReplyScriptsConfig = {
  subtitle: "Template Balasan WhatsApp & DM",
  categories: [
    "Info Dasar",
    "Ketersediaan",
    "Janjian Survey",
    "Booking & DP",
  ],
  defaultScripts: [
    // =========================================================================
    // 1. INFO DASAR
    // =========================================================================
    {
      templateKey: "info-rate-include",
      category: "Info Dasar",
      title: "Rate 3,5 Jt & Include",
      sortOrder: 10,
      body: `Halo Kak [Nama], terima kasih sudah menghubungi Jogja Lodge Kost 🙏

Untuk tarif kamar di Jogja Lodge Kost mulai dari *Rp 3.500.000 / bulan* (kost eksklusif campur, cocok untuk mahasiswa maupun pekerja muda).

*Sudah termasuk (Include):*
• Kamar full furnished siap huni
• WiFi kencang & stabil
• [Detail Include: mis. Air, kebersihan area umum, parkir motor/mobil]
• [Info Listrik: mis. Token masing-masing / sudah termasuk]

*Tipe kamar yang tersedia:*
• *Deluxe*: Full furnished (kasur, AC, water heater, meja kerja)
• *VIP*: Semua fasilitas Deluxe + dapur pribadi di dalam kamar

Boleh dibantu info untuk rencana masuk tanggal berapa ya Kak? Biar Mimin cekkan ketersediaan unitnya 😊`,
    },
    {
      templateKey: "info-fasilitas-wfh",
      category: "Info Dasar",
      title: "Fasilitas Kamar & WFH",
      sortOrder: 20,
      body: `Halo Kak [Nama], ini detail fasilitas kamar di Jogja Lodge Kost yang sudah nyaman banget untuk kuliah maupun WFH 💻✨

*Fasilitas di Dalam Kamar:*
• Kasur nyaman & lemari pakaian
• AC & kamar mandi dalam + water heater
• Meja kerja + kursi & colokan strategis (WFH-ready)
• WiFi kencang & stabil untuk meeting online
• Dapur pribadi di dalam kamar *(khusus tipe VIP)*

*Fasilitas Umum & Sekitar:*
• [Fasilitas umum: mis. Area parkir aman, CCTV 24 jam, dapur bersama / kulkas]
• Dekat fasilitas sekitar: gym & kolam renang (±5–10 menit naik motor)
• Akses super dekat ke pusat kota & Pakuwon Mall (±5 menit)

Kalau Kakak mau lihat foto atau video tur kamarnya, Mimin bisa kirimkan sekarang ya 😊`,
    },
    {
      templateKey: "info-lokasi-maps",
      category: "Info Dasar",
      title: "Lokasi & Share Maps",
      sortOrder: 30,
      body: `Halo Kak [Nama], ini informasi lokasi Jogja Lodge Kost 📍

*Alamat:*
[Alamat Lengkap Jogja Lodge Kost, Sleman, Yogyakarta]

*Google Maps:*
[Link Google Maps]

*Akses Sekitar:*
• ±5 menit ke Pakuwon Mall Jogja
• ±5–10 menit ke gym & kolam renang terdekat
• Akses mudah ke kampus, kafe kerja, dan jalan utama

Kalau Kakak berencana mampir lihat langsung lokasinya, kabari Mimin dulu ya biar bisa dibantu jadwalkan survey 😊`,
    },

    // =========================================================================
    // 2. KETERSEDIAAN
    // =========================================================================
    {
      templateKey: "ketersediaan-unit-ready",
      category: "Ketersediaan",
      title: "Info Unit Ready",
      sortOrder: 40,
      body: `Kabar baik Kak [Nama] 🙌 Saat ini masih ada unit yang *ready* di Jogja Lodge Kost:

• *Tipe Kamar:* [Deluxe / VIP]
• *Tarif:* Rp [Nominal] / bulan
• *Mulai bisa ditempati:* [Tanggal Ready / Segera]

Karena unit terbatas dan peminat cukup cepat, Kakak mau lanjut *survey lokasi* dulu atau mau *video call virtual tour* bareng Mimin? 😊`,
    },
    {
      templateKey: "ketersediaan-waiting-list",
      category: "Ketersediaan",
      title: "Daftar Waiting List",
      sortOrder: 50,
      body: `Halo Kak [Nama], mohon maaf untuk saat ini seluruh unit di Jogja Lodge Kost sedang *full booked* 🙏

Namun Kakak bisa masuk *Daftar Waiting List Prioritas* tanpa biaya agar langsung Mimin kabari paling pertama begitu ada penghuni yang selesai kontrak (estimasi kosong terdekat: *[Bulan / Tanggal]*).

Kalau berkenan masuk waiting list, boleh dibantu isi singkat ya Kak:
• Nama:
• Tipe kamar diminati (Deluxe / VIP):
• Rencana mulai masuk:
• Nomor WA aktif:

Nanti langsung Mimin catat dan hubungi duluan ya Kak 😊`,
    },

    // =========================================================================
    // 3. JANJIAN SURVEY
    // =========================================================================
    {
      templateKey: "survey-tanya-jadwal",
      category: "Janjian Survey",
      title: "Tanya Hari & Jam Datang",
      sortOrder: 60,
      body: `Siap Kak [Nama], dengan senang hati untuk survey langsung ke Jogja Lodge Kost 😊

Untuk survey kami melayani setiap hari di jam *[09.00 – 17.00 WIB]*.
Boleh info Kakak rencana bisa datang di:
• *Hari / Tanggal:*
• *Perkiraan Jam:*

Nanti Mimin bantu siapkan jadwal & sambut langsung di lokasi ya Kak 🙏`,
    },
    {
      templateKey: "survey-virtual-tour-wa",
      category: "Janjian Survey",
      title: "Opsi Virtual Tour WA",
      sortOrder: 70,
      body: `Kalau Kak [Nama] masih di luar kota atau belum sempat datang langsung, tenang aja Kak — kita ada opsi *Virtual Tour via Video Call WhatsApp* langsung dari kamar aslinya 🎥✨

Jadi Kakak bisa cek kondisi kamar, kamar mandi, koridor, sampai area depan kost secara live dan transparan (dijamin sesuai aslinya).

Kakak luangnya di hari dan jam berapa ya untuk Video Call WA? Nanti Mimin hubungkan dari nomor WA resmi Jogja Lodge (0821-3667-7730) 😊`,
    },
    {
      templateKey: "survey-reminder-h2",
      category: "Janjian Survey",
      title: "Reminder H-2 Jam",
      sortOrder: 80,
      body: `Halo Kak [Nama], mengingatkan kembali untuk jadwal survey ke Jogja Lodge Kost hari ini pukul *[Jam Survey] WIB* ya 🙏

Ini pin lokasinya agar memudahkan perjalanan:
📍 [Link Google Maps]

Kalau sudah dekat atau ada perubahan jam kedatangan, boleh langsung kabari Mimin lewat chat ini ya Kak. Hati-hati di jalan! 😊`,
    },

    // =========================================================================
    // 4. BOOKING & DP
    // =========================================================================
    {
      templateKey: "booking-nominal-dp",
      category: "Booking & DP",
      title: "Nominal DP Kunci Unit",
      sortOrder: 90,
      body: `Siap Kak [Nama]! Untuk mengunci unit *[Tipe Kamar / Nomor Kamar]* agar tidak diambil calon penghuni lain, Kakak bisa melakukan pembayaran *DP Booking* sebesar:

• *Nominal DP:* Rp [Nominal DP]
• *Rekening Resmi:* [Bank] [Nomor Rekening] a.n. [Nama Pemilik Rekening]
• *Sisa Pelunasan:* Dilunasi maksimal saat serah terima kunci / check-in

Setelah transfer, mohon kirimkan bukti transfernya ke sini ya Kak agar unit langsung Mimin tandai *Booked* atas nama Kakak 🙏`,
    },
    {
      templateKey: "booking-ktp-tatib",
      category: "Booking & DP",
      title: "KTP & Tata Tertib",
      sortOrder: 100,
      body: `Terima kasih Kak [Nama], booking unitnya sudah kami catat 🙏

Untuk melengkapi administrasi penghuni Jogja Lodge Kost sebelum check-in, mohon bantuannya mengirimkan:
1. Foto *KTP asli* yang jelas (untuk data registrasi penghuni)
2. Nomor kontak darurat (keluarga/orang tua)

*Ringkasan Tata Tertib Jogja Lodge Kost:*
• Menjaga ketenangan dan kenyamanan bersama antar penghuni
• [Aturan tamu: mis. Tamu lawan jenis tidak diperkenankan menginap / jam kunjung maksimal pukul ...]
• [Aturan kebersihan / parkir / larangan merokok di dalam kamar]
• [Ketentuan deposit / tanggal jatuh tempo sewa bulanan]

Jika ada yang ingin ditanyakan terkait aturan kost, silakan kabari Mimin ya Kak 😊`,
    },
    {
      templateKey: "booking-serah-kunci",
      category: "Booking & DP",
      title: "Jadwal Serah Kunci",
      sortOrder: 110,
      body: `Halo Kak [Nama], kamar *[Tipe / Nomor Kamar]* sudah siap kami bersihkan dan siapkan untuk kedatangan Kakak 🔑✨

Untuk proses *check-in & serah terima kunci*, boleh konfirmasi perkiraan kedatangan Kakak pada:
• *Hari / Tanggal:* [Tanggal Check-in]
• *Perkiraan Jam Tiba:* [Jam Tiba] WIB

Saat serah kunci nanti sekalian kita cek bersama kondisi fasilitas kamar dan pelunasan sisa sewa ya Kak. Sampai bertemu di Jogja Lodge Kost! 😊`,
    },
  ],
};
