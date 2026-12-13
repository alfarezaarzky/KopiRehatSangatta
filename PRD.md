# PRD — Website Kopi Rehat

Dokumen kebutuhan produk untuk website kedai **Kopi Rehat**, diturunkan dari
blueprint mata kuliah (T1) dengan tambahan fitur dari diskusi pengembangan.

## 1. Latar belakang

Kopi Rehat Sangatta adalah kedai kopi di Jl. H. Masdar, Gg. Amir, Sangatta Utara.
Website dibuat sebagai media promosi digital dan profil resmi:
mengenalkan konsep tempat nongkrong, menampilkan katalog menu makanan &
minuman, memudahkan pelanggan menemukan lokasi, dan memesan tempat.

## 2. Pengguna sasaran

- **Mahasiswa** — mengerjakan tugas, kelas daring, nongkrong kelompok.
- **Pekerja kantoran** — kerja dari kedai (WFC), rapat kecil, meeting singkat.
- **Pecinta kopi** — mengevariasi menu manual brew, nge-rasa single origin.

Kebutuhan informasi: daftar menu + harga, fasilitas (Wi-Fi, stop kontak,
indoor/outdoor), lokasi & jam buka, akses cepat memesan/menghubungi kasir via
WhatsApp.

## 3. Struktur halaman

1. **Home** — banner hero, promo, ringkasan menu favorit, CTA.
2. **Menu & Produk** — katalog interaktif per kategori, indikator best seller,
   status ketersediaan hari ini.
3. **Galeri & Suasana** — galeri foto sudut kedai + daftar fasilitas.
4. **Artikel / Blog** — panduan, cerita, info menu musiman.
5. **Kontak** — peta, jam operasional, alamat, tautan WhatsApp & sosmed.

Catatan khusus (dari blueprint): tombol WhatsApp melayang di semua halaman,
peta terintegrasi di halaman kontak, galeri interaktif, ikon Instagram & TikTok
di footer.

## 4. Fitur rinci

| ID | Fitur | Keterangan |
| --- | --- | --- |
| F-01 | Hero full-bleed | Foto suasana + overlay gelap + eyebrow + CTA ganda |
| F-02 | Katalog menu | Cari, filter kategori/best-seller/tersedia, urut harga/nama |
| F-03 | Fokus item (`?item=`) | Kartu detail dari kartu menu dengan CTA WhatsApp |
| F-04 | Korsel menu favorit | Deretan kartu + panah kiri/kanan (desktop) + swipe (mobile) |
| F-05 | Galeri lightbox | Perbesar foto, panah/kunci keyboard, tombol tutup |
| F-06 | Form ulasan | Nama + rating bintang 1–5 + isi; validasi panjang |
| F-07 | Moderasi ulasan | Admin sembunyikan/tayangkan/hapus |
| F-08 | Panel pengelola | Login email+password → PIN 4 digit → 5 tab (menu, artikel, galeri, ulasan, pengaturan) |
| F-09 | Penguncian PIN | 5x salah → terkunci 15 menit (pesan sisa waktu) |
| F-10 | Realtime | Perubahan data langsung tercermin tanpa muat ulang (mock: BroadcastChannel; Supabase: postgres_changes) |
| F-11 | Tema terang/gelap | Toggle di header; preferensi disimpan localStorage |
| F-12 | WhatsApp | FAB melayang + tombol reservasi + pesan-antar meja dengan catatan |
| F-13 | Peta lokasi | Embed peta + tombol "Buka di Google Maps" |
| F-14 | SEO & aksesibilitas | Meta description, `lang=id`, fokus terlihat, kontras WCAG AA, label form |

## 5. Aturan validasi

- Nama menu: 3–60 karakter; harga: bulat 0–1.000.000.
- Ulasan: nama 2–40; isi 10–300; rating bulat 1–5.
- Artikel: judul 3–80; slug huruf kecil/angka/min.
- PIN: 4 angka; 5x gagal → kunci 15 menit.

## 6. Mode demo & produksi

- **Tanpa env** → mock-backend: data `localStorage`, realtime antar-tab,
  akun demo (lihat README), seed 20 menu/4 artikel/8 foto/4 ulasan.
- **Dengan `VITE_SUPABASE_*`** → supabase-backend: tabel `menu_items`,
  `articles`, `gallery_photos`, `reviews`, `cafe_settings`, RPC `submit_review`
  dan `verify_pin`; RLS + kebijakan di `supabase/migrations`.

## 7. Kriteria sukses

- `npm run build`, `lint`, `test:run` lulus tanpa galat (51/51 test).
- Semua gambar tampil (WebP responsif 640/1000/1600), tanpa watermark.
- Navigasi lengkap: beranda, menu, galeri, artikel (+detail), kontak, admin.
- Tombol WhatsApp membuka `wa.me` dengan teks terisi.
- Tampilan responsif 375px–desktop tanpa geser horizontal.

## 8. Di luar cakupan

Pembayaran daring, manajemen stok bahan, sistem poin loyalti, dan multi-bahasa.
