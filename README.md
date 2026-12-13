# Kopi Rehat Sangatta

Website resmi kedai kopi **Kopi Rehat Sangatta** — media promosi digital, katalog menu
interaktif, galeri suasana, artikel, dan kanal reservasi via WhatsApp. Dibangun
rombak total dari proyek sebelumnya (*Tangki Etam Samarinda*) dengan tetap
memakai pola struktur yang sama: `src/app`, `src/features`, `src/components`,
`src/hooks`, `src/lib` (adapter backend mock/Supabase), design tokens CSS, dan
supabase/migrations.

Identitas visual mengikuti referensi desain yang dilampirkan: tema **espresso
gelap** (`#140B06`), kartu `#241610` bergaris `#3A2A1E`, satu aksen **karamel**
(`#C89B6D`), tipografi **Cormorant Garamond** (judul) + **Poppins** (teks) —
dengan tema terang krem kertas sebagai alternatif.

## Struktur (sesuai blueprint)

| Rute | Isi | Sumber blueprint |
| --- | --- | --- |
| `/` | Hero + Tentang + Menu favorit (korsel) + fasilitas + statistik + pesan-antar-meja + ulasan + artikel | Home (Beranda) |
| `/menu` | Katalog interaktif: cari, filter kategori/best-seller/tersedia, urut harga | Menu & Produk |
| `/galeri` | Galeri foto interaktif (lightbox) + daftar fasilitas kedai | Galeri & Suasana |
| `/artikel`, `/artikel/:slug` | Blog kedai + detail artikel | Artikel / Blog |
| `/kontak` | Peta lokasi, jam buka, alamat, WhatsApp, sosmed, form ulasan | Kontak |
| `/admin` | Panel pengelola (login + PIN) untuk menu/artikel/galeri/ulasan/pengaturan | — |

Blueprint juga mengharuskan **tombol WhatsApp melayang** (floating button) —
ada di semua halaman, kanan-bawah.

## Login demo (mode lokal tanpa Supabase)

- Admin: `admin@kopirehat.id` / `admin123`
- Barista: `barista@kopirehat.id` / `barista123`
- PIN panel pengelola: `1234` (5x salah terkunci 15 menit)

## Menjalankan

Prasyarat: **Node.js 22.13+** (`node -v`).

```bash
npm install
npm run dev        # http://localhost:5173
```

Script lain:

```bash
npm run build      # typecheck + build produksi
npm run lint       # ESLint
npm run test       # Vitest (watch)
npm run test:run   # Vitest sekali jalan
npm run preview    # pratinjau hasil build
```

> Jangan membuka `index.html` dengan klik dua kali — aplikasi ini perlu
> dijalankan lewat Vite.

## Beralih ke Supabase

1. Buat project di [Supabase](https://supabase.com), ambil **publishable key**
   (Settings → API Keys).
2. Salin `.env.example` menjadi `.env.local`, isi `VITE_SUPABASE_URL` dan
   `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. Terapkan migrasi + seed (butuh Supabase CLI):

   ```bash
   npx supabase link --project-ref <PROJECT_REF>
   npx supabase db push
   ```

4. Jalankan `npm run dev` — kredensial terdeteksi otomatis dan backend
   Supabase dipakai (lihat `src/lib/backend/supabase-backend.ts`).

Atur peran lewat `app_metadata` pengguna: `role = 'admin' | 'staff'`.

## Arsitektur singkat

```
src/
├── app/            # providers (React Query), router, AppLayout
├── components/     # Header, Footer, IntroSplash, WhatsAppFab, kartu, Lightbox…
├── features/
│   ├── public-site/  # HomePage (hero, about, korsel, ulasan)
│   ├── katalog/      # MenuPage + filter/sort + fokus item
│   ├── galeri/       # GaleriPage + lightbox
│   ├── artikel/      # ArtikelPage + ArticleDetailPage
│   ├── kontak/       # KontakPage (peta, form ulasan)
│   ├── admin/        # AdminPage (login → PIN → 5 tab editor)
│   └── not-found/
├── hooks/          # useTheme, useRealtime, useCafeData, useNow, useOnlineStatus
├── lib/
│   ├── backend/     # antarmuka Backend: mock-backend & supabase-backend
│   ├── constants.ts # kategori menu, fasilitas, kontak, batas validasi
│   ├── validation.ts
│   ├── whatsapp.ts  # pembuat tautan wa.me
│   ├── geo.ts       # format rupiah, URL peta
│   └── time.ts      # format tanggal/waktu Indonesia
└── styles/         # tokens.css (espresso karamel) + global.css
```

## Pengujian

51 test otomatis (Vitest + Testing Library): validasi form, helper WhatsApp,
logika mock-backend (login, PIN terkunci, CRUD menu/artikel/galeri/ulasan),
render kartu menu, lightbox navigasi, rating input, serta integrasi MenuPage
dan HomePage.

## Kredit gambar

Foto kedai & produk di `public/img/` merupakan campuran hasil pencarian gambar
dan gambar AI yang di-generate khusus untuk proyek ini (bebas watermark),
dikonversi ke WebP responsif (640/1000/1600).
