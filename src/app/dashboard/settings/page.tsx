"use client";
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/lib/AuthContext';
import { useMock } from '@/lib/MockContext';
import { supabase } from '@/lib/supabase';
import { User, Mail, Phone, Shield, Bell as BellIcon, CreditCard, Banknote, Zap, ArrowRight, CheckCircle2, X } from 'lucide-react';

export default function SettingsPage() {
    const { user } = useAuth();
    const { isOnlinePaymentsEnabled, toggleOnlinePayments, isPayoutLinked, setIsPayoutLinked, triggerAutomations } = useMock();
    const inputClass = "w-full px-4 py-3 bg-transparent border border-white/5 rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 transition-colors";

    // States for inputs to make them editable
    const [profile, setProfile] = useState({ 
        name: user?.user_metadata?.full_name || user?.user_metadata?.name || 'Owner', 
        email: user?.email || '', 
        phone: user?.user_metadata?.phone || '+91' 
    });
    const [isSaving, setIsSaving] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const { updateProfileSetting } = useMock();

    const handleSaveProfile = async () => {
        if (!currentPassword) {
            toast.error("Please confirm your current password to save changes.");
            return;
        }
        
        setIsSaving(true);
        try {
            // Verify password using native auth method
            const { error: authError } = await supabase.auth.signInWithPassword({ 
                email: user?.email || '', 
                password: currentPassword 
            });
            
            if (authError) throw new Error("Invalid current password");

            // Update owner name and phone in Supabase via MockContext helper or directly
            await supabase.from('owners').upsert({
                id: user?.id,
                name: profile.name,
                phone: profile.phone,
                email: profile.email
            });
            toast.success("Profile updated successfully!");
            setCurrentPassword(''); // Clear the password after successful save
        } catch (err: any) {
            toast.error(err.message || "Failed to update profile.");
        } finally {
            setIsSaving(false);
        }
    };
    const [payout, setPayout] = useState({ holderName: '', accountNo: '', confirmAccountNo: '', ifsc: '', phone: '', upiStr: '' });
    const [payoutStatus, setPayoutStatus] = useState({ isLinked: false, error: '', successMessage: '' });
    const [payoutStep, setPayoutStep] = useState(1);
    const [passwordResetStatus, setPasswordResetStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

    const handleSavePayout = () => {
        setPayoutStatus({ isLinked: false, error: '', successMessage: '' });
        setIsPayoutLinked(false);

        // Basic Validation
        if (!payout.holderName || !payout.accountNo || !payout.confirmAccountNo || !payout.ifsc || !payout.phone) {
            setPayoutStatus(prev => ({ ...prev, error: 'All required fields (*) must be filled.' }));
            return;
        }

        if (payout.accountNo !== payout.confirmAccountNo) {
            setPayoutStatus(prev => ({ ...prev, error: 'Bank Account Numbers do not match.' }));
            return;
        }

        const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
        if (!ifscRegex.test(payout.ifsc)) {
            setPayoutStatus(prev => ({ ...prev, error: 'Invalid IFSC Code format.' }));
            return;
        }

        // Success
        setPayoutStatus({ isLinked: true, error: '', successMessage: 'Payout account successfully linked.' });
        setIsPayoutLinked(true);
    };

    const handleSendPasswordReset = async () => {
        setPasswordResetStatus('loading');
        try {
            const { error } = await supabase.auth.resetPasswordForEmail(user?.email || '', {
                redirectTo: `${typeof window !== 'undefined' ? window.location.origin : ''}/auth/update-password`,
            });
            if (error) throw error;
            setPasswordResetStatus('success');
            setTimeout(() => setPasswordResetStatus('idle'), 5000);
        } catch (error) {
            setPasswordResetStatus('error');
            setTimeout(() => setPasswordResetStatus('idle'), 5000);
        }
    };

    return (
        <div className="max-w-3xl">
            <h1 className="text-2xl font-bold text-white mb-2">Settings</h1>
            <p className="text-sm text-gray-500 mb-8">Manage your account and preferences</p>

            <div className="space-y-6">
                {/* Profile Section */}
                <div className="glass-card border-white/5 rounded-xl p-6">
                    <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><User className="w-5 h-5 text-purple-400" /> Profile</h2>
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div><label className="text-sm text-gray-400 mb-1.5 block">Full Name</label><input type="text" value={profile.name} onChange={e => setProfile({ ...profile, name: e.target.value })} className={inputClass} /></div>
                            <div><label className="text-sm text-gray-400 mb-1.5 block">Email</label><input type="email" value={profile.email} onChange={e => setProfile({ ...profile, email: e.target.value })} className={inputClass} /></div>
                        </div>
                        <div><label className="text-sm text-gray-400 mb-1.5 block">Phone</label><input type="tel" value={profile.phone} onChange={e => setProfile({ ...profile, phone: e.target.value })} className={inputClass} /></div>
                        
                        <div className="pt-4 border-t border-white/5 mt-4">
                            <label className="text-sm font-bold text-red-400 mb-1.5 block">Confirm Current Password *</label>
                            <p className="text-xs text-gray-500 mb-3">Required to apply changes to your profile details to prevent unauthorized modifications.</p>
                            <input 
                                type="password" 
                                value={currentPassword} 
                                onChange={e => setCurrentPassword(e.target.value)} 
                                placeholder="Enter your current password" 
                                className={inputClass} 
                            />
                        </div>

                        <Button size="md" onClick={handleSaveProfile} disabled={isSaving}>
                            {isSaving ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </div>
                </div>

                {/* Security */}
                <div className="glass-card border-white/5 rounded-xl p-6">
                    <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><Shield className="w-5 h-5 text-purple-400" /> Security</h2>
                    <div className="space-y-4">
                        <p className="text-sm text-gray-400 mb-4">You can request a password reset email to securely update your credentials.</p>

                        {passwordResetStatus === 'success' && <p className="text-sm font-medium text-green-400 mb-4 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">Password reset email sent successfully. Check your inbox.</p>}
                        {passwordResetStatus === 'error' && <p className="text-sm font-medium text-red-400 mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">Failed to send reset email.</p>}

                        <Button size="md" onClick={handleSendPasswordReset} disabled={passwordResetStatus === 'loading'}>
                            {passwordResetStatus === 'loading' ? 'Sending...' : 'Send Password Reset Email'}
                        </Button>
                    </div>
                </div>

                {/* Notifications */}
                <div className="glass-card border-white/5 rounded-xl p-6">
                    <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><BellIcon className="w-5 h-5 text-purple-400" /> Notification Preferences</h2>
                    <div className="space-y-4">
                        {[
                            { label: "Payment received", desc: "Get notified when a tenant pays rent" },
                            { label: "Payment overdue", desc: "Get notified when a payment is overdue" },
                            { label: "Monthly summary", desc: "Receive a monthly income summary email" },
                        ].map((n, i) => (
                            <div key={i} className="flex items-center justify-between py-2">
                                <div><p className="text-sm text-gray-200">{n.label}</p><p className="text-xs text-gray-500">{n.desc}</p></div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" defaultChecked className="sr-only peer" />
                                    <div className="w-9 h-5 bg-[#26263A] peer-checked:bg-purple-600 peer-focus:ring-0 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all" />
                                </label>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Automations Tool */}
                <div className="glass-card border-white/5 rounded-xl p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-[50px] pointer-events-none" />
                    <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2 relative z-10"><Zap className="w-5 h-5 text-blue-400" /> Dispatch Automations</h2>
                    <p className="text-sm text-gray-400 mb-6 relative z-10">Manually trigger the system to send rent reminders to all tenants. Used for demonstration purposes.</p>
                    <div className="relative z-10">
                        <Button 
                            onClick={async () => {
                                const btn = document.getElementById('automation-btn') as HTMLButtonElement;
                                const originalText = btn.innerHTML;
                                btn.innerHTML = '<div class="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>';
                                btn.disabled = true;
                                const res = await triggerAutomations();
                                btn.innerHTML = `Sent ${res.sent} reminders ✅`;
                                setTimeout(() => {
                                    btn.innerHTML = originalText;
                                    btn.disabled = false;
                                }, 3000);
                            }}
                            id="automation-btn"
                            className="bg-blue-600 hover:bg-blue-500 text-white min-w-[150px] flex justify-center"
                        >
                            Trigger All Reminders
                        </Button>
                    </div>
                </div>

                {/* Online Payments Settings */}
                <div className="glass-card border-white/5 rounded-xl p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-fuchsia-500/10 rounded-full blur-[50px] pointer-events-none" />

                    <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2 relative z-10"><Zap className="w-5 h-5 text-fuchsia-400" /> Platform Features</h2>

                    <div className="relative z-10 bg-white/[0.02] border border-white/5 rounded-xl p-4 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-white mb-1">Enable Online Payments (Razorpay)</p>
                            <p className="text-xs text-gray-400 max-w-md leading-relaxed">Let tenants pay online via UPI, Cards, and NetBanking. Enables Automated Rent Collection (AutoPay).</p>
                            <p className="text-xs font-semibold text-fuchsia-400 mt-2 bg-fuchsia-500/10 inline-block px-2 py-1 rounded">Online payments may include payment gateway charges and platform service fees.</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                                type="checkbox" 
                                checked={isOnlinePaymentsEnabled} 
                                onChange={() => {
                                    if (!isOnlinePaymentsEnabled && !isPayoutLinked) {
                                        alert("Please link and save your Payout Details first before enabling Online Payments.");
                                        return;
                                    }
                                    toggleOnlinePayments();
                                }} 
                                className="sr-only peer" 
                            />
                            <div className="w-11 h-6 bg-[#26263A] peer-checked:bg-purple-600 peer-focus:ring-0 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all" />
                        </label>
                    </div>
                </div>

                {/* Payout Settings (Multi-steb Flow) */}
                <div className="glass-card border-white/5 rounded-2xl p-6 relative overflow-hidden shadow-2xl">
                    <div className="absolute top-0 right-0 w-40 h-40 bg-green-500/10 rounded-full blur-[60px] pointer-events-none" />
                    
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 relative z-10">
                        <div>
                            <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
                                <Banknote className="w-5 h-5 text-green-400" />
                                {isPayoutLinked ? 'Bank Account Connected' : 'Connect Bank Account'}
                            </h2>
                            <p className="text-xs text-gray-500 mt-1">Required to enable automated rent collection & online payments.</p>
                        </div>
                        {isPayoutLinked && (
                            <div className="bg-green-500/10 text-green-400 border border-green-500/30 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-2 shadow-[0_0_15px_rgba(34,197,94,0.15)] bg-white/5">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" /> Active
                            </div>
                        )}
                    </div>

                    {!isPayoutLinked ? (
                        <div className="space-y-6 relative z-10">
                            {/* Steps Indicator */}
                            <div className="flex items-center gap-2 mb-8">
                                {[1, 2, 3].map((stepNum) => (
                                    <div key={stepNum} className="flex items-center gap-2">
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs transition-all duration-500 ${payoutStep >= stepNum ? 'bg-green-600 text-white shadow-[0_0_15px_rgba(34,197,94,0.4)]' : 'bg-white/5 text-gray-600 border border-white/5'}`}>
                                            {stepNum}
                                        </div>
                                        {stepNum < 3 && <div className={`w-8 h-[2px] rounded-full transition-all duration-700 ${payoutStep > stepNum ? 'bg-green-600' : 'bg-white/10'}`} />}
                                    </div>
                                ))}
                            </div>

                            {/* Step Content */}
                            <div className="min-h-[220px] animate-in slide-in-from-right-4 fade-in duration-500">
                                {payoutStep === 1 && (
                                    <div className="space-y-4">
                                        <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-5 space-y-4">
                                            <div className="flex items-start gap-3">
                                                <div className="p-2 bg-blue-500/10 rounded-lg"><Zap className="w-4 h-4 text-blue-400" /></div>
                                                <div>
                                                    <p className="text-sm font-bold text-white mb-1">Direct Settlement</p>
                                                    <p className="text-xs text-gray-500 leading-relaxed">Rent paid by tenants goes directly to your bank account via Razorpay Smart Collect.</p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3">
                                                <div className="p-2 bg-purple-500/10 rounded-lg"><Shield className="w-4 h-4 text-purple-400" /></div>
                                                <div>
                                                    <p className="text-sm font-bold text-white mb-1">Encrypted & Secure</p>
                                                    <p className="text-xs text-gray-500 leading-relaxed">Your data is never shared with tenants and is handled securely using banking standards.</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {payoutStep === 2 && (
                                    <div className="space-y-4">
                                        <div className="space-y-4">
                                            <div>
                                                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1 mb-2 block">Account Holder Name *</label>
                                                <input 
                                                    type="text" 
                                                    value={payout.holderName} 
                                                    onChange={e => setPayout({ ...payout, holderName: e.target.value })} 
                                                    placeholder="Exactly as per Bank Records" 
                                                    className={inputClass} 
                                                />
                                            </div>
                                            <div className="grid sm:grid-cols-2 gap-4">
                                                <div>
                                                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1 mb-2 block">Account Number *</label>
                                                    <input 
                                                        type="password" 
                                                        value={payout.accountNo} 
                                                        onChange={e => setPayout({ ...payout, accountNo: e.target.value })} 
                                                        placeholder="Account Number" 
                                                        className={inputClass} 
                                                    />
                                                </div>
                                                <div>
                                                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1 mb-2 block">Confirm Account Number *</label>
                                                    <input 
                                                        type="password" 
                                                        value={payout.confirmAccountNo} 
                                                        onChange={e => setPayout({ ...payout, confirmAccountNo: e.target.value })} 
                                                        placeholder="Repeat Account Number" 
                                                        className={inputClass} 
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {payoutStep === 3 && (
                                    <div className="space-y-4">
                                        {payoutStatus.error && (
                                            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold flex items-center gap-2">
                                                <X className="w-4 h-4" /> {payoutStatus.error}
                                            </div>
                                        )}
                                        <div className="grid sm:grid-cols-2 gap-4">
                                            <div>
                                                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1 mb-2 block">Bank IFSC Code *</label>
                                                <input 
                                                    type="text" 
                                                    value={payout.ifsc} 
                                                    onChange={e => setPayout({ ...payout, ifsc: e.target.value.toUpperCase() })} 
                                                    placeholder="HDFC0001234" 
                                                    className={inputClass + " font-mono tracking-widest"} 
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1 mb-2 block">Verification Phone *</label>
                                                <input 
                                                    type="tel" 
                                                    value={payout.phone} 
                                                    onChange={e => setPayout({ ...payout, phone: e.target.value })} 
                                                    placeholder="+91" 
                                                    className={inputClass} 
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1 mb-2 block">UPI ID (Highly Recommended)</label>
                                            <input 
                                                type="text" 
                                                value={payout.upiStr} 
                                                onChange={e => setPayout({ ...payout, upiStr: e.target.value })} 
                                                placeholder="yourname@bank" 
                                                className={inputClass} 
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Actions */}
                            <div className="flex items-center justify-between pt-4 border-t border-white/5">
                                {payoutStep > 1 ? (
                                    <button onClick={() => setPayoutStep(payoutStep - 1)} className="text-sm font-bold text-gray-500 hover:text-white transition-colors">Previous</button>
                                ) : <div />}
                                
                                {payoutStep < 3 ? (
                                    <Button size="lg" onClick={() => {
                                        if (payoutStep === 2 && (!payout.holderName || !payout.accountNo)) {
                                            alert("Please fill required fields.");
                                            return;
                                        }
                                        setPayoutStep(payoutStep + 1);
                                    }}>
                                        Continue <ArrowRight className="w-4 h-4 ml-2" />
                                    </Button>
                                ) : (
                                    <Button size="lg" className="bg-green-600 hover:bg-green-500 shadow-[0_0_20px_rgba(34,197,94,0.3)]" onClick={handleSavePayout}>
                                        Verify & Save Details
                                    </Button>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="relative z-10 animate-in zoom-in-95 duration-500">
                             <div className="bg-green-500/5 border border-green-500/20 rounded-2xl p-6 text-center space-y-4">
                                <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto border-2 border-green-500/20">
                                    <CheckCircle2 className="w-8 h-8 text-green-400" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-white">Bank Account Verified</h3>
                                    <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">Your account ending in **{payout.accountNo.slice(-4)} is now ready for rent settlements.</p>
                                </div>
                                <div className="pt-2 flex justify-center">
                                    <button onClick={() => { setIsPayoutLinked(false); setPayoutStep(1); }} className="text-[10px] font-bold text-gray-600 uppercase tracking-[0.2em] hover:text-red-400 transition-colors">Modify Account Details</button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
