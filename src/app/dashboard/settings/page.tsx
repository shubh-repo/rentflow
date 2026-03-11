"use client";
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/lib/AuthContext';
import { useMock } from '@/lib/MockContext';
import { supabase } from '@/lib/supabase';
import { User, Mail, Phone, Shield, Bell as BellIcon, CreditCard, Banknote, Zap } from 'lucide-react';

export default function SettingsPage() {
    const { user } = useAuth();
    const { isOnlinePaymentsEnabled, toggleOnlinePayments, isPayoutLinked, setIsPayoutLinked, triggerAutomations } = useMock();
    const inputClass = "w-full px-4 py-3 bg-transparent border border-white/5 rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 transition-colors";

    // States for inputs to make them editable
    const [profile, setProfile] = useState({ name: 'Ananya Sharma', email: user?.email || '', phone: '+91 98765 43210' });
    const [security, setSecurity] = useState({ current: '', new: '', confirm: '' });
    const [payout, setPayout] = useState({ holderName: '', accountNo: '', confirmAccountNo: '', ifsc: '', phone: '', upiStr: '' });
    const [payoutStatus, setPayoutStatus] = useState({ isLinked: false, error: '', successMessage: '' });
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
                        <Button size="md" onClick={() => alert("Profile updated!")}>Save Changes</Button>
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

                {/* Payout Settings */}
                <div className="glass-card border-white/5 rounded-xl p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-[50px] pointer-events-none" />

                    <div className="flex items-start justify-between mb-2">
                        <h2 className="text-lg font-semibold text-white flex items-center gap-2"><Banknote className="w-5 h-5 text-green-400" /> Payout / Bank Details</h2>
                        {isPayoutLinked && (
                            <span className="bg-green-500/10 text-green-400 border border-green-500/20 px-3 py-1 rounded-full text-xs font-bold tracking-wide flex items-center gap-1.5 shadow-[0_0_10px_rgba(34,197,94,0.2)]">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" /> Payout Status: Active
                            </span>
                        )}
                    </div>

                    <p className="text-xs text-gray-400 mb-6">Add your bank account details here. Rent payments from your tenants will be automatically routed to this account.</p>

                    <div className="space-y-4 relative z-10">
                        {payoutStatus.error && (
                            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{payoutStatus.error}</div>
                        )}
                        {payoutStatus.successMessage && (
                            <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 text-sm">{payoutStatus.successMessage}</div>
                        )}

                        <div>
                            <label className="text-sm text-gray-400 mb-1.5 block">Account Holder Name *</label>
                            <input type="text" value={payout.holderName} onChange={e => setPayout({ ...payout, holderName: e.target.value })} placeholder="Name exactly as on bank account" className={inputClass} />
                        </div>
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm text-gray-400 mb-1.5 block">Bank Account Number *</label>
                                <input type="password" value={payout.accountNo} onChange={e => setPayout({ ...payout, accountNo: e.target.value })} placeholder="Account Number" className={inputClass} />
                            </div>
                            <div>
                                <label className="text-sm text-gray-400 mb-1.5 block">Confirm Bank Account Number *</label>
                                <input type="password" value={payout.confirmAccountNo} onChange={e => setPayout({ ...payout, confirmAccountNo: e.target.value })} placeholder="Confirm Account Number" className={inputClass} />
                            </div>
                        </div>
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm text-gray-400 mb-1.5 block">IFSC Code *</label>
                                <input type="text" value={payout.ifsc} onChange={e => setPayout({ ...payout, ifsc: e.target.value.toUpperCase() })} placeholder="e.g. HDFC0001234" className={inputClass} />
                            </div>
                            <div>
                                <label className="text-sm text-gray-400 mb-1.5 block">Phone Number *</label>
                                <input type="tel" value={payout.phone} onChange={e => setPayout({ ...payout, phone: e.target.value })} placeholder="+91" className={inputClass} />
                            </div>
                        </div>
                        <div>
                            <label className="text-sm text-gray-400 mb-1.5 block">UPI ID (Optional)</label>
                            <input type="text" value={payout.upiStr} onChange={e => setPayout({ ...payout, upiStr: e.target.value })} placeholder="yourname@bank" className={inputClass} />
                        </div>
                        <div className="pt-2">
                            <Button size="md" onClick={handleSavePayout}>Save Payout Details</Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
