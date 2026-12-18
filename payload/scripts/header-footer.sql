BEGIN;
SET LOCAL lock_timeout='10s';
-- Seed once. Clearing Instagram or changing menu order later must survive reruns.
DO $$
DECLARE target_id integer;
BEGIN
  IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_schema='public' AND table_name='site_settings' AND column_name='call_label') THEN
    UPDATE site_settings SET social_links_instagram='https://www.instagram.com/dallastradingdxb/'
      WHERE coalesce(trim(social_links_instagram),'')='';
    FOR target_id IN SELECT _parent_id FROM site_settings_navigation_links GROUP BY _parent_id
      HAVING array_agg((label||'|'||path)::text ORDER BY _order) =
        ARRAY['Home|/','Products|/products','About Us|/about','News|/news','Career Opportunities|/career-opportunities','Our Projects|/our-projects','Certificates|/certificates','Contact Us|/contact-us'] LOOP
      UPDATE site_settings_navigation_links SET
        _order=CASE path WHEN '/' THEN 1 WHEN '/about' THEN 2 WHEN '/certificates' THEN 4 WHEN '/products' THEN 5
          WHEN '/our-projects' THEN 6 WHEN '/news' THEN 7 WHEN '/contact-us' THEN 8 ELSE 9 END,
        label=CASE path WHEN '/our-projects' THEN 'Projects' WHEN '/contact-us' THEN 'Contact' WHEN '/career-opportunities' THEN 'Career' ELSE label END,
        path=CASE path WHEN '/' THEN '/home' WHEN '/products' THEN '/our-products' ELSE path END WHERE _parent_id=target_id;
      INSERT INTO site_settings_navigation_links (_order,_parent_id,id,label,path)
        SELECT 3,id,substr(md5('management-'||id::text),1,24),'Management','/management' FROM site_settings WHERE id=target_id;
    END LOOP;
  END IF;
END $$;
ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS header_logo_id integer REFERENCES media(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS brochure_id integer REFERENCES media(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS call_label varchar DEFAULT 'Call Us',
  ADD COLUMN IF NOT EXISTS brochure_label varchar DEFAULT 'Download Brochure',
  ADD COLUMN IF NOT EXISTS header_office varchar,
  ADD COLUMN IF NOT EXISTS footer_office varchar,
  ADD COLUMN IF NOT EXISTS contacts_heading varchar DEFAULT 'Contacts',
  ADD COLUMN IF NOT EXISTS socials_heading varchar DEFAULT 'Socials',
  ADD COLUMN IF NOT EXISTS map_heading varchar DEFAULT 'Locate Us',
  ADD COLUMN IF NOT EXISTS copyright_text varchar DEFAULT 'All Rights Reserved.',
  ADD COLUMN IF NOT EXISTS social_links_facebook varchar,
  ADD COLUMN IF NOT EXISTS social_links_youtube varchar;
COMMIT;
