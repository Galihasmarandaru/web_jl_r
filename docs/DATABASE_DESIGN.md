# Desain Database Social Media Portal

**Cakupan** · Lima brand dan 18 tabel `public` yang ditemukan pada migrasi hingga 15 Desember 2026. Desain ini memakai Supabase Auth, PostgreSQL, dan Row-Level Security (RLS). Inventaris diturunkan dari migrasi dan pemanggilan aplikasi. Status penerapan migrasi dan izin pada proyek Supabase aktif belum diverifikasi.

**Dokumen produk** · [PRD](PRD.md)

## 1. Sumber data dan kepemilikan

| Sumber | Data dan tanggung jawab |
| --- | --- |
| Supabase Auth (`auth.users`) | Identitas dan sesi. `app_metadata.tenant_slug` membantu aplikasi memilih bundel setelah masuk. Kepemilikan baris mengikuti `brand_profiles.user_id` dan `auth.uid()`. |
| PostgreSQL (`public`) | Profil, fitur tambahan, jadwal yang diubah pengguna, ide manual, perubahan terhadap ide bawaan, naskah, dan entri operasional. |
| `knowledge/<slug>/` | Sumber bundel brand. Menyimpan identitas visual, tema, laporan terstruktur dari data referensi, ide dan jadwal bawaan, serta template. Build menyiapkan salinan yang dipakai aplikasi di `web/knowledge/`. |
| `localStorage` | Salinan per brand untuk tampilan dan perubahan lokal. Perubahan menjadi data lintas perangkat setelah Supabase mengonfirmasi penyimpanan. Perilaku pemulihan berbeda antar modul. |

Identitas visual dan laporan yang dibaca UI berasal dari bundel. Menu mengambil gabungan `enabled_features` PostgreSQL dan fitur bundel, dengan aturan tambahan di aplikasi. Karena itu, pencabutan sebuah fitur dari daftar PostgreSQL saja dapat tetap menyisakan menu dari bundel. [Pemuatan bundel](../src/lib/knowledgeLoader.ts) · [Penggabungan fitur](../src/App.tsx) · [Sinkronisasi bundel](../scripts/sync_data.py)

## 2. Relasi fisik

```mermaid
erDiagram
    AUTH_USERS ||--o| BRAND_PROFILES : owns
    BRAND_PROFILES ||--o{ CONTENT_SCHEDULES : owns
    BRAND_PROFILES ||--o{ CONTENT_IDEAS : owns
    BRAND_PROFILES ||--o{ THREADS_COPYWRITINGS : owns
    BRAND_PROFILES ||--o{ SPIRITUAL_CONTENTS : owns
    BRAND_PROFILES ||--o{ HEALTHY_CONTENTS : owns
    BRAND_PROFILES ||--o{ CS_REPLY_SCRIPTS : owns
    BRAND_PROFILES ||--o{ WORK_SCHEDULES : owns
    BRAND_PROFILES ||--o{ CLIENT_BRIEFS : owns
    BRAND_PROFILES ||--o{ PRICING_PACKAGES : owns
    BRAND_PROFILES ||--o{ B2B_PARTNERS : owns
    BRAND_PROFILES ||--o{ TALENT_CREATORS : owns
    BRAND_PROFILES ||--o{ FIELD_PLAYBOOK_ITEMS : owns
    BRAND_PROFILES ||--o{ RENTAL_STORES : owns
    BRAND_PROFILES ||--o{ RENTAL_STORE_ITEMS : owns
    BRAND_PROFILES ||--o{ TENANT_ASSETS : owns
    BRAND_PROFILES ||--o{ PROPOSALS : owns
    BRAND_PROFILES ||--o| TENANT_DIAGRAMS : owns
    RENTAL_STORES ||--o{ RENTAL_STORE_ITEMS : catalogs
    RENTAL_STORES o|--o{ TENANT_ASSETS : supplies
    RENTAL_STORE_ITEMS o|--o{ TENANT_ASSETS : identifies
```

- `brand_profiles.slug` bertipe `text` dan menjadi PK. `user_id` bertipe `uuid`, wajib, unik, dan mereferensikan `auth.users.id` dengan `ON DELETE CASCADE`. `username` juga unik. `CHECK` slug memuat `jogja-lodge`, `bella-rhema-agnesia`, `rona-bingkai`, `mbakb`, dan `bella-galih`. [Profil dan Auth](../supabase/migrations/20261118_multi_tenant_auth_and_schedules.sql) · [Daftar slug terkini](../supabase/migrations/20261212_rename_bingkai_rasa_to_rona_bingkai.sql)
- Semua tabel anak memiliki `tenant_slug text NOT NULL` yang mereferensikan `brand_profiles.slug` dengan `ON DELETE CASCADE`. Migrasi rename menambah `ON UPDATE CASCADE` pada FK yang sudah ada saat itu. Tabel `spiritual_contents` dan `healthy_contents` dibuat sesudahnya dengan perilaku update bawaan `NO ACTION`. Penghapusan akun Auth dapat ikut menghapus profil dan data operasionalnya. [Migrasi rename](../supabase/migrations/20261212_rename_bingkai_rasa_to_rona_bingkai.sql) · [Spiritual](../supabase/migrations/20261214_create_spiritual_contents.sql) · [Healthy](../supabase/migrations/20261215_create_healthy_contents.sql)
- `rental_store_items.store_id` wajib dan memakai `ON DELETE CASCADE`. `tenant_assets.rental_store_id` serta `rental_store_item_id` opsional dan memakai `ON DELETE SET NULL`. Snapshot nama toko dan biaya disimpan pada baris aset. [Skema inventaris](../supabase/migrations/20261118_create_assets_and_rental_stores.sql)
- Jadwal mengacu secara logis ke ide melalui `(tenant_slug, idea_id)` karena nomor ide bisa berasal dari bundel atau database. Proposal menyimpan salinan paket dalam `packages_json`. Kedua relasi ini diselesaikan oleh aplikasi. [Kalender dan ide](../src/lib/supabase.ts) · [Editor proposal](../src/components/ProposalGeneratorView.tsx)

## 3. Kamus data

Kecuali `brand_profiles` dan `tenant_diagrams`, PK tabel berupa `id uuid` dengan `gen_random_uuid()`. Semua tabel memiliki `created_at` dan `updated_at` bertipe `timestamptz`. Migrasi memakai trigger `public.set_updated_at()` untuk memperbarui waktu perubahan. Tanggal acara dan jadwal bertipe `date`. Nilai rupiah disimpan sebagai `bigint` dalam rupiah utuh. Durasi paket dan persentase markup bertipe `numeric`. [Fungsi timestamp](../supabase/migrations/20261118_harden_operational_tables.sql) · [Definisi skema](../supabase/migrations)

### Profil dan konten

| Tabel | Kolom dan aturan penting |
| --- | --- |
| `brand_profiles` | Identitas `name`, `short_name`, `badge`, dan handle. `enabled_features text[]` untuk konfigurasi menu dan `palette jsonb` untuk palet profil. |
| `content_schedules` | `publish_date date` wajib dan `idea_id integer` opsional. Unik `(tenant_slug, publish_date)`. Baris dengan `idea_id = NULL` menandai tanggal yang sengaja dikosongkan. Ketika baris Supabase belum ada, aplikasi bisa memakai jadwal bawaan atau cache. |
| `content_ideas` | `idea_number integer` memakai identity global mulai 1001 dengan keunikan `(tenant_slug, idea_number)`. `base_idea_id integer` opsional dan unik per brand untuk perubahan pada ide bundel. `is_deleted` menyembunyikan ide bawaan. Kolom isi meliputi `title`, `platform` (`instagram` atau `tiktok`), `format`, `pilar`, `publish_time text`, `week_group`, `target_month text`, `hook`, `alur`, `cta`, `dasar_report`, dan `catatan`. |
| `threads_copywritings` | `title`, `category`, `status`, `posts jsonb`, `notes`. PostgreSQL memeriksa status dan array nonkosong. Aplikasi membatasi 500 karakter per post. Status `Draft`, `Siap Post`, atau `Sudah Dipost`. |
| `spiritual_contents` | `title`, `platform`, `estimated_duration`, `audience_state`, `core_value`, `story_status`, `production_status`, `narrator`, `internal_notes`, `storyboard_prompt`, tiga kolom `row1_animation_prompt` sampai `row3_animation_prompt`, `voiceover_script`, serta `bible_reference` dan `facebook_caption`. |
| `healthy_contents` | Struktur produksi yang sama dengan Spiritual, dengan kolom khusus `health_reference` dan `caption`. |
| `cs_reply_scripts` | `template_key text` opsional dan unik bersama `tenant_slug`. Nilai `NULL` menandai script kustom. `category`, `title`, `body`, dan `sort_order` untuk isi dan urutan, serta `is_deleted` untuk menyembunyikan template bawaan. |

Pada Spiritual dan Healthy, judul, platform, storyboard, dan voice-over wajib berisi teks. Status cerita `Konsep` atau `Pengalaman Terkonfirmasi`. Status produksi `Draft`, `Siap Rekam`, atau `Sudah Dipost`. Durasi estimasi berbentuk teks. [Tabel Spiritual](../supabase/migrations/20261214_create_spiritual_contents.sql) · [Prompt animasi Spiritual](../supabase/migrations/20261214_add_animation_prompts_to_spiritual_contents.sql) · [Tabel Healthy](../supabase/migrations/20261215_create_healthy_contents.sql)

### Operasional

| Tabel | Kolom dan aturan penting |
| --- | --- |
| `work_schedules` | `work_date`, `activity`, `pic`. Beberapa aktivitas boleh tersimpan pada tanggal yang sama. |
| `client_briefs` | Klien, tipe layanan, tanggal acara, lokasi, URL dan catatan rundown, referensi lagu dan video, daftar VIP, adat, serta `moment_checklist jsonb`. Fast Transfer memiliki metode dan status `Belum`, `Proses`, atau `Terkirim`. `revision_count` dibatasi `0..max_revisions`, dengan kuota awal 2. |
| `pricing_packages` | Nama dan jenis layanan, durasi, jumlah kru, biaya sewa, transport, kru, editing dan bingkisan, `margin_pct numeric(5,2)`, `floor_price`, `recommended_price`, serta catatan. UI menjumlah biaya untuk harga dasar dan membulatkan harga rekomendasi ke atas ke kelipatan Rp10.000 setelah markup. |
| `b2b_partners` | Nama, kategori, narahubung, nomor kontak, status pengajuan proposal, dan catatan. |
| `talent_creators` | Nama, peran, nomor kontak, alat, `quality_standard_passed boolean`, status, dan catatan. |
| `field_playbook_items` | Kategori, judul, isi, dan tag teks. Item bawaan berasal dari bundel. |
| `rental_stores` | Nama toko, telepon, alamat, dan catatan. Unik `(tenant_slug, store_name)`. |
| `rental_store_items` | `store_id`, nama barang, tarif harian, dan catatan. Unik `(store_id, item_name)`. |
| `tenant_assets` | `ownership_type` (`owned` atau `rented`), nama, kategori, kuantitas, kondisi, dan referensi sewa. Menyimpan snapshot nama toko, tarif, periode, jumlah hari, biaya, dan status pengembalian. Jika kedua tanggal sewa diisi, tanggal selesai minimal sama dengan tanggal mulai. |
| `proposals` | Judul, template, penerima, tanggal, masa berlaku, isi penawaran, `highlights_json` dan `packages_json`, deliverables, ketentuan, CTA, dan status `Draft`, `Terkirim`, `Disetujui`, atau `Arsip`. Masa berlaku opsional dan minimal sama dengan tanggal proposal. |
| `tenant_diagrams` | `tenant_slug` sekaligus PK dan FK, maksimal satu kanvas per brand. `title`, `elements jsonb` berupa array, `viewport jsonb` dan `prefs jsonb` berupa objek. |

`moment_checklist` menyimpan daftar berurutan berisi `{id, label, checked}`. `posts` dan `highlights_json` berisi daftar string. `packages_json` menyimpan baris penawaran yang dibaca bersama proposal. `elements`, `viewport`, dan `prefs` mengikuti format editor diagram. Data ini cocok disimpan bersama induknya karena aplikasi membaca dan menulisnya sebagai satu dokumen. [Tipe data aplikasi](../src/types/knowledge.ts) · [Perhitungan paket](../src/components/PricingCalculatorView.tsx)

## 4. Akses, kueri, dan indeks

### Kebijakan akses

| Objek | Kebijakan pada migrasi |
| --- | --- |
| `brand_profiles` | `authenticated` dapat membaca dan memperbarui profil saat `user_id = (select auth.uid())`. Provisioning akun dan baris profil melalui akses administratif. |
| Tabel operasional | `authenticated` memiliki kebijakan per operasi berdasarkan `EXISTS` pada `brand_profiles` dengan `slug = tenant_slug` dan `user_id = (select auth.uid())`. `SELECT` dan `DELETE` memakai `USING`, `INSERT` memakai `WITH CHECK`, dan `UPDATE` memakai keduanya. |
| `rental_store_items` | `WITH CHECK` juga memastikan toko berada pada brand yang sama. FK toko pada skema saat ini masih berupa satu kolom `store_id`. |
| Data API | Hak operasi melalui grant dan konfigurasi paparan, kemudian RLS membatasi baris. Verifikasi kedua lapisan dengan sesi pengguna biasa. |

Penyembunyian menu di browser mengatur navigasi. Kebijakan RLS yang ditemukan memeriksa kepemilikan baris. Klien Supabase menerima kunci publik. Akses administratif memakai kunci yang tersimpan di lingkungan server. [Migrasi RLS](../supabase/migrations/20261118_multi_tenant_auth_and_schedules.sql) · [Panduan RLS Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Panduan Data API](https://supabase.com/docs/guides/api/securing-your-api)

### Indeks berdasarkan kueri

| Pola akses | Indeks atau constraint yang tersedia |
| --- | --- |
| Temukan profil | PK `(slug)`, unik `(user_id)` dan `(username)`. |
| Jadwal konten per brand | Unik `(tenant_slug, publish_date)` mendukung upsert per tanggal dan rentang bulanan. Pembacaan saat ini mengambil jadwal yang terlihat untuk brand. |
| Ide dan template | Ide `(tenant_slug, target_month)` dan `(tenant_slug, created_at DESC)` serta dua kunci unik per brand. Script CS `(tenant_slug, sort_order, created_at)` dan unik per template. |
| Daftar berdasarkan status dan waktu | Threads, Spiritual, dan Healthy memakai `(tenant_slug, updated_at DESC, created_at DESC)` dan indeks status per brand. Proposal memakai `(tenant_slug, updated_at DESC)`. Penyaringan status saat ini juga dilakukan di antarmuka. |
| Agenda, brief, dan direktori | Jadwal Kerja `(tenant_slug, work_date, created_at)`, brief `(tenant_slug, event_date DESC)`, dan direktori paket, mitra, kreator serta playbook `(tenant_slug, created_at DESC)`. |
| Inventaris | Toko `(tenant_slug, store_name)`, katalog `(tenant_slug, store_id)` dan `(store_id)`, aset `(tenant_slug, ownership_type, created_at DESC)` plus indeks pada kedua FK opsional. |

Indeks non-unik pada `brand_profiles(user_id)`, `content_schedules(tenant_slug, publish_date)`, dan `rental_stores(tenant_slug, store_name)` mengulang kunci yang juga diindeks oleh constraint unik. Ukur penggunaan indeks di lingkungan uji sebelum menghapus indeks berlebih. Saat daftar membesar, gunakan rentang tanggal dan paginasi di Data API. [Migrasi indeks](../supabase/migrations) · [Constraint PostgreSQL](https://www.postgresql.org/docs/current/ddl-constraints.html)

## 5. Rancangan penguatan

Perubahan yang diusulkan di bawah ini mempertahankan lima brand dan model satu akun per brand.

| Prioritas | Perubahan yang diusulkan | Target verifikasi |
| --- | --- | --- |
| P0 | Lingkungan produksi mewajibkan sesi Supabase valid. Akses demo lokal memakai build yang terpisah. Pindahkan data yang tergolong privat dari aset yang dikirim bersama frontend ke penyimpanan atau endpoint yang memeriksa kepemilikan brand. Dynamic import mengatur waktu pemuatan bundel. | Tanpa sesi dan dengan sesi brand lain, laporan atau data privat tidak dikembalikan. Uji juga saat konfigurasi Auth hilang. |
| P0 | Batasi perubahan kolom profil. `slug`, `user_id`, dan `enabled_features` dikelola lewat provisioning administratif jika fitur berperan sebagai hak akses. Kebijakan akses modul yang memang perlu dibatasi harus diputuskan di server. | Pemilik brand tidak dapat mengubah identitas kepemilikan atau mengaktifkan sendiri fitur yang dibatasi. |
| P0 | Jadikan mutasi gabungan ide dan jadwal transaksional. Untuk ide manual, gunakan nomor yang disahkan oleh database sebelum jadwal ikut ditulis. Jadikan percobaan ulang aman dengan UUID permintaan yang stabil untuk operasi tambah dan tangani benturan pembaruan pada tanggal yang sama. | Kegagalan pada salah satu langkah menggulung seluruh mutasi. Retry tidak menggandakan ide, dan perubahan kalender dari dua tab menghasilkan status akhir yang jelas. |
| P0 | Perkuat FK inventaris dengan kunci gabungan yang menyertakan `tenant_slug`. Validasi kesesuaian barang dengan toko terpilih pada saat simpan. Pertahankan pengosongan referensi saat penghapusan tanpa menghapus snapshot. Uji kecocokan pasangan toko dan barang serta perilaku cascade dalam transaksi yang sama. | Referensi antarbrand dan pasangan toko–barang yang tidak sesuai ditolak. Penghapusan katalog atau toko mempertahankan histori sewa. |
| P1 | Validasi isi array Threads hingga tingkat elemen dan samakan penghitungan 500 karakter dengan UI. Validasi `target_month` kosong atau dalam format `YYYY-MM` dengan bulan yang sah. Periksa data lama sebelum menambahkan constraint. | Payload di luar kontrak gagal saat masuk ke database, termasuk penulisan yang dilakukan di luar form UI. |
| P1 | Samakan perlakuan FK slug Spiritual dan Healthy dengan tabel yang dibuat sebelum rename, atau tetapkan slug sebagai identitas operasional tetap. Pertahankan nomor ide bawaan pada build baru karena jadwal dan override memakai nomor itu. | Perubahan identitas atau regenerasi bundel yang diizinkan mempertahankan referensi jadwal dan override. |

**Kontrak kalender.** Identitas slot `(tenant_slug, publish_date)`. Untuk ide bawaan, validasi terhadap daftar ID di bundel versi yang sedang dipakai server. Untuk ide manual, validasi nomor dan brand terhadap `content_ideas`. Pertahankan `idea_id = NULL` saat jadwal dilepas agar jadwal bawaan tetap tertimpa. Pada operasi hapus, tulis `NULL` untuk semua tanggal efektif yang memuat ide, termasuk tanggal yang baru ada di bundel. Jalankan tindakan tersebut dalam transaksi yang sama dengan penghapusan ide manual atau penulisan penanda hapus ide bawaan. Mutasi ide dan jadwal dapat dipanggil lewat fungsi Postgres `SECURITY INVOKER` agar sesi pengguna tetap tunduk pada RLS. [Resolver ide](../src/lib/contentIdeasMerge.ts) · [Alur penyimpanan](../src/components/ContentIdeasManagerView.tsx) · [Panduan RLS Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security)

**Kontrak inventaris.** Katalog mereferensikan toko melalui `(tenant_slug, store_id)`. Aset mereferensikan toko melalui `(tenant_slug, rental_store_id)` dan katalog melalui `(tenant_slug, rental_store_item_id)`. Ketiganya mengarah ke pasangan unik `(tenant_slug, id)` pada tabel induk. Pada aset, pengosongan saat penghapusan menyasar kolom ID opsional sehingga `tenant_slug` tetap terisi. Validasi pasangan toko dan barang harus menjaga konsistensi ketika katalog berubah. [Skema inventaris](../supabase/migrations/20261118_create_assets_and_rental_stores.sql) · [FK dan penghapusan pada PostgreSQL](https://www.postgresql.org/docs/current/ddl-constraints.html#DDL-CONSTRAINTS-FK)

## 6. Evolusi dan verifikasi skema

1. Di lingkungan uji, pastikan urutan migrasi membuat Auth, profil, dan tabel operasional sebelum migrasi yang memperbarui profil, memasang trigger, atau memasukkan data. Beberapa file memakai tanggal yang sama dan memiliki dependensi. Pisahkan skrip penggantian konten dari penyiapan skema saat menguji bootstrap. [Migrasi](../supabase/migrations)
2. Untuk setiap perubahan yang disetujui, periksa data lama, konflik FK, serta izin terlebih dahulu. Tambahkan constraint melalui migrasi baru dengan pengujian pada data uji representatif. Siapkan pemulihan aplikasi dan data sebelum melepas constraint atau kolom lama.
3. Verifikasi CRUD milik sendiri, penolakan baca dan tulis antarbrand, penolakan sesi anonim, dan penguncian kolom administratif. Uji `UPDATE` dengan data lama dan nilai pengganti untuk memastikan kedua bagian kebijakan berjalan.
4. Uji ide bawaan, override, ide manual, tanggal yang sengaja dikosongkan, serta perubahan jadwal setelah muat ulang dari akun yang sama pada dua perangkat. Untuk inventaris, uji penghapusan toko dan item berikut snapshot asetnya. Untuk brief, uji revisi pada batas kuota.

DDL lengkap untuk baseline tersedia pada [migrasi SQL](../supabase/migrations). Rancangan penguatan adalah usulan untuk migrasi berikutnya.
