-- Global System Configuration
CREATE TABLE IF NOT EXISTS public.system_config (
    id                TEXT PRIMARY KEY DEFAULT 'global',
    autopay_fee       INTEGER DEFAULT 29,
    payment_link_fee  INTEGER DEFAULT 9,
    maintenance_mode  BOOLEAN DEFAULT FALSE,
    updated_at        TIMESTAMPTZ DEFAULT NOW()
);

-- Insert initial values if not exists
INSERT INTO public.system_config (id, autopay_fee, payment_link_fee, maintenance_mode)
VALUES ('global', 29, 9, FALSE)
ON CONFLICT (id) DO NOTHING;

-- Update Profiles for Admin and Blocking
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_blocked BOOLEAN DEFAULT FALSE;

-- RLS for system_config (Admin only write, everyone read)
ALTER TABLE public.system_config ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read access for config" ON public.system_config;
CREATE POLICY "Public read access for config" ON public.system_config FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins manage config" ON public.system_config;
CREATE POLICY "Admins manage config" ON public.system_config FOR ALL 
USING (auth.uid() IN (SELECT owner_id FROM public.profiles WHERE is_admin = true));
