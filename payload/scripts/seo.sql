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
-- Preserve legacy strings as JSON strings for the newsContent read hook.
DO $$
BEGIN
  IF EXISTS (SELECT FROM information_schema.columns WHERE table_schema='public'
    AND table_name='news_articles' AND column_name='content' AND data_type IN ('character varying','text')) THEN
    LOCK TABLE public.news_articles IN ACCESS EXCLUSIVE MODE;
    IF EXISTS (SELECT FROM public.news_articles WHERE content ~ '^[[:space:]]*[{[]') THEN
      RAISE EXCEPTION 'Inspect possible serialized article documents before conversion';
    END IF;
    ALTER TABLE public.news_articles ALTER COLUMN content TYPE jsonb USING to_jsonb(content);
  END IF;
  IF NOT EXISTS (SELECT FROM information_schema.columns WHERE table_schema='public'
    AND table_name='news_articles' AND column_name='content' AND data_type='jsonb') THEN
    RAISE EXCEPTION 'Unexpected news content type';
  END IF;
END $$;
COMMIT;
