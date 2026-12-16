ALTER TABLE public.users ADD COLUMN IF NOT EXISTS invitation_status varchar DEFAULT 'Active';
