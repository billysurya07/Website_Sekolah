# Website SD Negeri Pangkalan

Implementasi Next.js App Router untuk situs resmi SD Negeri Pangkalan dengan integrasi Supabase.

## Menjalankan

```powershell
cd "C:\Users\ASUS\Pictures\Website Sekolah"
npm install
npm run dev
```

Buka `http://localhost:3000`.

## Halaman

- Beranda
- Profil dan guru/tendik
- Akademik
- Fasilitas
- PPDB
- Berita
- Galeri
- Kontak
- Login dan dashboard admin

## Batas Implementasi

Data sekolah yang belum tersedia perlu dilengkapi melalui dashboard sebelum diterbitkan.

Konfigurasi Supabase frontend sudah terpasang. Jalankan [supabase-schema.sql](supabase-schema.sql) dan ikuti [SUPABASE_SETUP.md](SUPABASE_SETUP.md) untuk mengaktifkan skema, autentikasi, dan peran admin.

Unggah gambar dari komputer melalui modul berita, galeri, fasilitas, program, guru/tendik, profil sekolah, atau pengaturan hero. Gambar JPG, PNG, dan WebP berukuran maksimal 5 MB disimpan di bucket Supabase Storage `school-media`.

Foto banner tiap halaman publik dapat diatur melalui **Dashboard Admin → Foto Hero Halaman**. Pilih menu halaman, unggah foto lokal, lalu simpan.

Konten ekstrakurikuler dapat dikelola melalui **Dashboard Admin → Ekstrakurikuler**. Perkiraan jumlah siswa di beranda diatur melalui **Dashboard Admin → Pengaturan → Perkiraan Jumlah Siswa**.
Untuk database yang sudah menggunakan skema awal, jalankan [migration ekstrakurikuler](supabase/migrations/202612110001_add_extracurriculars.sql) di Supabase SQL Editor.

Mode gelap dapat diaktifkan melalui tombol tema di header atau dashboard admin. Pilihan tema tersimpan di browser, dan kunjungan pertama mengikuti preferensi tampilan perangkat.

Beranda menerapkan parallax ringan, reveal/scrollytelling, indikator progres scroll, smooth scrolling, dan hover transition. Animasi otomatis dikurangi saat perangkat menggunakan preferensi `prefers-reduced-motion`.
