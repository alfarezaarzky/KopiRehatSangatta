-- Data contoh Kopi Rehat (khusus lokal/pengembangan).
insert into public.cafe_settings (id, address, hours) values
  (1,
   'Jl. H. Masdar, Gg. Amir, Sangatta Utara, Kab. Kutai Timur, Kalimantan Timur',
   'Setiap hari 10.00 – 23.00 WITA')
on conflict (id) do nothing;

insert into public.menu_items (name, category, description, price, image, is_best_seller, status, updated_at) values
  ('Es Kopi Susu Rehat', 'kopi', 'Signature: espresso, susu segar, gula aren lokal.', 22000, '/img/iced-coffee-1000.webp', true, 'tersedia', now() - interval '20 minutes'),
  ('Kopi Susu Gula Aren Panas', 'kopi', 'Espresso dan susu steamed dengan sirup gula aren.', 20000, '/img/cappuccino-1000.webp', true, 'tersedia', now() - interval '20 minutes'),
  ('Americano Dingin', 'kopi', 'Double shot espresso, air soda, es batu.', 18000, '/img/iced-coffee-2-1000.webp', false, 'tersedia', now() - interval '40 minutes'),
  ('Cappucino Sangatta', 'kopi', 'Rasio klasik 1:1:1 dengan latte art dari barista.', 24000, '/img/cappuccino-2-1000.webp', true, 'tersedia', now() - interval '40 minutes'),
  ('Cafe Latte', 'kopi', 'Espresso lembut dengan susu bertekstur sutra.', 24000, '/img/cappuccino-3-1000.webp', false, 'tersedia', now() - interval '40 minutes'),
  ('V60 Single Origin', 'kopi', 'Manual brew, biji Arabika Gayo, catatan rasa cokelat-citrus.', 28000, '/img/barista-1000.webp', false, 'tersedia', now() - interval '2 hours'),
  ('Espresso Macchiato', 'kopi', 'Dua shot espresso dengan satu sendok foam.', 19000, '/img/cappuccino-2-1000.webp', false, 'tersedia', now() - interval '2 hours'),
  ('Kopi Tubruk Rehat', 'kopi', 'Cara tradisional: bubuk halus, air panas, cangkir tanah.', 12000, '/img/iced-coffee-3-1000.webp', false, 'tersedia', now() - interval '5 hours'),
  ('Matcha Latte', 'non_kopi', 'Matcha ceremonial grade dan susu segar.', 26000, '/img/matcha-1000.webp', true, 'tersedia', now() - interval '35 minutes'),
  ('Cokelat Panas Rehat', 'non_kopi', 'Dark chocolate 64% dengan marshmallow.', 24000, '/img/matcha-2-1000.webp', false, 'tersedia', now() - interval '35 minutes'),
  ('Red Velvet Latte', 'non_kopi', 'Manis lembut, warna cantik, cocok untuk konten.', 26000, '/img/iced-coffee-2-1000.webp', false, 'tersedia', now() - interval '35 minutes'),
  ('Teh Melati Panas/Dingin', 'non_kopi', 'Teh melati seduhan teh celup premium.', 12000, '/img/matcha-3-1000.webp', false, 'tersedia', now() - interval '3 hours'),
  ('Lemon Tea Sparkling', 'non_kopi', 'Teh lemon dengan soda, segar untuk siang hari.', 20000, '/img/matcha-3-1000.webp', false, 'tersedia', now() - interval '3 hours'),
  ('Susu Cokelat Anak', 'non_kopi', 'Cokelat susu untuk adik-adik yang belajar.', 15000, '/img/matcha-2-1000.webp', false, 'habis', now() - interval '26 hours'),
  ('Roti Bakar Cokelat Keju', 'makanan', 'Roti bakar mentega, cokelat, keju parut.', 20000, '/img/toast-1000.webp', true, 'tersedia', now() - interval '50 minutes'),
  ('Croissant Butter', 'makanan', 'Butter croissant 27 lapis, dipanggang tiap pagi.', 18000, '/img/toast-2-1000.webp', false, 'tersedia', now() - interval '50 minutes'),
  ('Kentang Goreng Rehat', 'makanan', 'Potong tebal, taburan bubuk barbeque.', 16000, '/img/snack-1000.webp', false, 'tersedia', now() - interval '50 minutes'),
  ('Pisang Goreng Madu', 'makanan', 'Pisang manis digoreng crispy, disiram madu.', 18000, '/img/snack-2-1000.webp', false, 'tersedia', now() - interval '4 hours'),
  ('Nasi Goreng Rehat', 'makanan', 'Nasi goreng rumahan dengan telur mata sapi.', 28000, '/img/snack-3-1000.webp', true, 'tersedia', now() - interval '4 hours'),
  ('Mie Goreng Spesial', 'makanan', 'Mie goreng kecap dengan sayuran dan sosis.', 26000, '/img/snack-3-1000.webp', false, 'habis', now() - interval '30 hours');

insert into public.articles (slug, title, excerpt, body, cover, published_at, status, tag) values
  ('kenalan-dulu-sama-kopi-rehat', 'Kenalan Dulu, Sama Kopi Rehat Sangatta',
   'Dari kursi kayu panjang sampai kopi tubruk — cerita di balik kedai kopi di Sangatta Utara.',
   'Kopi Rehat Sangatta dibuka dengan satu ide sederhana: kota ini butuh tempat duduk yang tidak mengusir. Mahasiswa butuh meja untuk mengerjakan tugas sampai malam, pekerja kantoran butuh sudut tenang sebelum rapat, dan penikmat kopi butuh secangkir yang jujur.

Kami mulai dari kursi kayu panjang dan mesin espresso bekas. Namanya “Rehat” kami pilih karena itu yang paling sering hilang sehari-hari: rehat. Sekarang, tiga tahun kemudian, kursi panjang itu masih di tempatnya — hanya sekarang ada Wi-Fi, stop kontak di tiap meja, dan 24 varian menu.

Kalau kamu lewat Jl. H. Masdar, Gg. Amir, di Sangatta Utara, mampirlah. Tidak harus pesan kopi; duduk saja dulu, itu juga rehat.',
   '/img/hero-cafe-1000.webp', now() - interval '2 days', 'published', 'Cerita Kami'),
  ('panduan-wfc-work-from-cafe', 'Panduan WFC: Work From Cafe Ala Rehat',
   'Wi-Fi, stop kontak, dan kursi nyaman — cara memaksimalkan hari kerja dari kedai.',
   'Bekerja dari kedai (work from cafe) bukan sekadar gaya; ada ilmunya. Pertama, datang sebelum jam 10 pagi — kursi dekat stop kontak adalah yang pertama habis. Kedua, pesan satu menu “jangka panjang” seperti Americano atau teh, lalu tambah makanan ringan tiap tiga jam.

Kami menyiapkan Wi-Fi 50 Mbps, stop kontak di hampir semua meja indoor, dan area non-smoking penuh. Untuk kelas daring, pojok belakang paling sepi; untuk Zoom, gunakan headset — musik latar kami kadang naik volume sore hari.

Dan kalau kamu tipe orang yang lupa makan saat kerja: layanan pesan-antar meja kami aktif sampai 22.30. Angkat tangan, barista akan datang.',
   '/img/interior-1000.webp', now() - interval '5 days', 'published', 'Tips'),
  ('menu-musim-dingin-malang', 'Menu Hangat Kopi Rehat Sangatta',
   'Minuman hangat untuk menemani hari: daftar latte, cokelat, dan kopi tubruk.',
   'Kopi hangat cocok dinikmati kapan saja. Untuk musim ini kami merilis tiga menu hangat: Cappucino Sangatta dengan latte art, Cokelat Panas 64% dengan marshmallow, dan Kopi Tubruk yang paling jujur di antara semuanya.

Untuk yang tidak minum kopi, Teh Melati atau Susu Cokelat hangat cukup membuat tangan tidak gemetar saat mengetik. Semua menu panas bisa dibuat “less sugar” atau tanpa gula sama sekali — cukup bilang ke barista.

Menu musim ini berlaku sampai akhir bulan; setelah itu kami roling varian baru mengikuti hasil survei pelanggan.',
   '/img/cappuccino-3-1000.webp', now() - interval '9 days', 'published', 'Menu'),
  ('alasan-stop-kontak-di-tiap-meja', 'Kenapa Kami Pasang Stop Kontak di Tiap Meja',
   'Kisah kecil di balik keputusan paling banyak dilihat pelanggan: colokan di mana-mana.',
   'Dulu kami hanya punya empat colokan, dan setiap sore terjadi perang senyap: kursi dekat dinding “dipatok” lebih dulu. Kami sadar ini bukan soal listrik — ini soal siapa yang merasa diundang bertahan.

Jadi saat renovasi kecil bulan lalu, kami menarik jalur tambahan dan memasang colokan minimal satu per meja indoor. Biayanya tidak seberapa dibanding hasilnya: sekarang sore hari kedai terisi pelanggan yang bekerja, bukan hanya nongkrong sebentar lalu pulang.

Kalau kamu membaca artikel ini dari salah satu meja kami, kabari barista — kami senang mendengarnya.',
   '/img/interior-2-1000.webp', now() - interval '14 days', 'published', 'Cerita Kami');

insert into public.gallery_photos (caption, image, area, status, created_at) values
  ('Barista sedang aksi siang hari', '/img/barista-1000.webp', 'bar', 'published', now() - interval '2 days'),
  ('Sudut favorit pelanggan: kursi panjang dekat jendela', '/img/interior-2-1000.webp', 'indoor', 'published', now() - interval '3 days'),
  ('Area outdoor dengan tanaman rindang', '/img/hero-cafe-2-1000.webp', 'outdoor', 'published', now() - interval '4 days'),
  ('Es kopi susu signature saat baru dibuat', '/img/iced-coffee-1000.webp', 'bar', 'published', now() - interval '5 days'),
  ('Meja panjang untuk kerja kelompok', '/img/interior-3-1000.webp', 'indoor', 'published', now() - interval '6 days'),
  ('Latte art dari barista kami', '/img/cappuccino-1000.webp', 'bar', 'published', now() - interval '7 days'),
  ('Sudut baca paling sunyi', '/img/hero-cafe-3-1000.webp', 'indoor', 'published', now() - interval '8 days'),
  ('Outdoor saat matahari sore', '/img/hero-cafe-2-1000.webp', 'outdoor', 'published', now() - interval '9 days');

insert into public.reviews (author_name, rating, body, status, created_at) values
  ('Bima Danu', 5, 'Tempat nyaman buat nugas, wifi kencang, kopi susunya juara. Stop kontak di tiap meja nilai plus!', 'published', now() - interval '1 day'),
  ('Yafiq Komix', 5, 'Matcha lattenya asli lho, bukan bubuk murahan. Suasana tenang, pas buat kerja.', 'published', now() - interval '2 days'),
  ('Rasya Bangladesh', 4, 'Kopi enak, parkir agak sempit sore hari. Overall recommended di Sangatta.', 'published', now() - interval '6 days'),
  ('Angga Ancalong', 5, 'Baristanya ramah, roti bakarnya hangat, dan harga masih masuk kantong mahasiswa.', 'published', now() - interval '10 days');
