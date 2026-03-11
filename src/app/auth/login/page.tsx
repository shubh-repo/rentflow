"use client";
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/Button';
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        
        // Mock Login Bypass for Demo mode
        if (email === 'mockadmin@rentflow.com' && password === 'password123') {
            router.push('/onboarding/plans');
            return;
        }

        try {
            const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
            if (authError) throw authError;
            router.push('/onboarding/plans');
        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Invalid login credentials');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-transparent flex items-center justify-center p-4 relative overflow-hidden">
            {/* BG Glow */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-purple-600/10 rounded-full blur-[150px] pointer-events-none" />

            <div className="w-full max-w-md relative z-10">
                {/* Logo */}
                <div className="flex items-center justify-center gap-2.5 mb-8">
                    <div className="w-12 h-12 flex items-center justify-center">
                        <img src="/logo.png" alt="RentFlow Logo" className="w-full h-full object-contain drop-shadow-[0_0_12px_rgba(217,70,239,0.5)]" />
                    </div>
                    <span className="font-bold text-xl text-white">RentFlow</span>
                </div>

                {/* Card */}
                <div className="bg-[#111118] border border-white/5 rounded-2xl p-8">
                    <h1 className="text-2xl font-bold text-white text-center mb-2">Welcome Back</h1>
                    <p className="text-sm text-gray-500 text-center mb-6">Login to manage your properties and rent payments.</p>

                    {error && <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>}

                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <label className="text-sm text-gray-400 mb-1.5 block">Email address</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@company.com" required
                                    className="w-full pl-10 pr-4 py-3 bg-transparent border border-white/5 rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 transition-colors" />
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
                                    className="w-full pl-10 pr-10 py-3 bg-transparent border border-white/5 rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 transition-colors" />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                        <Button type="submit" fullWidth size="lg" className="gap-2 mt-2" disabled={loading}>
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
