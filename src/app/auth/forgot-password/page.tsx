"use client";
import Link from 'next/link';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/Button';
import { Mail, ArrowLeft, ArrowRight } from 'lucide-react';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState('');

    const handleReset = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus('loading');
        try {
            const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${typeof window !== 'undefined' ? window.location.origin : ''}/auth/update-password`,
            });
            if (error) throw error;
            setStatus('success');
            setMessage('Password reset link sent! Check your email.');
        } catch (err: any) {
            setStatus('error');
            setMessage(err.message || 'Failed to send reset link.');
        }
    };

    return (
        <div className="min-h-screen bg-transparent flex items-center justify-center p-4 relative overflow-hidden">
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-purple-600/10 rounded-full blur-[150px] pointer-events-none" />

            <div className="w-full max-w-md relative z-10">
                <Link href="/auth/login" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-white transition-colors mb-8">
                    <ArrowLeft className="w-4 h-4" /> Back to Login
                </Link>

                <div className="bg-[#111118] border border-white/5 rounded-2xl p-8">
                    <h1 className="text-2xl font-bold text-white mb-2">Reset Password</h1>
                    <p className="text-sm text-gray-500 mb-6">Enter your email address and we'll send you a link to reset your password.</p>

                    {status === 'success' && (
                        <div className="mb-6 p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-sm flex flex-col gap-2">
                            <span className="font-semibold text-green-300">Email Sent Successfully</span>
                            {message}
                            <p className="text-xs text-green-500/80 mt-1">Don't forget to check your Spam or Promotions folder.</p>
                        </div>
                    )}

                    {status === 'error' && (
                        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                            {message}
                        </div>
                    )}

                    <form onSubmit={handleReset} className="space-y-4">
                        <div>
                            <label className="text-sm text-gray-400 mb-1.5 block">Email address</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    placeholder="name@company.com"
                                    required
                                    className="w-full pl-10 pr-4 py-3 bg-transparent border border-white/5 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 transition-colors"
                                />
                            </div>
                        </div>
                        <Button type="submit" fullWidth size="lg" className="gap-2 mt-4" disabled={status === 'loading'}>
                            {status === 'loading' ? 'Sending...' : 'Send Reset Link'} <ArrowRight className="w-4 h-4" />
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
}
