-- ============================================================
-- RentFlow Core Tables Migration
-- Run: npx supabase db push  OR paste into Supabase SQL editor
-- ============================================================

-- 1. Profiles (stores plan per user)
CREATE TABLE IF NOT EXISTS public.profiles (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id                UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    plan                    TEXT NOT NULL DEFAULT 'Free' CHECK (plan IN ('Free', 'Pro', 'Premium')),
    payout_linked           BOOLEAN DEFAULT FALSE,
    online_payments_enabled BOOLEAN DEFAULT FALSE,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage their own profile" ON public.profiles;
CREATE POLICY "Users manage their own profile"
    ON public.profiles FOR ALL
    USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
    INSERT INTO public.profiles (owner_id, plan) VALUES (NEW.id, 'Free') ON CONFLICT (owner_id) DO NOTHING;
    RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2. Properties
CREATE TABLE IF NOT EXISTS public.properties (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name        TEXT NOT NULL,
    address     TEXT,
    rent        TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage their own properties" ON public.properties;
CREATE POLICY "Users manage their own properties"
    ON public.properties FOR ALL
    USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

-- 3. Tenants
CREATE TABLE IF NOT EXISTS public.tenants (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id        UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    property_id     UUID REFERENCES public.properties(id) ON DELETE SET NULL,
    name            TEXT NOT NULL,
    email           TEXT,
    phone           TEXT,
    property        TEXT,
    rent_amount     INTEGER DEFAULT 0,
    due_date        TEXT DEFAULT '1',
    rent_status     TEXT DEFAULT 'Pending' CHECK (rent_status IN ('Paid', 'Pending', 'Late')),
    auto_pay        BOOLEAN DEFAULT FALSE,
    joined          TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage their own tenants" ON public.tenants;
CREATE POLICY "Users manage their own tenants"
    ON public.tenants FOR ALL
    USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

-- 4. Payments
CREATE TABLE IF NOT EXISTS public.payments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id        UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    tenant_id       UUID REFERENCES public.tenants(id) ON DELETE SET NULL,
    tenant          TEXT,
    property        TEXT,
    amount          TEXT,
    net_amount      TEXT,
    platform_fee    INTEGER DEFAULT 0,
    status          TEXT DEFAULT 'Paid',
    method          TEXT DEFAULT 'Direct',
    transaction_ref TEXT,
    date            TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage their own payments" ON public.payments;
CREATE POLICY "Users manage their own payments"
    ON public.payments FOR ALL
    USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
