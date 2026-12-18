-- Run against the Payload database with psql -v ON_ERROR_STOP=1.
BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS whatsapp_enabled boolean DEFAULT true,
  ADD COLUMN IF NOT EXISTS whatsapp_number varchar,
  ADD COLUMN IF NOT EXISTS whatsapp_message varchar;
SELECT whatsapp_enabled, whatsapp_number, whatsapp_message FROM site_settings LIMIT 0;
COMMIT;
