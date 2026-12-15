# PRD Social Media Portal

**Cakupan** · Lima brand yang dikonfirmasi pada 15 Desember 2026. Dokumen ini memakai aplikasi dan migrasi di repositori sebagai baseline. Kriteria penerimaan adalah skenario verifikasi produk.

**Dokumen teknis** · [Desain database](DATABASE_DESIGN.md)

## 1. Masalah dan tujuan

Pengelola brand perlu membaca hasil Instagram dan TikTok, mengubah hasilnya menjadi ide, dan menetapkan jadwal produksi tanpa berpindah-pindah antara laporan, dokumen ide, dan kalender. Jogja Lodge juga membutuhkan naskah balasan CS, sementara Rona Bingkai perlu mengelola pekerjaan layanan dan penawaran klien di portal yang sama.

Portal menyediakan satu aplikasi white-label untuk lima brand. Operator masuk ke portal netral, lalu melihat identitas, laporan, konten, dan modul operasional milik brand yang terhubung dengan akunnya. Model akun saat ini memasangkan satu pengguna Supabase Auth dengan satu brand. Pembuatan akun dan aktivasi brand dikerjakan oleh pengelola teknis.

## 2. Pengguna dan cakupan

| Pengguna | Kebutuhan utama |
| --- | --- |
| Pengelola brand atau konten | Membaca performa, menentukan ide dan tanggal tayang, menyimpan naskah Threads, serta memantau kesiapan produksi. |
| Operator CS Jogja Lodge | Mencari, menyalin, menyesuaikan, dan mengelola template balasan. |
| Operator Rona Bingkai | Menyiapkan agenda kerja, brief, harga, proposal, mitra, panduan, dan perlengkapan untuk layanan. |
| Pengelola teknis | Menyiapkan akun dan profil, memperbarui bundel brand, serta memverifikasi kebijakan akses dan migrasi. |

Persona ini menggambarkan tanggung jawab kerja. Pada baseline, akses data mengikuti akun brand yang terhubung.

| Brand | Fitur inti | Modul tambahan |
| --- | --- | --- |
| Jogja Lodge Kost (`jogja-lodge`) | Laporan, Jadwal Konten, Ide Konten, Copywriting Threads | Script Balasan CS |
| Bella Rhema Agnesia (`bella-rhema-agnesia`) | Laporan, Jadwal Konten, Ide Konten, Copywriting Threads | — |
| Rona Bingkai (`rona-bingkai`) | Laporan, Jadwal Konten, Ide Konten, Copywriting Threads | Jadwal Kerja, Brief Klien, Kalkulator Harga, Mitra & Kreator, Playbook Lapangan, Inventaris, Proposal, Diagram |
| Mbakb (`mbakb`) | Laporan, Jadwal Konten, Ide Konten, Copywriting Threads | Konten Healthy |
| Bella & Galih (`bella-galih`) | Laporan, Jadwal Konten, Ide Konten, Copywriting Threads | Konten Spiritual |

Di aplikasi saat ini, menu mengambil gabungan fitur bundel dan profil Supabase. Jadwal Konten juga memunculkan Ide Konten, dan Threads tersedia untuk semua brand. Tampilan laporan tetap tersedia saat suatu periode belum punya data. [Konfigurasi brand](../knowledge) · [Komposisi menu](../src/App.tsx)

Penarikan data langsung dari API jejaring sosial, publikasi otomatis, akun tim dengan peran berbeda, onboarding brand mandiri, portal klien, pembayaran, dan pengiriman proposal otomatis berada di luar cakupan versi ini.

## 3. Kebutuhan produk dan kriteria penerimaan

| ID | Kebutuhan | Kriteria penerimaan |
| --- | --- | --- |
| FR-01 | Login dan identitas brand | Halaman awal menampilkan Social Media Portal dengan input kosong. Setelah autentikasi, nama, logo, tema, dan menu mengikuti profil brand. Logout mengakhiri sesi portal dan mengembalikan tampilan netral. |
| FR-02 | Laporan Instagram dan TikTok | Operator memilih platform dan periode, lalu melihat metrik, konten unggulan, audiens, serta corong konversi sesuai data yang tersedia. Periode yang belum tersedia menampilkan keadaan kosong. |
| FR-03 | Kelola ide konten | Operator dapat menambah ide manual, menyunting ide bawaan atau manual, menghapus ide, dan memfilter menurut platform atau bulan. Judul, platform, format, pilar, hook, alur, dan CTA dapat dibaca dari detail. Ide bawaan yang disembunyikan tetap tersembunyi setelah memuat ulang. |
| FR-04 | Rencanakan publikasi | Operator dapat memasang, memindah, menukar, dan melepas ide pada kalender bulanan. Setiap brand memiliki maksimal satu ide per tanggal pada versi ini. Tanggal tanpa isi yang sengaja dikosongkan tetap kosong setelah memuat ulang, termasuk jika bundel memiliki jadwal bawaan untuk tanggal tersebut. Penanda akhir pekan dan tanggal terjadwal berwarna merah `#dc2626`. |
| FR-05 | Siapkan copywriting Threads | Operator dapat membuat satu post atau utas, mengurutkan isi, menyalin naskah, serta mengubah status `Draft`, `Siap Post`, dan `Sudah Dipost`. Setiap post wajib berisi teks dan dibatasi 500 karakter. Status publikasi dicatat oleh operator. |
| FR-06 | Gunakan script balasan CS | Operator Jogja Lodge dapat menyalin template dari kategori, mengubah atau menyembunyikan template bawaan, serta menambah script kustom. Perubahan berlaku untuk brand tersebut. |
| FR-07 | Kelola stok Konten Spiritual dan Healthy | Operator Bella & Galih dan Mbakb dapat menyimpan judul, storyboard, tiga prompt animasi per baris, skrip voice-over, referensi sesuai modul, serta caption. Status cerita membedakan `Konsep` dan `Pengalaman Terkonfirmasi`. Status produksi membedakan `Draft`, `Siap Rekam`, dan `Sudah Dipost`. |
| FR-08 | Kelola jadwal kerja | Operator Rona Bingkai dapat menambah, mengubah, dan menghapus beberapa aktivitas serta PIC pada tanggal yang sama. Penanda akhir pekan dan tanggal terjadwal mengikuti warna kalender konten. |
| FR-09 | Siapkan brief klien | Brief mencatat layanan, lokasi, rundown, referensi, VIP, adat, dan checklist momen. Operator dapat menandai progres Fast Transfer dan mencatat revisi sampai kuota brief. Kuota standar adalah dua revisi. |
| FR-10 | Simulasikan harga dan susun proposal | Operator menghitung biaya dasar dan harga rekomendasi, menyimpan paket, lalu dapat memasukkan paket sebagai salinan ke proposal. Operator melihat pratinjau saat menyunting serta dapat menyalin teks atau mencetak proposal ke PDF. |
| FR-11 | Kelola mitra, kreator, dan playbook | Operator dapat melacak status pendekatan mitra, standar kualitas kreator, dan catatan panduan lapangan. |
| FR-12 | Kelola inventaris dan sewa | Operator dapat mencatat aset milik sendiri dan aset sewa, memilih toko dan barang, serta melihat tarif, periode, biaya, dan status pengembalian. Riwayat biaya sewa tetap terbaca setelah entri katalog dihapus. |
| FR-13 | Kelola diagram operasional | Operator Rona Bingkai dapat menyimpan dan membuka kembali satu kanvas brand beserta tampilan dan pengaturannya, serta mengekspor diagram ke PNG. |

## 4. Alur utama

1. **Laporan ke kalender.** Pilih platform dan periode, baca performa, buat atau pilih ide, kemudian pasang pada tanggal yang tersedia. Perubahan yang dikonfirmasi Supabase terlihat kembali saat membuka portal dari perangkat lain.
2. **Naskah ke produksi.** Buat draf pada modul yang sesuai, lengkapi isi dan referensi, ubah status saat naskah siap, lalu catat publikasi setelah dilakukan di platform tujuan.
3. **Operasional Rona Bingkai.** Siapkan brief dan agenda kerja, hitung biaya layanan, susun proposal, dan catat perlengkapan sewa. Operator dapat membuka setiap modul secara mandiri sesuai pekerjaan yang sedang dilakukan.

## 5. Kualitas dan verifikasi rilis

| Area | Kriteria |
| --- | --- |
| Isolasi brand | Akun hanya dapat membaca atau mengubah baris miliknya. Uji sesi anonim dan dua akun berbeda melalui Data API. Data privat tersedia setelah otorisasi server. |
| Konsistensi | Tambah ide sekaligus memasang jadwal, tukar agenda, dan hapus ide yang terjadwal diuji dengan kegagalan penyimpanan di tengah operasi. UI menampilkan dengan jelas apakah perubahan tersimpan di server atau baru tersimpan di perangkat. |
| Responsivitas | Login, laporan, kalender, editor konten, dan modul operasional utama tetap dapat digunakan di desktop dan perangkat seluler. |
| Ketersediaan data | Keadaan memuat, periode kosong, sesi berakhir, dan kegagalan sinkronisasi memiliki umpan balik yang dapat ditindaklanjuti. Tanggal kalender dipertahankan sebagai tanggal lokal dengan konteks WIB. |

## 6. Pengukuran dan prioritas penguatan

| Indikator usulan | Cara mengukur |
| --- | --- |
| Adopsi kalender | Jumlah brand yang menyimpan minimal satu jadwal pada bulan berjalan. |
| Penggunaan rencana konten | Jumlah tanggal yang memiliki ide per brand dan bulan, dihitung dari jadwal efektif setelah jadwal bawaan dan perubahan diterapkan. |
| Kesiapan produksi | Jumlah dan proporsi naskah per status pada Threads, Spiritual, dan Healthy. |

Target angka dapat ditetapkan setelah tersedia data satu siklus bulanan. Prioritas pertama yang diusulkan adalah menutup celah konsistensi penyimpanan dan memverifikasi batas akses produksi. Setelah itu, optimalkan kueri kalender dan daftar berdasarkan pola penggunaan aktual. Rincian pemeriksaan dan perubahan ada di [desain database](DATABASE_DESIGN.md#5-rancangan-penguatan).
