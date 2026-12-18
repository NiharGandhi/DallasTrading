\if :{?super_email}
\else
  \prompt 'Existing Super Admin email: ' super_email
\endif
BEGIN;
SET LOCAL lock_timeout='10s';
LOCK TABLE public.users IN SHARE ROW EXCLUSIVE MODE;
DO $$ BEGIN
  CREATE TYPE public.enum_users_role AS ENUM ('editor','admin','super-admin');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS role public.enum_users_role NOT NULL DEFAULT 'editor';
SELECT set_config('dallas.bootstrap_email', lower(trim(:'super_email')), true) AS bootstrap_value \gset
\unset bootstrap_value
\unset super_email
DO $$
DECLARE target integer;
BEGIN
  SELECT id INTO STRICT target FROM public.users
    WHERE lower(email)=current_setting('dallas.bootstrap_email') AND invitation_status IS DISTINCT FROM 'Pending';
  IF NOT EXISTS (SELECT FROM public.users WHERE role='super-admin') THEN
    UPDATE public.users SET role='super-admin' WHERE id=target;
  ELSIF NOT EXISTS (SELECT FROM public.users WHERE id=target AND role='super-admin') THEN
    RAISE EXCEPTION 'Already initialized. Use the existing Super Admin to assign roles.';
  END IF;
END $$;

-- Serialize simultaneous removals so two administrators cannot remove each other.
CREATE OR REPLACE FUNCTION public.dallas_guard_super() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.role='super-admin' AND (TG_OP='DELETE' OR NEW.role IS DISTINCT FROM OLD.role) THEN
    PERFORM pg_advisory_xact_lock(9713635500);
    IF NOT EXISTS (SELECT FROM public.users WHERE role='super-admin' AND id<>OLD.id AND invitation_status IS DISTINCT FROM 'Pending') THEN
      RAISE EXCEPTION 'At least one active Super Admin must remain';
    END IF;
  END IF;
  IF TG_OP='DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS dallas_guard_super ON public.users;
CREATE TRIGGER dallas_guard_super BEFORE DELETE OR UPDATE OF role ON public.users
FOR EACH ROW EXECUTE FUNCTION public.dallas_guard_super();
COMMIT;
