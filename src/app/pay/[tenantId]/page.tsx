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
            method: 'Direct (Manual)'
        });
        setStep("success");
    };

    const handleOnlinePay = () => {
        openRazorpay({
            amount: amountNum,
            title: "Rent Payment - " + tenant.name,
            description: `Paying Monthly Rent for ${tenant.property}`,
            onSuccess: () => {
                updateTenantRentStatus(tenant.id, 'Paid');
                payRent({
                    tenant: tenant.name,
                    property: tenant.property || 'Assigned Property',
                    amount: amountNum.toString(),
                    status: 'Paid',
                    method: 'Online'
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
        <div className="min-h-screen pb-12 pt-8 px-4 flex justify-center">
            <div className="max-w-md w-full space-y-6">
                
                {/* Header */}
                <div className="text-center mb-8">
                    <img src="/logo.png" alt="RentFlow" className="w-12 h-12 mx-auto mb-4 opacity-80" />
                    <h1 className="text-2xl font-bold text-white flex items-center justify-center gap-2"><Receipt className="w-5 h-5 text-purple-400" /> Rent Payment</h1>
                    <p className="text-sm text-gray-500 mt-1">Welcome back, {tenant.name.split(' ')[0]}</p>
                </div>

                {/* Amount Due Card */}
                <div className="glass-card p-6 rounded-2xl border border-white/10 relative overflow-hidden">
                    <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" />
                    <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold mb-3">Amount Due</p>
                    <div className="flex items-center gap-1 mb-4">
                        <IndianRupee className="w-6 h-6 text-white" />
                        <span className="text-4xl font-bold text-white tracking-tight">{amountNum.toLocaleString()}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm text-gray-300">
                        <Building2 className="w-4 h-4 text-gray-500" />
                        <span>{tenant.property}</span>
                    </div>
                </div>

                {/* Online Payment Option */}
                {isOnlinePaymentsEnabled && (
                    <div className="glass-card p-5 rounded-2xl border border-purple-500/30 bg-purple-500/5">
                        <h3 className="text-white font-semibold mb-2 flex items-center gap-2"><CreditCard className="w-4 h-4 text-purple-400" /> Pay Online (Fastest)</h3>
                        <p className="text-xs text-gray-400 mb-4">Pay instantly via UPI, Cards, or NetBanking. Rent status updates immediately.</p>
                        <button onClick={handleOnlinePay} className="w-full py-3.5 rounded-xl font-bold text-white bg-white/10 hover:bg-white/20 border border-white/10 transition-all flex items-center justify-center gap-2">
                           Proceed to Pay <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                )}

                {/* Direct Payment Flow */}
                <div className="glass-card p-5 rounded-2xl border border-white/5 space-y-4">
                    <div>
                        <h3 className="text-white font-semibold mb-1 flex items-center gap-2"><QrCode className="w-4 h-4 text-blue-400" /> Direct Transfer</h3>
                        <p className="text-xs text-gray-400">Transfer directly to your landlord's account.</p>
                    </div>

                    <div className="bg-[#0A0A10] border border-white/5 p-4 rounded-xl space-y-2">
                        <div className="flex justify-between text-xs">
                            <span className="text-gray-500">Bank</span>
                            <span className="text-white font-medium">HDFC Bank Ltd</span>
                        </div>
                        <div className="flex justify-between text-xs">
                            <span className="text-gray-500">Account</span>
                            <span className="text-white font-mono">501002394857</span>
                        </div>
                        <div className="flex justify-between text-xs">
                            <span className="text-gray-500">IFSC</span>
                            <span className="text-white font-mono">HDFC000123</span>
                        </div>
                        <div className="pt-2 border-t border-white/5 flex justify-between text-xs">
                            <span className="text-gray-500">UPI ID</span>
                            <span className="text-blue-400 font-mono">landlord@paytm</span>
                        </div>
                    </div>

                    <form onSubmit={handleDirectSubmit} className="space-y-4 pt-2 border-t border-white/5">
                        <p className="text-xs text-gray-400 mb-2">After transferring, submit details below:</p>
                        
                        <div>
                            <label className="text-xs font-semibold text-gray-500 mb-1 block">Reference / UTR Number *</label>
                            <input
                                type="text"
                                value={refNumber}
                                onChange={e => setRefNumber(e.target.value)}
                                placeholder="E.g., 312345678901"
                                required
                                className="w-full px-4 py-2.5 bg-[#0A0A10] border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 text-sm"
                            />
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-gray-500 mb-1 block">Payment Screenshot</label>
                            <input
                                type="file"
                                accept="image/*"
                                ref={fileInputRef}
                                onChange={(e) => setFileName(e.target.files?.[0]?.name || '')}
                                className="hidden"
                            />
                            <div 
                                onClick={() => fileInputRef.current?.click()}
                                className="w-full px-4 py-3 bg-[#0A0A10] border border-white/10 border-dashed rounded-xl flex items-center justify-center gap-2 cursor-pointer hover:border-purple-500/50 transition-colors"
                            >
                                <Upload className="w-4 h-4 text-gray-400" />
                                <span className="text-sm text-gray-400">{fileName || 'Tap to upload screenshot'}</span>
                            </div>
                        </div>

                        <button type="submit" className="w-full py-3 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-500 transition-all shadow-[0_0_20px_rgba(37,99,235,0.2)]">
                            Submit Payment Details
                        </button>
                    </form>
                </div>

                {isOnlinePaymentsEnabled && !tenant.autoPay && (
                    <div className="text-center pt-4 border-t border-white/5">
                        <p className="text-xs text-gray-500 mb-3">Sick of remembering due dates?</p>
                        <button onClick={() => setStep('autopay_mandate')} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium text-purple-400 bg-purple-500/10 border border-purple-500/20 hover:bg-purple-500/20 transition-all">
                            <Zap className="w-3.5 h-3.5" /> Setup Monthly AutoPay
                        </button>
                    </div>
                )}
            </div>
        </div>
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
