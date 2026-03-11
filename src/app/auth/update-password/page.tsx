"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/Button';
import { Lock, Eye, EyeOff, CheckCircle2 } from 'lucide-react';

export default function UpdatePasswordPage() {
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState('');
    const router = useRouter();

    useEffect(() => {
        // Intercept hash fragment from redirect
        supabase.auth.onAuthStateChange(async (event, session) => {
            if (event == "PASSWORD_RECOVERY") {
                setStatus('idle');
            }
        });
    }, []);

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus('loading');
        try {
            const { error } = await supabase.auth.updateUser({ password: password });
            if (error) throw error;
            setStatus('success');
            setMessage('Your password has been securely updated.');
            setTimeout(() => {
                router.push('/dashboard');
            }, 3000);
        } catch (err: any) {
            setStatus('error');
            setMessage(err.message || 'Failed to update password.');
        }
    };

    if (status === 'success') {
        return (
            <div className="min-h-screen bg-transparent flex items-center justify-center p-4">
                <div className="bg-[#111118] border border-white/5 rounded-2xl p-8 text-center max-w-sm w-full animate-in fade-in zoom-in duration-300">
                    <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-6">
                        <CheckCircle2 className="w-8 h-8 text-green-400" />
                    </div>
                    <h2 className="text-xl font-bold text-white mb-2">Password Updated</h2>
                    <p className="text-sm text-gray-400 mb-6">{message}</p>
                    <p className="text-xs text-gray-500 animate-pulse">Redirecting to dashboard...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-transparent flex items-center justify-center p-4 relative overflow-hidden">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[150px] pointer-events-none" />

            <div className="w-full max-w-md relative z-10">
                <div className="bg-[#111118] border border-white/5 rounded-2xl p-8 shadow-2xl">
                    <h1 className="text-2xl font-bold text-white mb-2">Create New Password</h1>
                    <p className="text-sm text-gray-500 mb-6">Your identity has been verified. Please enter your new secure password below.</p>

                    {status === 'error' && (
                        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                            {message}
                        </div>
                    )}

                    <form onSubmit={handleUpdate} className="space-y-4">
                        <div>
                            <label className="text-sm text-gray-400 mb-1.5 block">New Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    required
                                    minLength={6}
                                    className="w-full pl-10 pr-10 py-3 bg-transparent border border-white/5 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 transition-colors"
                                />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                            <p className="text-xs text-gray-600 mt-2">Must be at least 6 characters long.</p>
                        </div>
                        <Button type="submit" fullWidth size="lg" className="mt-4" disabled={status === 'loading'}>
                            {status === 'loading' ? 'Updating...' : 'Secure My Account'}
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
}
