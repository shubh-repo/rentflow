-- ============================================================
-- RentFlow Admin Command Center Schema Extensions
-- ============================================================

-- 1. Owners Table (Landlord Details)
CREATE TABLE IF NOT EXISTS public.owners (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    name TEXT,
    email TEXT,
    phone TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Support Tickets
CREATE TABLE IF NOT EXISTS public.support_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id),
    user_name TEXT,
    user_email TEXT,
    subject TEXT,
    message TEXT,
    status TEXT DEFAULT 'Open' CHECK (status IN ('Open', 'In Progress', 'Resolved', 'Closed')),
    priority TEXT DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. System Announcements (Broadcasts)
CREATE TABLE IF NOT EXISTS public.system_announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID REFERENCES auth.users(id),
    title TEXT,
    message TEXT,
    type TEXT DEFAULT 'announcement',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Subscription Payments (Revenue Tracking)
CREATE TABLE IF NOT EXISTS public.subscription_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID REFERENCES auth.users(id),
    plan TEXT,
    amount INTEGER,
    status TEXT DEFAULT 'Success',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Profile Enhancements
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_login TIMESTAMPTZ;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS engagement_status TEXT DEFAULT 'Active' CHECK (engagement_status IN ('Active', 'Inactive'));

-- 6. RLS Policies
ALTER TABLE public.owners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_payments ENABLE ROW LEVEL SECURITY;

-- Owners: Users manage own, Admins see all
DROP POLICY IF EXISTS "Users manage own owner info" ON public.owners;
CREATE POLICY "Users manage own owner info" ON public.owners FOR ALL USING (auth.uid() = owner_id);

-- Support: Users create/view own, Admins manage all
DROP POLICY IF EXISTS "Users view own tickets" ON public.support_tickets;
CREATE POLICY "Users view own tickets" ON public.support_tickets FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users create tickets" ON public.support_tickets;
CREATE POLICY "Users create tickets" ON public.support_tickets FOR INSERT WITH CHECK (auth.uid() = user_id);

-- System Announcements: All can read, Admins manage
DROP POLICY IF EXISTS "Public read announcements" ON public.system_announcements;
CREATE POLICY "Public read announcements" ON public.system_announcements FOR SELECT USING (true);

-- Admin Access for all tables
-- Assuming is_admin check logic exists
DO $$ 
BEGIN
    -- This is a placeholder for Admin check. 
    -- We'll use the profiles.is_admin column.
END $$;
