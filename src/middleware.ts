import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(req: NextRequest) {
    const res = NextResponse.next();
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return req.cookies.get(name)?.value;
                },
                set(name: string, value: string, options: any) {
                    req.cookies.set({ name, value, ...options });
                    res.cookies.set({ name, value, ...options });
                },
                remove(name: string, options: any) {
                    req.cookies.set({ name, value: '', ...options });
                    res.cookies.set({ name, value: '', ...options });
                },
            },
        }
    );

    const { data: { user } } = await supabase.auth.getUser();

    const path = req.nextUrl.pathname;

    // Admin Protection
    if (path.startsWith('/admin')) {
        if (!user) {
            return NextResponse.redirect(new URL('/auth/login', req.url));
        }
        
        // Fetch profile to check is_admin
        const { data: profile } = await supabase
            .from('profiles')
            .select('is_admin')
            .eq('id', user.id)
            .single();

        if (!profile?.is_admin && user.email !== 'scn1155@gmail.com') {
            return NextResponse.redirect(new URL('/dashboard', req.url));
        }
    }

    // Dashboard & Onboarding Protection
    if ((path.startsWith('/dashboard') || path.startsWith('/onboarding')) && !user) {
        return NextResponse.redirect(new URL('/auth/login', req.url));
    }

    return res;
}

export const config = {
    matcher: ['/admin/:path*', '/dashboard/:path*', '/onboarding/:path*', '/auth/:path*'],
};
