"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { CheckCircle2, ArrowLeft, CreditCard, AlertCircle } from "lucide-react";
import { useMock } from "@/lib/MockContext";
import { useAuth } from "@/lib/AuthContext";
import { supabase } from "@/lib/supabase";
import { PLANS } from "@/lib/constants";
import type { PlanId, Plan } from "@/lib/constants";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from 'sonner';

const billingPeriods = [
    { id: 1,  months: 1,  label: "1 Month",   discount: 0,    tag: "" },
    { id: 3,  months: 3,  label: "3 Months",  discount: 0.02, tag: "Save 2%" },
    { id: 6,  months: 6,  label: "6 Months",  discount: 0.05, tag: "Save 5%" },
    { id: 12, months: 12, label: "Annually",  discount: 0.10, tag: "Save 10%" },
];

export default function PlansPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" /></div>}>
            <PlansOnboardingPage />
        </Suspense>
    );
}

function PlansOnboardingPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { user, loading: authLoading } = useAuth();
    const { userPlan, isLoadingData, upgradePlan } = useMock();
    const [isLoading, setIsLoading] = useState(false);
    const [billingPeriod, setBillingPeriod] = useState(billingPeriods[0]);
    const [checkoutPlan, setCheckoutPlan] = useState<Plan | null>(null);
    const [paymentStatus, setPaymentStatus] = useState<"idle" | "processing" | "success" | "error">("idle");
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        if (authLoading || isLoadingData) return;
        
        const planParam = searchParams.get('plan');
        if (user && !planParam && userPlan && userPlan !== "Free" && !checkoutPlan) {
            router.push('/dashboard');
            return;
        }

        if (planParam) {
            const foundPlan = PLANS.find(p => p.name.toLowerCase() === planParam.toLowerCase());
            if (foundPlan) {
                if (foundPlan.planId === "Free") {
                    handleSelectPlan(foundPlan);
                } else {
                    setCheckoutPlan(foundPlan);
                }
            }
        }
    }, [searchParams, authLoading, isLoadingData, user, userPlan, checkoutPlan]);

    if (authLoading || (user && isLoadingData)) {
        return (
            <div className="min-h-screen bg-[#0a0a10] flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
                    <p className="text-gray-400 font-medium">Loading your profile...</p>
                </div>
            </div>
        );
    }

    const handleSelectPlan = (plan: Plan) => {
        if (plan.planId === "Free") {
            setIsLoading(true);
            upgradePlan("Free").then(() => {
                setTimeout(() => router.push('/dashboard'), 800);
            }).catch(err => {
                console.error("Upgrade failed:", err);
                setIsLoading(false);
            });
        } else {
            setCheckoutPlan(plan);
            setPaymentStatus("idle");
        }
    };

    const handleRazorpayPayment = async () => {
        if (!checkoutPlan || !user) return;
        setPaymentStatus("processing");
        setErrorMessage("");

        const subtotal = checkoutPlan.price * billingPeriod.months;
        const total = Math.round(subtotal * (1 - billingPeriod.discount));

        try {
            // 1. Create subscription on server
            const res = await fetch("/api/razorpay/create-subscription", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    amount: total, 
                    planId: checkoutPlan.planId,
                    planName: checkoutPlan.name,
                    isLandlordPlan: true,
                    customerEmail: user.email 
                }),
            });
            const subData = await res.json();
            if (!res.ok || !subData.subscriptionId) throw new Error(subData.error || "Failed to create subscription");

            // 2. Open Razorpay Checkout
            // @ts-ignore
            if (typeof window === 'undefined' || typeof window.Razorpay !== 'function') {
                throw new Error("Razorpay SDK is still loading. Please wait a moment and try again.");
            }

            const rzpKeyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_YourKeyHere";
            const options = {
                key: rzpKeyId,
                subscription_id: subData.subscriptionId,
                name: "RentFlow",
                description: `${checkoutPlan.name} Plan - ${billingPeriod.label}`,
                prefill: { email: user.email },
                theme: { color: "#7c3aed" },
                handler: async (response: any) => {
                    try {
                        // Update profile plan
                        await upgradePlan(checkoutPlan.planId);

                        // Log the payment
                        await supabase.from('subscription_payments').insert([{
                            owner_id: user.id,
                            plan: checkoutPlan.planId,
                            amount: total,
                            status: 'Completed'
                        }]);

                        setPaymentStatus("success");
                        toast.success(`Welcome to ${checkoutPlan.name}! Your account is active.`);
                        setTimeout(() => router.push('/dashboard'), 2000);
                    } catch (err) {
                        console.error("Plan upgrade error:", err);
                        setPaymentStatus("error");
                        setErrorMessage("Payment succeeded but plan activation failed. Please contact support.");
                    }
                },
                modal: {
                    ondismiss: () => {
                        setPaymentStatus("idle");
                    },
                },
            };

            // @ts-ignore
            const rzp = new window.Razorpay(options);
            rzp.on("payment.failed", (response: any) => {
                setPaymentStatus("error");
                setErrorMessage(response.error?.description || "Payment failed. Please try again.");
                toast.error("Payment failed. Please try again.");
            });
            rzp.open();
        } catch (err: any) {
            console.error("Razorpay error:", err);
            setPaymentStatus("error");
            setErrorMessage(err.message || "Something went wrong. Please try again.");
            toast.error(err.message || "Something went wrong.");
        }
    };

    // ── Checkout View ────────────────────────────────────────────
    if (checkoutPlan) {
        const subtotal = checkoutPlan.price * billingPeriod.months;
        const discountAmount = subtotal * billingPeriod.discount;
        const total = Math.round(subtotal - discountAmount);

        return (
            <div className="min-h-screen bg-[#0a0a10] text-gray-200 overflow-hidden relative pb-20 pt-16 flex items-center justify-center">
            <div className="bg-blob blob-purple w-[600px] h-[600px] absolute top-[-20%] left-1/2 -translate-x-1/2 opacity-30 pointer-events-none" />

                <div className="w-full max-w-md relative z-10 mx-auto px-4">
                    <button onClick={() => setCheckoutPlan(null)} className="flex items-center gap-2 text-sm text-gray-400 hover:text-white mb-6 transition-colors group">
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                        Back to Plans
                    </button>

                    <div className="glass-card rounded-2xl overflow-hidden shadow-2xl relative">
                        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-fuchsia-500" />
                        <div className="p-8">
                            <h2 className="text-2xl font-bold text-white mb-2">Checkout Subscription</h2>
                            <p className="text-gray-400 text-sm mb-8">Upgrading to RentFlow {checkoutPlan.name}</p>

                            {/* Billing Period */}
                            <div className="mb-6">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3 block">Billing Period</label>
                                <div className="grid grid-cols-4 gap-2">
                                    {billingPeriods.map(period => (
                                        <button
                                            key={period.id}
                                            onClick={() => setBillingPeriod(period)}
                                            className={`relative py-2 rounded-xl text-xs font-semibold transition-all border ${billingPeriod.id === period.id ? 'border-purple-500 bg-purple-500/10 text-white' : 'border-white/10 text-gray-400 hover:border-white/20 hover:text-white'}`}
                                        >
                                            {period.label}
                                            {period.tag && (
                                                <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-red-500 text-[8px] text-white px-1.5 py-0.5 rounded-full font-bold whitespace-nowrap">
                                                    {period.tag}
                                                </span>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Order Summary */}
                            <div className="space-y-4 mb-8 bg-white/[0.02] rounded-xl p-5 border border-white/5">
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-gray-400">Selected Plan</span>
                                    <span className="font-semibold text-white">{checkoutPlan.name} Plan</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-gray-400">Period</span>
                                    <span className="font-semibold text-white">{billingPeriod.label}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-gray-400">Base Price</span>
                                    <span className="text-gray-300">₹{subtotal.toLocaleString()}</span>
                                </div>
                                {discountAmount > 0 && (
                                    <div className="flex justify-between items-center text-sm text-green-400">
                                        <span>Discount ({billingPeriod.discount * 100}%)</span>
                                        <span>- ₹{Math.round(discountAmount).toLocaleString()}</span>
                                    </div>
                                )}
                                <div className="pt-4 border-t border-white/10 flex justify-between items-center">
                                    <span className="text-white font-medium">Total to Pay</span>
                                    <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-fuchsia-400">₹{total.toLocaleString()}</span>
                                </div>
                            </div>

                            {/* Error */}
                            {paymentStatus === "error" && (
                                <div className="mb-5 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-3">
                                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                                    <p className="text-sm text-red-400">{errorMessage}</p>
                                </div>
                            )}

                            {/* CTA */}
                            {paymentStatus === "idle" || paymentStatus === "error" ? (
                                <Button
                                    onClick={handleRazorpayPayment}
                                    className="w-full font-bold bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 shadow-[0_0_20px_rgba(168,85,247,0.3)] py-6 text-lg"
                                >
                                    {paymentStatus === "error" ? "Retry Payment" : `Confirm & Pay ₹${total.toLocaleString()}`}
                                </Button>
                            ) : paymentStatus === "processing" ? (
                                <div className="flex flex-col items-center justify-center py-6">
                                    <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mb-4" />
                                    <p className="text-sm font-medium text-white text-center">Opening Payment Gateway...</p>
                                    <p className="text-xs text-gray-500 mt-1">Do not refresh</p>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center py-6 animate-in zoom-in duration-300">
                                    <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center mb-3">
                                        <CheckCircle2 className="w-6 h-6 text-green-500" />
                                    </div>
                                    <p className="text-lg font-bold text-white text-center">Payment Successful!</p>
                                    <p className="text-xs text-green-400 mt-1">Redirecting to Dashboard...</p>
                                </div>
                            )}
                        </div>

                        {(paymentStatus === "idle" || paymentStatus === "error") && (
                            <div className="bg-white/[0.02] p-4 text-center border-t border-white/5 flex items-center justify-center gap-2 text-xs text-gray-500">
                                <CreditCard className="w-4 h-4" />
                                Secured by Razorpay
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0a0a10] text-gray-200 overflow-hidden relative pb-20 pt-16">
            <div className="bg-blob blob-purple w-[600px] h-[600px] absolute top-[-20%] left-1/2 -translate-x-1/2 opacity-30 pointer-events-none" />

            <div className="max-w-6xl mx-auto px-4 relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
                <div className="text-center mb-16">
                    <h1 className="text-4xl font-bold mb-4 text-white">Choose Your Plan</h1>
                    <p className="text-gray-400 text-lg mb-8">Select a plan to complete your RentFlow account setup.</p>

                    {/* Billing Period Selector */}
                    <div className="inline-flex bg-white/5 p-1.5 rounded-2xl border border-white/10 relative">
                        {billingPeriods.map((period) => (
                            <button
                                key={period.id}
                                onClick={() => setBillingPeriod(period)}
                                className={`relative px-6 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${billingPeriod.id === period.id ? 'text-white bg-white/10 shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                            >
                                {period.label}
                                {period.tag && (
                                    <span className="absolute -top-2.5 -right-2 bg-gradient-to-r from-red-500 to-orange-500 text-[9px] uppercase tracking-wider text-white font-bold px-2 py-0.5 rounded-full shadow-[0_0_10px_rgba(239,68,68,0.5)]">
                                        {period.tag}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid md:grid-cols-3 gap-8 mt-6">
                    {PLANS.map((plan, i) => {
                        const subtotal = plan.price * billingPeriod.months;
                        const finalPrice = Math.round(subtotal * (1 - billingPeriod.discount));

                        return (
                            <div key={plan.planId} className={`glass-card rounded-2xl p-8 flex flex-col relative transition-all duration-300 ${i === 1 ? 'glow-border scale-105 border-purple-500/50 shadow-[0_0_40px_rgba(168,85,247,0.2)]' : i === 2 ? 'border-fuchsia-500/30 bg-[#120a1f]/80' : 'hover:border-white/20 mt-0 lg:mt-4 bg-[#0d0d14]/80'}`}>
                                {plan.badge && (
                                    <span className={`absolute -top-4 left-1/2 -translate-x-1/2 min-w-max text-[11px] uppercase tracking-widest text-white px-4 py-1.5 rounded-full font-bold z-20 flex items-center justify-center leading-none ${i === 2 ? 'bg-gradient-to-r from-yellow-600 to-orange-600 shadow-[0_0_15px_rgba(234,179,8,0.5)]' : 'bg-gradient-to-r from-purple-600 to-fuchsia-600 shadow-[0_0_10px_rgba(217,70,239,0.5)]'}`}>
                                        {plan.badge}
                                    </span>
                                )}

                                <div className="mb-6">
                                    <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                                    <div className="flex items-baseline gap-2">
                                        {plan.price > 0 && billingPeriod.months > 1 && (
                                            <span className="text-sm text-gray-500 line-through">₹{subtotal.toLocaleString()}</span>
                                        )}
                                        <p className="text-2xl text-fuchsia-400 font-bold">
                                            ₹{plan.price > 0 ? finalPrice.toLocaleString() : "0"}
                                            <span className="text-sm text-gray-400 font-medium ml-1">
                                                {billingPeriod.months === 1 ? '/mo' : `/ ${billingPeriod.months} mos`}
                                            </span>
                                        </p>
                                    </div>
                                    {plan.price > 0 && billingPeriod.months > 1 && (
                                        <p className="text-[11px] text-green-400 font-bold tracking-wide mt-1 uppercase">
                                            Works out to ₹{Math.round(finalPrice / billingPeriod.months)}/mo
                                        </p>
                                    )}
                                </div>

                                <div className="mb-6 p-3 rounded-lg bg-white/5 border border-white/5">
                                    <p className="text-xs text-purple-300 font-medium tracking-wide">{plan.feeLabel}</p>
                                </div>

                                <ul className="space-y-4 mb-8 flex-1">
                                    {plan.features.map((feat, j) => (
                                        <li key={j} className="flex items-start gap-3 text-sm text-gray-300">
                                            <CheckCircle2 className={`w-4 h-4 flex-shrink-0 mt-0.5 ${i === 0 ? 'text-gray-500' : 'text-purple-400'}`} />
                                            <span>{feat}</span>
                                        </li>
                                    ))}
                                </ul>

                                <Button
                                    onClick={() => handleSelectPlan(plan)}
                                    disabled={isLoading}
                                    className={`w-full font-bold shadow-lg ${i === 1 ? 'bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500' : 'bg-white/10 hover:bg-white/20 text-white'}`}
                                >
                                    {isLoading && plan.planId === "Free" ? (
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" />
                                    ) : plan.buttonText}
                                </Button>
                            </div>
                        );
                    })}
                </div>

                <div className="mt-16 text-center">
                    <button
                        onClick={() => handleSelectPlan(PLANS[0])}
                        className="text-sm text-gray-500 hover:text-white transition-colors underline-offset-4 hover:underline"
                    >
                        Skip for now, I'll use the Free plan
                    </button>
                </div>
            </div>
        </div>
    );
}
