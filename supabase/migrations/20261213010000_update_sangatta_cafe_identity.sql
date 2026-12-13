alter table public.cafe_settings
  alter column whatsapp_number set default '6285654904024';

update public.cafe_settings
set whatsapp_number = '6285654904024'
where whatsapp_number = '6281234567890';

update public.cafe_settings
set address = 'Jl. H. Masdar, Gg. Amir, Sangatta Utara, Kab. Kutai Timur, Kalimantan Timur'
where address = 'Jalan Raya Sulfat (Depan Diorama), Pandanwangi, Kec. Blimbing, Kota Malang, Jawa Timur 65144';

update public.cafe_settings
set hours = 'Setiap hari 10.00 – 23.00 WITA'
where hours = 'Setiap hari 08.00 – 23.00 WIB';

update public.menu_items
set name = 'Cappucino Sangatta'
where name = 'Cappuccino Klasik';
