BEGIN;
SET LOCAL lock_timeout = '5s';
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['pages','product_categories','products','news_articles','site_settings'] LOOP
    EXECUTE format('ALTER TABLE %I
      ADD COLUMN IF NOT EXISTS seo_title varchar,
      ADD COLUMN IF NOT EXISTS seo_description varchar,
      ADD COLUMN IF NOT EXISTS seo_image_id integer REFERENCES media(id) ON DELETE SET NULL', t);
    IF t <> 'site_settings' THEN
      EXECUTE format('ALTER TABLE %I
        ADD COLUMN IF NOT EXISTS seo_keywords varchar,
        ADD COLUMN IF NOT EXISTS seo_canonical varchar,
        ADD COLUMN IF NOT EXISTS seo_social_title varchar,
        ADD COLUMN IF NOT EXISTS seo_social_description varchar,
        ADD COLUMN IF NOT EXISTS seo_noindex boolean DEFAULT false,
        ADD COLUMN IF NOT EXISTS seo_nofollow boolean DEFAULT false,
        ADD COLUMN IF NOT EXISTS seo_disable_schema boolean DEFAULT false', t);
    END IF;
  END LOOP;
END $$;
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS seo_title_template varchar DEFAULT '{title} | {company}';
COMMIT;
