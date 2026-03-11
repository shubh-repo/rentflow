"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ShieldCheck, Calendar, IndianRupee, CreditCard, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function TenantSetup() {
    const params = useParams();
    const tenantId = params.tenantId as string;
    const [tenantData, setTenantData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (tenantId) fetchTenantData();
    }, [tenantId]);

    const fetchTenantData = async () => {
        try {
            const { data, error } = await supabase
                .from('tenants')
                .select(`
                    *,
                    properties (
                        name,
                        address
                    )
                `)
                .eq('id', tenantId)
                .single();

            if (error) {
                console.error(error);
                setError("Tenant not found.");
            } else {
                setTenantData(data);
                if (data?.status === 'active') {
                    setSuccess(true);
                }
            }
        } catch (err) {
            console.error(err);
            setError("Failed to load details.");
        } finally {
            setLoading(false);
        }
    };

    const handleSetupAutoPay = async () => {
        setProcessing(true);
        try {
            // FAKE RAZORPAY FLOW FOR TESTING
            if (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.includes("test") || !process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID) {
                setTimeout(async () => {
                    const fakeSubId = "sub_fake_" + Math.floor(Math.random() * 1000000);
                    const fakePayId = "pay_fake_" + Math.floor(Math.random() * 1000000);

                    // Update Tenant Status
                    const { error: updateErr } = await supabase
                        .from('tenants')
                        .update({
                            razorpay_subscription_id: fakeSubId,
                            razorpay_payment_id: fakePayId,
                            razorpay_signature: "fake_signature_123",
                            status: "active"
                        })
                        .eq('id', tenantId);

                    if (updateErr) throw updateErr;

                    // Insert fake payment record
                    const { error: insertErr } = await supabase
                        .from('payments')
                        .insert([{
                            tenant_id: tenantId,
                            owner_id: tenantData.owner_id,
                            amount: tenantData.rent_amount,
                            status: "success",
                            razorpay_payment_id: fakePayId
                        }]);

                    if (insertErr) throw insertErr;

                    setSuccess(true);
                    setProcessing(false);
                }, 2000);
                return;
            }

            // REAL API INTEGRATION LOGIC GOES HERE (Need a /api/razorpay backend in NextJS matching Supabase models)
            alert("Real Razorpay API is not initialized without real keys. Using fake flow is recommended for local UI testing.");
            setProcessing(false);

        } catch (error) {
            console.error(error);
            alert("Something went wrong while setting up AutoPay.");
            setProcessing(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
                <div className="flex justify-center items-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                </div>
            </div>
        );
    }

    if (error || !tenantData) {
        return (
            <div className="min-h-screen bg-gray-950 flex flex-col justify-center items-center py-12 px-4">
                <div className="glass-panel p-8 rounded-3xl text-center max-w-md w-full border border-red-500/20">
                    <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-white mb-2">Link Invalid or Expired</h2>
                    <p className="text-gray-400">The payment setup link you clicked is no longer valid. Please ask your landlord to resend it.</p>
                </div>
            </div>
        );
    }

    if (success) {
        return (
            <div className="min-h-screen bg-gray-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] bg-blend-overlay">
                <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
                    <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                    </div>
                    <h2 className="text-3xl font-extrabold text-white tracking-tight mb-2">AutoPay Active!</h2>
                    <p className="text-gray-400 mb-8 max-w-sm mx-auto">
                        Your rent payments will now be deducted automatically. You can close this window.
                    </p>
                    <div className="glass-panel p-6 rounded-2xl border border-gray-800 text-left">
                        <div className="flex items-center justify-between py-3 border-b border-gray-800">
                            <span className="text-gray-400">Property</span>
                            <span className="font-medium text-white">{tenantData.properties?.name}</span>
                        </div>
                        <div className="flex items-center justify-between py-3 border-b border-gray-800">
                            <span className="text-gray-400">Monthly Rent</span>
                            <span className="font-medium text-white">₹{tenantData.rent_amount}</span>
                        </div>
                        <div className="flex items-center justify-between py-3">
                            <span className="text-gray-400">Setup Date</span>
                            <span className="font-medium text-white">{new Date().toLocaleDateString()}</span>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] bg-blend-overlay">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-600 shadow-xl mb-4">
                        <CreditCard className="w-8 h-8 text-white" />
                    </div>
                    <h2 className="text-3xl font-extrabold text-white tracking-tight">Rent AutoPay Setup</h2>
                    <p className="mt-2 text-gray-400">Secure automated rent collection by Razorpay</p>
                </div>

                <div className="glass-panel py-8 px-4 shadow-2xl sm:rounded-3xl border border-gray-800 sm:px-10">
                    <div className="space-y-6">
                        {/* Summary Card */}
                        <div className="bg-gray-900/50 rounded-2xl p-5 border border-gray-800">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <p className="text-sm text-gray-400 font-medium">Hello there,</p>
                                    <p className="text-lg font-semibold text-white">{tenantData.name}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm text-gray-400 font-medium">Monthly Rent</p>
                                    <p className="text-2xl font-bold text-blue-400 flex items-center">
                                        <IndianRupee className="w-5 h-5 mr-0.5" />
                                        {tenantData.rent_amount}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center text-sm text-gray-400 border-t border-gray-800 pt-4 mt-4">
                                <Calendar className="w-4 h-4 mr-2" />
                                Property: <span className="text-gray-200 ml-1">{tenantData.properties?.name}</span>
                            </div>
                        </div>

                        <ul className="space-y-4 text-sm text-gray-300">
                            <li className="flex items-start">
                                <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-3 shrink-0" />
                                <span>No more late fees. Your rent is automatically deducted each month.</span>
                            </li>
                            <li className="flex items-start">
                                <ShieldCheck className="w-5 h-5 text-blue-500 mr-3 shrink-0" />
                                <span>100% secure payments powered by Razorpay.</span>
                            </li>
                        </ul>

                        <div className="pt-4">
                            <Button
                                fullWidth
                                size="lg"
                                className="bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_20px_rgba(37,99,235,0.4)]"
                                onClick={handleSetupAutoPay}
                                disabled={processing}
                            >
                                {processing ? 'Processing...' : 'Link Account & Enable AutoPay'}
                            </Button>
                        </div>

                        <div className="flex items-center justify-center gap-2 text-xs text-gray-500 mt-6">
                            <ShieldCheck className="w-4 h-4" />
                            Guaranteed Safe Checkout
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
