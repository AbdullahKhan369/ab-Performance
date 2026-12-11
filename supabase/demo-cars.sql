-- Demo cars for showing the site before real stock is added.
-- Optional. Run AFTER schema.sql and after you have created your first admin user.
-- The photos are illustrations (public/demo/*.svg). Delete these cars from the admin panel when real stock goes in.

with c as (
  insert into public.cars (lister_id,title,make_id,model_id,version,year,price_gbp,mileage_miles,fuel_type,transmission,engine_cc,body_type,color,doors,seats,reg_number,previous_owners,service_history,features,description,status,is_featured,finance_available,deposit_percent)
  select (select id from public.profiles where role='admin' order by created_at limit 1), 'Ford Fiesta Zetec 1.0 EcoBoost', m.id, mo.id, 'Zetec', 2015, 6495, 38500, 'petrol', 'manual', 998, 'hatchback', 'red', 5, 5, 'AB15FYC', 2, 'full', array['Air conditioning', 'Bluetooth', 'Alloy wheels', 'Parking sensors', 'Cruise control'], 'Ford Fiesta Zetec 1.0 EcoBoost. A clean, well looked after example. Call or WhatsApp us to arrange a viewing or to talk through 0% finance.', 'published', true, true, 30
  from public.makes m join public.models mo on mo.make_id=m.id where m.slug='ford' and mo.slug='fiesta'
  returning id)
insert into public.car_images (car_id,storage_path,thumb_path,url,thumb_url,position,is_cover)
select c.id,'demo/car-1-a.svg','demo/car-1-a.svg','/demo/car-1-a.svg','/demo/car-1-a.svg',0,true from c
union all select c.id,'demo/car-1-b.svg','demo/car-1-b.svg','/demo/car-1-b.svg','/demo/car-1-b.svg',1,false from c;

with c as (
  insert into public.cars (lister_id,title,make_id,model_id,version,year,price_gbp,mileage_miles,fuel_type,transmission,engine_cc,body_type,color,doors,seats,reg_number,previous_owners,service_history,features,description,status,is_featured,finance_available,deposit_percent)
  select (select id from public.profiles where role='admin' order by created_at limit 1), 'Volkswagen Golf 1.6 TDI Match', m.id, mo.id, '1.6 TDI Match', 2016, 8995, 61200, 'diesel', 'manual', 1598, 'hatchback', 'silver', 5, 5, 'CD16VWG', 3, 'full', array['Air conditioning', 'Bluetooth', 'Alloy wheels', 'Parking sensors', 'Cruise control'], 'Volkswagen Golf 1.6 TDI Match. A clean, well looked after example. Call or WhatsApp us to arrange a viewing or to talk through 0% finance.', 'published', true, true, 30
  from public.makes m join public.models mo on mo.make_id=m.id where m.slug='volkswagen' and mo.slug='golf'
  returning id)
insert into public.car_images (car_id,storage_path,thumb_path,url,thumb_url,position,is_cover)
select c.id,'demo/car-2-a.svg','demo/car-2-a.svg','/demo/car-2-a.svg','/demo/car-2-a.svg',0,true from c
union all select c.id,'demo/car-2-b.svg','demo/car-2-b.svg','/demo/car-2-b.svg','/demo/car-2-b.svg',1,false from c;

with c as (
  insert into public.cars (lister_id,title,make_id,model_id,version,year,price_gbp,mileage_miles,fuel_type,transmission,engine_cc,body_type,color,doors,seats,reg_number,previous_owners,service_history,features,description,status,is_featured,finance_available,deposit_percent)
  select (select id from public.profiles where role='admin' order by created_at limit 1), 'Toyota Yaris 1.5 Hybrid Icon', m.id, mo.id, '1.5 Hybrid Icon', 2018, 9495, 34800, 'hybrid', 'automatic', 1497, 'hatchback', 'white', 5, 5, 'EF18TYR', 1, 'full', array['Air conditioning', 'Bluetooth', 'Alloy wheels', 'Parking sensors', 'Cruise control'], 'Toyota Yaris 1.5 Hybrid Icon. A clean, well looked after example. Call or WhatsApp us to arrange a viewing or to talk through 0% finance.', 'published', true, true, 30
  from public.makes m join public.models mo on mo.make_id=m.id where m.slug='toyota' and mo.slug='yaris'
  returning id)
insert into public.car_images (car_id,storage_path,thumb_path,url,thumb_url,position,is_cover)
select c.id,'demo/car-3-a.svg','demo/car-3-a.svg','/demo/car-3-a.svg','/demo/car-3-a.svg',0,true from c
union all select c.id,'demo/car-3-b.svg','demo/car-3-b.svg','/demo/car-3-b.svg','/demo/car-3-b.svg',1,false from c;

with c as (
  insert into public.cars (lister_id,title,make_id,model_id,version,year,price_gbp,mileage_miles,fuel_type,transmission,engine_cc,body_type,color,doors,seats,reg_number,previous_owners,service_history,features,description,status,is_featured,finance_available,deposit_percent)
  select (select id from public.profiles where role='admin' order by created_at limit 1), 'Nissan Qashqai 1.5 dCi Acenta', m.id, mo.id, '1.5 dCi Acenta', 2017, 9995, 52300, 'diesel', 'manual', 1461, 'suv', 'blue', 5, 5, 'GH17NQS', 2, 'full', array['Air conditioning', 'Bluetooth', 'Alloy wheels', 'Parking sensors', 'Cruise control'], 'Nissan Qashqai 1.5 dCi Acenta. A clean, well looked after example. Call or WhatsApp us to arrange a viewing or to talk through 0% finance.', 'published', true, true, 25
  from public.makes m join public.models mo on mo.make_id=m.id where m.slug='nissan' and mo.slug='qashqai'
  returning id)
insert into public.car_images (car_id,storage_path,thumb_path,url,thumb_url,position,is_cover)
select c.id,'demo/car-4-a.svg','demo/car-4-a.svg','/demo/car-4-a.svg','/demo/car-4-a.svg',0,true from c
union all select c.id,'demo/car-4-b.svg','demo/car-4-b.svg','/demo/car-4-b.svg','/demo/car-4-b.svg',1,false from c;

with c as (
  insert into public.cars (lister_id,title,make_id,model_id,version,year,price_gbp,mileage_miles,fuel_type,transmission,engine_cc,body_type,color,doors,seats,reg_number,previous_owners,service_history,features,description,status,is_featured,finance_available,deposit_percent)
  select (select id from public.profiles where role='admin' order by created_at limit 1), 'Vauxhall Corsa 1.2 SE', m.id, mo.id, '1.2 SE', 2014, 3995, 57900, 'petrol', 'manual', 1229, 'hatchback', 'black', 5, 5, 'JK14VCR', 3, 'full', array['Air conditioning', 'Bluetooth', 'Alloy wheels', 'Parking sensors', 'Cruise control'], 'Vauxhall Corsa 1.2 SE. A clean, well looked after example. Call or WhatsApp us to arrange a viewing or to talk through 0% finance.', 'published', false, true, 30
  from public.makes m join public.models mo on mo.make_id=m.id where m.slug='vauxhall' and mo.slug='corsa'
  returning id)
insert into public.car_images (car_id,storage_path,thumb_path,url,thumb_url,position,is_cover)
select c.id,'demo/car-5-a.svg','demo/car-5-a.svg','/demo/car-5-a.svg','/demo/car-5-a.svg',0,true from c
union all select c.id,'demo/car-5-b.svg','demo/car-5-b.svg','/demo/car-5-b.svg','/demo/car-5-b.svg',1,false from c;

with c as (
  insert into public.cars (lister_id,title,make_id,model_id,version,year,price_gbp,mileage_miles,fuel_type,transmission,engine_cc,body_type,color,doors,seats,reg_number,previous_owners,service_history,features,description,status,is_featured,finance_available,deposit_percent)
  select (select id from public.profiles where role='admin' order by created_at limit 1), 'Kia Sportage 1.7 CRDi 2', m.id, mo.id, '1.7 CRDi 2', 2015, 7995, 72400, 'diesel', 'manual', 1685, 'suv', 'grey', 5, 5, 'LM15KSP', 1, 'full', array['Air conditioning', 'Bluetooth', 'Alloy wheels', 'Parking sensors', 'Cruise control'], 'Kia Sportage 1.7 CRDi 2. A clean, well looked after example. Call or WhatsApp us to arrange a viewing or to talk through 0% finance.', 'published', false, true, 30
  from public.makes m join public.models mo on mo.make_id=m.id where m.slug='kia' and mo.slug='sportage'
  returning id)
insert into public.car_images (car_id,storage_path,thumb_path,url,thumb_url,position,is_cover)
select c.id,'demo/car-6-a.svg','demo/car-6-a.svg','/demo/car-6-a.svg','/demo/car-6-a.svg',0,true from c
union all select c.id,'demo/car-6-b.svg','demo/car-6-b.svg','/demo/car-6-b.svg','/demo/car-6-b.svg',1,false from c;

with c as (
  insert into public.cars (lister_id,title,make_id,model_id,version,year,price_gbp,mileage_miles,fuel_type,transmission,engine_cc,body_type,color,doors,seats,reg_number,previous_owners,service_history,features,description,status,is_featured,finance_available,deposit_percent)
  select (select id from public.profiles where role='admin' order by created_at limit 1), 'BMW 1 Series 118d Sport', m.id, mo.id, '118d Sport', 2016, 10995, 49100, 'diesel', 'automatic', 1995, 'hatchback', 'black', 5, 5, 'NP16BMW', 2, 'full', array['Air conditioning', 'Bluetooth', 'Alloy wheels', 'Parking sensors', 'Cruise control'], 'BMW 1 Series 118d Sport. A clean, well looked after example. Call or WhatsApp us to arrange a viewing or to talk through 0% finance.', 'published', false, true, 35
  from public.makes m join public.models mo on mo.make_id=m.id where m.slug='bmw' and mo.slug='1-series'
  returning id)
insert into public.car_images (car_id,storage_path,thumb_path,url,thumb_url,position,is_cover)
select c.id,'demo/car-7-a.svg','demo/car-7-a.svg','/demo/car-7-a.svg','/demo/car-7-a.svg',0,true from c
union all select c.id,'demo/car-7-b.svg','demo/car-7-b.svg','/demo/car-7-b.svg','/demo/car-7-b.svg',1,false from c;

with c as (
  insert into public.cars (lister_id,title,make_id,model_id,version,year,price_gbp,mileage_miles,fuel_type,transmission,engine_cc,body_type,color,doors,seats,reg_number,previous_owners,service_history,features,description,status,is_featured,finance_available,deposit_percent)
  select (select id from public.profiles where role='admin' order by created_at limit 1), 'Mini Cooper 1.5 Classic', m.id, mo.id, 'Cooper Classic', 2017, 11495, 29800, 'petrol', 'manual', 1499, 'hatchback', 'green', 5, 5, 'RS17MNI', 3, 'full', array['Air conditioning', 'Bluetooth', 'Alloy wheels', 'Parking sensors', 'Cruise control'], 'Mini Cooper 1.5 Classic. A clean, well looked after example. Call or WhatsApp us to arrange a viewing or to talk through 0% finance.', 'published', false, true, 30
  from public.makes m join public.models mo on mo.make_id=m.id where m.slug='mini' and mo.slug='hatch'
  returning id)
insert into public.car_images (car_id,storage_path,thumb_path,url,thumb_url,position,is_cover)
select c.id,'demo/car-8-a.svg','demo/car-8-a.svg','/demo/car-8-a.svg','/demo/car-8-a.svg',0,true from c
union all select c.id,'demo/car-8-b.svg','demo/car-8-b.svg','/demo/car-8-b.svg','/demo/car-8-b.svg',1,false from c;

-- Demo performance figures so the performance bars show on the sample cars.
-- These are made-up illustrative numbers worked out from the engine size. Delete the demo cars before real stock goes in.
update public.cars
set power_bhp     = greatest(75, round(coalesce(engine_cc, 2000) * 0.12)),
    zero_to_sixty = least(12.0, greatest(3.5, round((14 - coalesce(engine_cc, 2000) / 350.0)::numeric, 1))),
    top_speed_mph = least(180, 105 + round(coalesce(engine_cc, 2000) / 40.0))
where power_bhp is null;
