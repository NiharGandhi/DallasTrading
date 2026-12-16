BEGIN;
SET LOCAL lock_timeout = '10s';
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS archived boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS catalogue_order numeric DEFAULT 1000;
COMMIT;
