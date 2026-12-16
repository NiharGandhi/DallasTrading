BEGIN;
SET LOCAL lock_timeout = '8s';
ALTER TABLE products ADD COLUMN IF NOT EXISTS use_builder boolean,
  ADD COLUMN IF NOT EXISTS summary varchar;
DO $$
DECLARE kind text; tab text;
BEGIN
  FOREACH kind IN ARRAY ARRAY['heading','prose','bullets','diagram','gallery','specs','grid','expand','brand','document','wide'] LOOP
    tab := 'products_blocks_' || kind;
    EXECUTE format('CREATE TABLE IF NOT EXISTS %I (
      id varchar PRIMARY KEY, _order integer NOT NULL, _path text NOT NULL,
      _parent_id integer NOT NULL REFERENCES products(id) ON DELETE CASCADE, block_name varchar, %s)',
      tab, CASE
        WHEN kind = 'heading' THEN 'heading varchar'
        WHEN kind = 'prose' THEN 'heading varchar, body jsonb'
        WHEN kind = 'bullets' THEN 'heading varchar, lines varchar'
        WHEN kind IN ('diagram','brand') THEN 'photo_id integer REFERENCES media(id) ON DELETE SET NULL, caption varchar'
        WHEN kind = 'gallery' THEN 'heading varchar'
        WHEN kind IN ('grid','specs') THEN 'heading varchar, sheet jsonb'
        WHEN kind = 'expand' THEN 'heading varchar, body jsonb, photo_id integer REFERENCES media(id) ON DELETE SET NULL'
        WHEN kind = 'document' THEN 'label varchar, file_id integer REFERENCES media(id) ON DELETE SET NULL, url varchar'
        WHEN kind = 'wide' THEN 'note varchar'
      END);
    EXECUTE format('CREATE INDEX IF NOT EXISTS %I ON %I (_parent_id, _path, _order)', tab || '_parent_idx', tab);
  END LOOP;
END $$;
CREATE TABLE IF NOT EXISTS products_blocks_gallery_photos (
  id varchar PRIMARY KEY, _order integer NOT NULL,
  _parent_id varchar NOT NULL REFERENCES products_blocks_gallery(id) ON DELETE CASCADE,
  photo_id integer REFERENCES media(id) ON DELETE SET NULL, caption varchar
);
CREATE INDEX IF NOT EXISTS products_blocks_gallery_photos_parent_idx ON products_blocks_gallery_photos (_parent_id, _order);
-- Schema installation may run as postgres while Payload uses a separate role.
\if :{?payload_role}
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.products_blocks_heading, public.products_blocks_prose,
  public.products_blocks_bullets, public.products_blocks_diagram,
  public.products_blocks_gallery, public.products_blocks_gallery_photos,
  public.products_blocks_specs, public.products_blocks_grid,
  public.products_blocks_expand, public.products_blocks_brand,
  public.products_blocks_document, public.products_blocks_wide
TO :"payload_role";
\else
\echo 'No payload_role provided. For a separate application role rerun with -v payload_role=ROLE.'
\endif
COMMIT;
