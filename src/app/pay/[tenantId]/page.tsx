"use client";
import { useState, useEffect, Suspense, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useMock } from "@/lib/MockContext";
import { ShieldCheck, CheckCircle2, IndianRupee, ArrowRight, Upload, Building2, Zap, QrCode, CreditCard, Receipt } from "lucide-react";

function TenantPaymentContent() {
    const params = useParams();
    const router = useRouter();
    const { tenants, isOnlinePaymentsEnabled, openRazorpay, payRent, updateTenantRentStatus, enableAutoPay } = useMock();
    const tenantId = params.tenantId as string;
    
    const [tenant, setTenant] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [step, setStep] = useState<"checkout" | "autopay_mandate" | "success">("checkout");
    const [refNumber, setRefNumber] = useState('');
    const [fileName, setFileName] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const found = tenants.find(t => t.id === tenantId);
        setTenant(found || null);
        setIsLoading(false);
    }, [tenantId, tenants]);

    if (isLoading) {
        return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-purple-500/20 border-t-purple-500 rounded-full animate-spin" /></div>;
    }

    if (!tenant) {
        return <div className="min-h-screen flex items-center justify-center text-white">Tenant link invalid or expired.</div>;
    }

    const amountNum = typeof tenant.rentAmount === 'number' ? tenant.rentAmount : parseInt((tenant.rent || '15000').replace(/[^0-9]/g, '')) || 15000;

    const handleDirectSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!refNumber) return;
        
        updateTenantRentStatus(tenant.id, 'Paid');
        payRent({
            tenant: tenant.name,
            property: tenant.property || 'Assigned Property',
            amount: amountNum.toString(),
            status: 'Paid',
            method: 'Direct (Manual)',
            transaction_ref: refNumber
        });
        setStep("success");
    };

    const handleOnlinePay = () => {
        openRazorpay({
            amount: amountNum,
            title: "Rent Payment - " + tenant.name,
            description: `Paying Monthly Rent for ${tenant.property}`,
            onSuccess: (paymentId: string) => {
                updateTenantRentStatus(tenant.id, 'Paid');
                payRent({
                    tenant: tenant.name,
                    property: tenant.property || 'Assigned Property',
                    amount: amountNum.toString(),
                    status: 'Paid',
                    method: 'Online',
                    transaction_ref: paymentId
                });
                setStep("success");
            }
        });
    };

    const handleApproveAutoPay = () => {
        enableAutoPay(tenant.id);
        setStep("success");
    };

    if (step === "success") {
        return (
            <div className="min-h-screen flex items-center justify-center p-4">
                <div className="max-w-sm w-full text-center">
                    <div className="w-24 h-24 rounded-full bg-green-500/15 border-2 border-green-500/30 flex items-center justify-center mx-auto mb-6 animate-in zoom-in duration-500">
                        <CheckCircle2 className="w-12 h-12 text-green-400" />
                    </div>
                    <h1 className="text-2xl font-bold text-white mb-2">Payment Initialized ✓</h1>
                    <p className="text-sm text-gray-400 mb-6">Your transaction has been recorded.</p>
                    <div className="glass-card p-4 rounded-xl border border-white/5 mb-8 space-y-2 text-left bg-white/[0.02]">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Amount</span>
                            <span className="text-white font-bold max-w-[150px] truncate text-right">₹{amountNum.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-sm mt-2">
                            <span className="text-gray-500">Tenant</span>
                            <span className="text-white font-medium max-w-[150px] truncate text-right">{tenant.name}</span>
                        </div>
                        <div className="flex justify-between text-sm mt-2">
                            <span className="text-gray-500">Status</span>
                            <span className="text-green-400 font-semibold max-w-[150px] truncate text-right">Paid</span>
                        </div>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">You may safely close this page.</p>
                </div>
            </div>
        );
    }

    if (step === "autopay_mandate") {
        return (
            <div className="min-h-screen flex items-center justify-center p-4">
                <div className="max-w-sm w-full space-y-6">
                    <div className="text-center">
                        <div className="w-14 h-14 mx-auto mb-4 bg-purple-500/10 rounded-full flex items-center justify-center border border-purple-500/20">
                            <Zap className="w-6 h-6 text-purple-400" />
                        </div>
                        <h1 className="text-xl font-bold text-white">AutoPay Setup</h1>
                        <p className="text-sm text-gray-500 mt-1">Rent will be automatically deducted every month</p>
                    </div>

                    <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-5">
                       <div className="text-center pt-2">
                            <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold mb-2">Monthly Auto-Debit</p>
                            <div className="flex items-center justify-center gap-1">
                                <IndianRupee className="w-8 h-8 text-white" />
                                <span className="text-5xl font-bold text-white tracking-tight">{amountNum.toLocaleString()}</span>
                            </div>
                            <p className="text-[10px] text-fuchsia-400 mt-1">Includes ₹29 platform processing fee</p>
                        </div>
                        <button onClick={handleApproveAutoPay} className="w-full py-4 rounded-xl font-bold text-white bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 transition-all shadow-[0_0_25px_rgba(34,197,94,0.3)]">Approve Mandate</button>
                        <button onClick={() => setStep('checkout')} className="w-full py-3 rounded-xl font-medium text-gray-400 hover:text-white transition-all">Cancel</button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#050508] pb-10 pt-4 px-4 flex justify-center selection:bg-purple-500/30">
            <div className="max-w-md w-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                
                {/* Header */}
                <div className="text-center pt-4">
                    <div className="relative inline-block group">
                        <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
                        <div className="relative p-2.5 bg-[#0A0A10] border border-white/10 rounded-xl mb-3 group-hover:border-white/20 transition-colors shadow-2xl">
                            <Building2 className="w-6 h-6 text-white" />
                        </div>
                    </div>
                    <h1 className="text-2xl font-bold font-display text-white tracking-tight flex items-center justify-center gap-2">
                        Rent Payment
                    </h1>
                    <p className="text-gray-500 mt-1 text-[13px] font-medium tracking-wide">Secure Portal for <span className="text-gray-300 font-semibold">{tenant.name}</span></p>
                </div>

                {/* Amount Due Card */}
                <div className="relative group overflow-hidden">
                    <div className="absolute -inset-[0.5px] bg-gradient-to-b from-white/10 to-transparent rounded-[2rem] pointer-events-none" />
                    <div className="glass-card p-8 rounded-[2rem] border border-white/5 relative overflow-hidden bg-gradient-to-br from-white/[0.04] to-transparent shadow-2xl">
                        {/* Interactive glow effect */}
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-purple-600/10 rounded-full blur-[40px] animate-pulse" />
                        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-blue-600/10 rounded-full blur-[40px] animate-pulse" />
                        
                        <div className="flex flex-col items-center text-center space-y-1 relative z-10">
                            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.25em] mb-3 opacity-80">Current Amount Due</p>
                            <div className="flex items-baseline gap-1 animate-in zoom-in-95 duration-1000">
                                <span className="text-2xl font-light text-gray-400">₹</span>
                                <span className="text-5xl sm:text-6xl font-black text-white tracking-tighter tabular-nums text-glow">
                                    {amountNum.toLocaleString()}
                                </span>
                            </div>
                            
                            <div className="flex items-center gap-2 mt-5 px-3.5 py-1.5 bg-white/5 border border-white/10 rounded-full backdrop-blur-md">
                                <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400/20" />
                                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Due for {new Date().toLocaleString('default', { month: 'long' })}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Online Payment */}
                {isOnlinePaymentsEnabled && (
                    <div className="space-y-3">
                        <div className="flex items-center gap-2 ml-2">
                            <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.25em]">Recommended</h3>
                            <div className="h-px flex-1 bg-white/5" />
                        </div>
                        <button 
                            onClick={handleOnlinePay} 
                            className="group relative w-full p-[1px] rounded-2xl overflow-hidden transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-purple-500/10"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600" />
                            <div className="relative py-4 rounded-2xl flex items-center justify-center gap-3 bg-[#0c0c16]/95 backdrop-blur-2xl group-hover:bg-transparent transition-all duration-300">
                                <div className="p-1.5 bg-white/10 rounded-lg">
                                    <CreditCard className="w-4 h-4 text-white" />
                                </div>
                                <span className="font-bold text-white tracking-wide">Pay Online Instantly</span>
                                <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform" />
                            </div>
                        </button>
                    </div>
                )}

                {/* Offline Transfer */}
                <div className="space-y-3">
                    <div className="flex items-center gap-2 ml-2">
                        <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.25em]">Direct Transfer</h3>
                        <div className="h-px flex-1 bg-white/5" />
                    </div>
                    <div className="glass-card p-5 rounded-[2rem] border border-white/5 space-y-5 bg-white/[0.01] shadow-2xl overflow-hidden">
                        <div className="flex items-center justify-between px-1">
                            <div className="flex items-center gap-2.5">
                                <div className="p-2 bg-blue-500/10 rounded-xl border border-blue-500/20">
                                    <QrCode className="w-4 h-4 text-blue-400" />
                                </div>
                                <span className="font-bold text-white tracking-tight text-sm">Transfer via Bank/UPI</span>
                            </div>
                            {!isOnlinePaymentsEnabled && (
                                <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest bg-blue-400/10 px-2 py-0.5 rounded-md border border-blue-400/20">Preferred</span>
                            )}
                        </div>

                        {/* Account Details Box */}
                        <div className="space-y-px bg-white/10 border border-white/10 rounded-2xl overflow-hidden shadow-inner">
                            <div className="grid grid-cols-2 gap-px">
                                <div className="bg-[#050508]/80 p-3.5 space-y-0.5">
                                    <p className="text-[8px] font-bold text-gray-600 uppercase tracking-widest mb-1">Bank Name</p>
                                    <p className="text-[13px] text-gray-100 font-semibold">HDFC Bank Ltd</p>
                                </div>
                                <div className="bg-[#050508]/80 p-3.5 space-y-0.5 border-l border-white/5">
                                    <p className="text-[8px] font-bold text-gray-600 uppercase tracking-widest mb-1">IFSC Code</p>
                                    <p className="text-[13px] text-blue-400 font-mono font-bold tracking-wider">HDFC000123</p>
                                </div>
                            </div>
                            <div className="bg-[#050508]/80 p-4 border-t border-white/5 group/copy relative">
                                <p className="text-[8px] font-bold text-gray-600 uppercase tracking-widest mb-1">Account Number</p>
                                <div className="flex items-center justify-between">
                                    <p className="text-base text-white font-mono font-black tracking-widest">501002394857</p>
                                    <button onClick={() => { navigator.clipboard.writeText('501002394857'); alert('Account Copied!') }} className="p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-all active:scale-90">
                                        <Copy className="w-3.5 h-3.5 text-gray-400 group-hover/copy:text-white transition-colors" />
                                    </button>
                                </div>
                            </div>
                            <div className="bg-[#050508]/80 p-4 border-t border-white/5 group/upi relative">
                                <p className="text-[8px] font-bold text-gray-600 uppercase tracking-widest mb-1">UPI ID</p>
                                <div className="flex items-center justify-between">
                                    <p className="text-base text-purple-400 font-mono font-bold">landlord@paytm</p>
                                    <button onClick={() => { navigator.clipboard.writeText('landlord@paytm'); alert('UPI Copied!') }} className="p-2 bg-purple-500/10 hover:bg-purple-500/20 rounded-lg transition-all active:scale-90">
                                        <Copy className="w-3.5 h-3.5 text-purple-400" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleDirectSubmit} className="space-y-4 pt-1">
                            <div>
                                <label className="text-[9px] font-bold text-gray-500 uppercase tracking-widest ml-1 mb-1.5 block">Payment Reference Number (UTR) *</label>
                                <input
                                    type="text"
                                    value={refNumber}
                                    onChange={e => setRefNumber(e.target.value)}
                                    placeholder="Enter reference number"
                                    required
                                    className="w-full px-4 py-3.5 bg-[#050508] border border-white/10 rounded-xl text-white placeholder-gray-700 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all text-[13px] font-medium shadow-inner"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-[9px] font-bold text-gray-500 uppercase tracking-widest ml-1 block">Upload Payment Screenshot</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    ref={fileInputRef}
                                    onChange={(e) => setFileName(e.target.files?.[0]?.name || '')}
                                    className="hidden"
                                />
                                <div 
                                    onClick={() => fileInputRef.current?.click()}
                                    className="w-full py-3.5 bg-[#050508] border border-white/10 border-dashed rounded-xl flex items-center justify-center gap-2 cursor-pointer hover:border-blue-500/30 transition-all hover:bg-blue-500/[0.02] shadow-inner"
                                >
                                    <Upload className="w-3.5 h-3.5 text-gray-600" />
                                    <span className="text-[12px] text-gray-600 font-medium">{fileName || 'Tap to select files'}</span>
                                </div>
                            </div>

                            <button type="submit" className="w-full py-4 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-500 transition-all shadow-xl shadow-blue-600/20 active:scale-[0.98] mt-2">
                                Confirm Payment
                            </button>
                        </form>
                    </div>
                </div>

                {isOnlinePaymentsEnabled && !tenant.autoPay && (
                    <div className="text-center pt-2 pb-6">
                        <button onClick={() => setStep('autopay_mandate')} className="inline-flex items-center gap-2 group p-2 rounded-xl transition-all active:scale-95">
                            <div className="p-1.5 bg-purple-500/10 rounded-lg group-hover:bg-purple-500/20 transition-colors">
                                <Zap className="w-3.5 h-3.5 text-purple-400" />
                            </div>
                            <span className="text-[11px] font-bold text-purple-400 uppercase tracking-widest group-hover:text-purple-300 transition-colors">Enable Monthly AutoPay</span>
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

// Minimal Copy icon for the UPI field
function Copy({ className }: { className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>
        </svg>
    );
}

export default function TenantPaymentPortal() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-purple-500/20 border-t-purple-500 rounded-full animate-spin" />
            </div>
        }>
            <TenantPaymentContent />
        </Suspense>
    );
}
