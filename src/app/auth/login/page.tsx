"use client";
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/Button';
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/lib/AuthContext';
import { useEffect, useRef } from 'react';

export default function LoginPage() {
    const { user, loading: authLoading } = useAuth();
    const hasRedirected = useRef(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    useEffect(() => {
        if (!authLoading && user && !hasRedirected.current) {
            hasRedirected.current = true;
            setLoading(false);
            if (user.email === 'scn1155@gmail.com') {
                router.push('/admin');
            } else {
                router.push('/dashboard');
            }
        }
    }, [user, authLoading, router]);

    const handleGoogleLogin = async () => {
        try {
            setLoading(true);
            toast.loading("Opening Google Sign-in...", { id: 'auth-loading' });
            
            const searchParams = new URLSearchParams(window.location.search);
            const plan = searchParams.get('plan');
            const next = plan ? `/onboarding/plans?plan=${plan}` : '/dashboard';
            const redirectUrl = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: redirectUrl,
                }
            });
            if (error) throw error;
        } catch (err: any) {
            console.error("Google Auth Error:", err);
            toast.error(err.message || "Google login failed", { id: 'auth-loading' });
        } finally {
            setLoading(false);
        }
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        
        const searchParams = new URLSearchParams(window.location.search);
        const plan = searchParams.get('plan');

        try {
            const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password });
            
            if (authError) {
                if (authError.message.includes("Email not confirmed")) {
                    toast.error("Email not confirmed. Redirecting to verification...", { duration: 4000 });
                    setTimeout(() => {
                        window.location.href = `/auth/signup?step=otp&email=${encodeURIComponent(email)}`;
                    }, 2000);
                    return;
                }
                throw authError;
            }
            
            toast.success('Logged in successfully!');

            if (data.user?.email === 'scn1155@gmail.com') {
                window.location.href = '/admin';
                return;
            }

            // Check if user has completed onboarding (has a profile with property_type set)
            const { data: profile } = await supabase
                .from('profiles')
                .select('property_type, plan')
                .eq('id', data.user!.id)
                .maybeSingle();

            // New user or no profile → onboarding
            if (!profile || !profile.property_type) {
                window.location.href = plan ? `/onboarding/plans?plan=${plan}` : '/onboarding/property-type';
            } else {
                // Returning user → dashboard (or plan-specific onboarding if plan param given)
                window.location.href = plan ? `/onboarding/plans?plan=${plan}` : '/dashboard';
            }
        } catch (err: any) {
            console.error(err);
            const msg = err.message || 'Invalid login credentials';
            setError(msg);
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-transparent flex items-center justify-center p-4 relative overflow-hidden">
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-purple-600/10 rounded-full blur-[150px] pointer-events-none" />

            <div className="w-full max-w-md relative z-10">
                <div className="flex items-center justify-center gap-2.5 mb-8">
                    <img src="/logo.png" alt="RentFlow Logo" className="h-16 w-auto object-contain logo-glow-pulse" />
                    <span className="font-bold text-2xl text-white tracking-tight">RentFlow</span>
                </div>

                <div className="bg-[#111118]/80 backdrop-blur-xl border border-white/5 rounded-2xl p-8 shadow-2xl relative">
                    <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent rounded-2xl pointer-events-none" />
                    
                    <h1 className="text-2xl font-bold text-white text-center mb-2">Welcome Back</h1>
                    <p className="text-sm text-gray-500 text-center mb-8">Access your RentFlow dashboard</p>

                    {error && (
                        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-start gap-3 animate-in slide-in-from-top-2 duration-300">
                            <div className="w-5 h-5 rounded-full bg-red-500/20 flex items-center justify-center shrink-0 mt-0.5">
                                <span className="text-xs font-bold">!</span>
                            </div>
                            <p>{error}</p>
                        </div>
                    )}

                    {/* Google Login */}
                    <button 
                        onClick={handleGoogleLogin}
                        disabled={loading}
                        className={`w-full py-3 px-4 bg-white text-black font-semibold rounded-xl flex items-center justify-center gap-3 transition-all active:scale-[0.98] mb-6 shadow-[0_0_20px_rgba(255,255,255,0.1)] ${loading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-gray-100'}`}
                    >
                        {loading ? (
                            <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                        ) : (
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                            </svg>
                        )}
                        {loading ? 'Connecting to Google...' : 'Continue with Google'}
                    </button>

                    <div className="relative mb-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-white/5"></div>
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-[#111118] px-2 text-gray-500">Or sign in with email</span>
                        </div>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <label className="text-sm text-gray-400 mb-1.5 block">Email address</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@company.com" required
                                    className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 transition-colors" />
                            </div>
                        </div>
                        <div>
                            <div className="flex justify-between mb-1.5">
                                <label className="text-sm text-gray-400">Password</label>
                                <Link href="/auth/forgot-password" className="text-xs text-purple-400 hover:text-purple-300">Forgot Password?</Link>
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required
                                    className="w-full pl-10 pr-10 py-3 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 transition-colors" />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                        <Button type="submit" fullWidth size="lg" className="gap-2 mt-2 bg-gradient-to-r from-purple-600 to-indigo-600 border-0 shadow-lg hover:shadow-purple-500/20" disabled={loading}>
                            {loading ? 'Logging in...' : 'Login'} <ArrowRight className="w-4 h-4" />
                        </Button>
                    </form>
                </div>

                <p className="text-center text-sm text-gray-500 mt-6">
                    Don&apos;t have an account? <Link href="/auth/signup" className="text-purple-400 hover:text-purple-300 font-medium">Create Account</Link>
                </p>
            </div>
        </div>
    );
}
