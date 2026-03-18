"use client";
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/Button';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, ShieldCheck, Timer, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

export default function SignupPage() {
    const [step, setStep] = useState<'details' | 'otp'>('details');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [timer, setTimer] = useState(600); // 10 minutes in seconds
    const [isResending, setIsResending] = useState(false);
    const router = useRouter();

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        if (params.get('step') === 'otp' && params.get('email')) {
            setEmail(params.get('email') as string);
            setStep('otp');
        }
    }, []);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (step === 'otp' && timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [step, timer]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handleGoogleSignup = async () => {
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
            toast.error(err.message || "Google signup failed", { id: 'auth-loading' });
            setLoading(false);
        }
    };

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const { data, error: authError } = await supabase.auth.signUp({ 
                email, 
                password,
                options: {
                    data: { full_name: name, phone: phone }
                }
            });
            if (authError) throw authError;

            if (data.user) {
                // Pre-insert into owners table
                await supabase.from('owners').insert({ 
                    id: data.user.id, 
                    name, 
                    email, 
                    phone 
                });
                
                toast.success('Verification code sent to your email!');
                setStep('otp');
                setTimer(600); // Reset timer
            }
        } catch (err: any) {
            console.error(err);
            const msg = err.message || 'Failed to create account';
            setError(msg);
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        if (otp.length !== 6) {
            toast.error('Please enter a valid 6-digit OTP');
            return;
        }

        setError('');
        setLoading(true);

        const searchParams = new URLSearchParams(window.location.search);
        const plan = searchParams.get('plan');
        const redirectPath = plan ? `/onboarding/plans?plan=${plan}` : '/onboarding/plans';

        try {
            const { data, error: verifyError } = await supabase.auth.verifyOtp({
                email,
                token: otp,
                type: 'signup'
            });

            if (verifyError) throw verifyError;

            toast.success('Email verified successfully!');
            window.location.href = redirectPath;
        } catch (err: any) {
            console.error(err);
            const msg = err.message || 'Invalid or expired OTP';
            setError(msg);
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    const handleResendOtp = async () => {
        if (timer > 540) { // Limit resend to once every minute
            toast.error('Please wait a moment before resending');
            return;
        }

        setIsResending(true);
        try {
            const { error: resendError } = await supabase.auth.resend({
                email,
                type: 'signup'
            });
            if (resendError) throw resendError;
            
            toast.success('New OTP sent!');
            setTimer(600);
        } catch (err: any) {
            toast.error(err.message || 'Failed to resend OTP');
        } finally {
            setIsResending(false);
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

                <div className="bg-[#111118]/80 backdrop-blur-xl border border-white/5 rounded-2xl p-8 shadow-2xl">
                    {step === 'details' ? (
                        <>
                            <h1 className="text-2xl font-bold text-white text-center mb-2">Create Account</h1>
                            <p className="text-sm text-gray-400 text-center mb-6">Start automating your rent collection today.</p>
                            
                            {error && <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm italic">{error}</div>}
                            
                            {/* Google Signup */}
                            <button 
                                onClick={handleGoogleSignup}
                                disabled={loading}
                                className="w-full py-3 px-4 bg-white text-black font-semibold rounded-xl flex items-center justify-center gap-3 hover:bg-gray-100 transition-all active:scale-[0.98] mb-6 shadow-[0_0_20px_rgba(255,255,255,0.1)]"
                            >
                                <svg className="w-5 h-5" viewBox="0 0 24 24">
                                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                                </svg>
                                Continue with Google
                            </button>

                            <div className="relative mb-6">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-white/5"></div>
                                </div>
                                <div className="relative flex justify-center text-xs uppercase">
                                    <span className="bg-[#111118] px-2 text-gray-500">Or sign up with email</span>
                                </div>
                            </div>

                            <form onSubmit={handleSignup} className="space-y-4">
                                <div>
                                    <label className="text-sm text-gray-400 mb-1.5 block">Full Name</label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                        <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="John Doe" required
                                            className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 transition-all" />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm text-gray-400 mb-1.5 block">Email address</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                        <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@company.com" required
                                            className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 transition-all" />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm text-gray-400 mb-1.5 block">Phone Number</label>
                                    <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 9876543210"
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 transition-all" />
                                </div>
                                <div>
                                    <label className="text-sm text-gray-400 mb-1.5 block">Password</label>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                        <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Min 6 characters" required minLength={6}
                                            className="w-full pl-10 pr-10 py-3 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 transition-all" />
                                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors">
                                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>
                                <Button type="submit" fullWidth size="lg" className="gap-2 mt-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:opacity-90 border-0" disabled={loading}>
                                    {loading ? 'Creating...' : 'Create Account'} <ArrowRight className="w-4 h-4" />
                                </Button>
                            </form>
                        </>
                    ) : (
                        <>
                            <div className="flex justify-center mb-4">
                                <div className="p-3 bg-purple-500/20 rounded-full">
                                    <ShieldCheck className="w-8 h-8 text-purple-400" />
                                </div>
                            </div>
                            <h1 className="text-2xl font-bold text-white text-center mb-2">Verify Email</h1>
                            <p className="text-sm text-gray-400 text-center mb-8">
                                Enter the 6-digit code sent to <br/>
                                <span className="text-white font-medium">{email}</span>
                            </p>

                            {error && <div className="mb-6 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">{error}</div>}

                            <form onSubmit={handleVerifyOtp} className="space-y-6">
                                <div>
                                    <input 
                                        type="text" 
                                        maxLength={6} 
                                        value={otp} 
                                        onChange={e => setOtp(e.target.value.replace(/\D/g, ''))} 
                                        placeholder="000000"
                                        className="w-full text-center text-3xl tracking-[0.5em] font-bold py-4 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-purple-500 transition-all placeholder:opacity-20"
                                        required
                                    />
                                </div>

                                <div className="flex items-center justify-between text-xs">
                                    <div className="flex items-center gap-1.5 text-gray-500">
                                        <Timer className="w-3.5 h-3.5" />
                                        <span>Expires in: <span className={timer < 60 ? 'text-red-400' : 'text-gray-300'}>{formatTime(timer)}</span></span>
                                    </div>
                                    <button 
                                        type="button" 
                                        onClick={handleResendOtp}
                                        disabled={isResending || timer > 540}
                                        className="text-purple-400 hover:text-purple-300 flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <RefreshCw className={`w-3 h-3 ${isResending ? 'animate-spin' : ''}`} />
                                        Resend Code
                                    </button>
                                </div>

                                <Button type="submit" fullWidth size="lg" className="bg-gradient-to-r from-purple-600 to-pink-600 hover:opacity-90 border-0" disabled={loading || otp.length !== 6}>
                                    {loading ? 'Verifying...' : 'Verify & Continue'}
                                </Button>

                                <button 
                                    type="button" 
                                    onClick={() => setStep('details')}
                                    className="w-full text-sm text-gray-500 hover:text-gray-400 transition-colors"
                                >
                                    Change Email Address
                                </button>
                            </form>
                        </>
                    )}
                </div>

                <p className="text-center text-sm text-gray-500 mt-6">
                    Already have an account? <Link href="/auth/login" className="text-purple-400 hover:text-purple-300 font-medium">Log in</Link>
                </p>
            </div>
        </div>
    );
}
