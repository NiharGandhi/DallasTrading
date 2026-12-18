BEGIN;
SET LOCAL lock_timeout = '10s';
DO $$ BEGIN
  CREATE TYPE enum_site_settings_phone_numbers_enquiry_team AS ENUM ('dubai','oman','bahrain','saudi');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
ALTER TABLE site_settings_phone_numbers
  ADD COLUMN IF NOT EXISTS address varchar,
  ADD COLUMN IF NOT EXISTS office_email varchar,
  ADD COLUMN IF NOT EXISTS map_url varchar,
  ADD COLUMN IF NOT EXISTS enquiry_team enum_site_settings_phone_numbers_enquiry_team;

-- Match by office name, never by row position. Leave later editor changes intact.
WITH offices AS (
  SELECT DISTINCT ON (lower(trim(o.name))) o.*
  FROM pages_blocks_offices_block_offices o
  JOIN pages_blocks_offices_block b ON b.id=o._parent_id
  JOIN pages p ON p.id=b._parent_id
  WHERE p.slug='contact-us'
  ORDER BY lower(trim(o.name)), b._order, o._order, o.id
)
UPDATE site_settings_phone_numbers s
SET address=coalesce(s.address,o.address), office_email=coalesce(s.office_email,o.email),
    map_url=coalesce(s.map_url,o.map_url)
FROM offices o
WHERE s.enquiry_team IS NULL AND lower(trim(s.office_name))=lower(trim(o.name));

UPDATE site_settings_phone_numbers SET enquiry_team=(CASE
  WHEN office_name ~* '(oman|muscat)' THEN 'oman'
  WHEN office_name ~* '(saudi|khobar)' THEN 'saudi'
  WHEN office_name ~* '(bahrain|hidd)' THEN 'bahrain'
  ELSE 'dubai' END)::enum_site_settings_phone_numbers_enquiry_team
WHERE enquiry_team IS NULL;
ALTER TABLE site_settings_phone_numbers ALTER COLUMN enquiry_team SET DEFAULT 'dubai';
SELECT office_name,enquiry_team,address IS NOT NULL AS has_address, map_url IS NOT NULL AS has_map
FROM site_settings_phone_numbers ORDER BY _order;
COMMIT;
