update public.reviews
set author_name = case author_name
  when 'Dimas Prakoso' then 'Bima Danu'
  when 'Ayu Lestari' then 'Yafiq Komix'
  when 'Rizal A.' then 'Rasya Bangladesh'
  when 'Nadia S.' then 'Angga Ancalong'
end
where author_name in ('Dimas Prakoso', 'Ayu Lestari', 'Rizal A.', 'Nadia S.');
