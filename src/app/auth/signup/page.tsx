"use client";
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/Button';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight } from 'lucide-react';

export default function SignupPage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [phone, setPhone] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const { data, error: authError } = await supabase.auth.signUp({ email, password });
            if (authError) throw authError;
            if (data.user) {
                await supabase.from('owners').insert({ id: data.user.id, name, email, phone });
            }
            router.push('/onboarding/plans');
        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Failed to create account');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-transparent flex items-center justify-center p-4 relative overflow-hidden">
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-purple-600/10 rounded-full blur-[150px] pointer-events-none" />
            <div className="w-full max-w-md relative z-10">
                <div className="flex items-center justify-center gap-2.5 mb-8">
                    <div className="w-12 h-12 flex items-center justify-center">
                        <img src="/logo.png" alt="RentFlow Logo" className="w-full h-full object-contain drop-shadow-[0_0_12px_rgba(217,70,239,0.5)]" />
                    </div>
                    <span className="font-bold text-xl text-white">RentFlow</span>
                </div>
                <div className="bg-[#111118] border border-white/5 rounded-2xl p-8">
                    <h1 className="text-2xl font-bold text-white text-center mb-2">Create Account</h1>
                    <p className="text-sm text-gray-500 text-center mb-6">Start automating your rent collection today.</p>
                    {error && <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>}
                    <form onSubmit={handleSignup} className="space-y-4">
                        <div>
                            <label className="text-sm text-gray-400 mb-1.5 block">Full Name</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="John Doe" required
                                    className="w-full pl-10 pr-4 py-3 bg-transparent border border-white/5 rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 transition-colors" />
                            </div>
                        </div>
                        <div>
                            <label className="text-sm text-gray-400 mb-1.5 block">Email address</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@company.com" required
                                    className="w-full pl-10 pr-4 py-3 bg-transparent border border-white/5 rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 transition-colors" />
                            </div>
                        </div>
                        <div>
                            <label className="text-sm text-gray-400 mb-1.5 block">Phone Number</label>
                            <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 9876543210"
                                className="w-full px-4 py-3 bg-transparent border border-white/5 rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 transition-colors" />
                        </div>
                        <div>
                            <label className="text-sm text-gray-400 mb-1.5 block">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Min 6 characters" required minLength={6}
                                    className="w-full pl-10 pr-10 py-3 bg-transparent border border-white/5 rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 transition-colors" />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                        <Button type="submit" fullWidth size="lg" className="gap-2 mt-2" disabled={loading}>
                            {loading ? 'Creating...' : 'Create Account'} <ArrowRight className="w-4 h-4" />
                        </Button>
                    </form>
                </div>
                <p className="text-center text-sm text-gray-500 mt-6">
                    Already have an account? <Link href="/auth/login" className="text-purple-400 hover:text-purple-300 font-medium">Log in</Link>
                </p>
            </div>
        </div>
    );
}
