-- ============================================================
-- RentFlow Multi-Category & Billing Schema Extensions
-- ============================================================

-- 1. Add property_type to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS property_type TEXT DEFAULT 'home' CHECK (property_type IN ('home', 'hostel_pg', 'commercial'));

-- 2. Update tenants table with billing fields
ALTER TABLE public.tenants ADD COLUMN IF NOT EXISTS billing_start_date DATE;
ALTER TABLE public.tenants ADD COLUMN IF NOT EXISTS security_deposit NUMERIC DEFAULT 0;
ALTER TABLE public.tenants ADD COLUMN IF NOT EXISTS paid_until DATE;
ALTER TABLE public.tenants ADD COLUMN IF NOT EXISTS current_balance NUMERIC DEFAULT 0;

-- 3. Create utility_readings table
CREATE TABLE IF NOT EXISTS public.utility_readings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE,
    property_id UUID REFERENCES public.properties(id) ON DELETE SET NULL,
    prev_reading NUMERIC NOT NULL DEFAULT 0,
    curr_reading NUMERIC NOT NULL DEFAULT 0,
    rate_per_unit NUMERIC NOT NULL DEFAULT 8,
    total_amount NUMERIC GENERATED ALWAYS AS ((curr_reading - prev_reading) * rate_per_unit) STORED,
    billing_month TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.utility_readings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage own utility readings" ON public.utility_readings;
CREATE POLICY "Users manage own utility readings" ON public.utility_readings FOR ALL
    USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
