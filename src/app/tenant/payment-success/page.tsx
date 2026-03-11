"use client";
import Link from 'next/link';
import { CheckCircle2, ArrowRight, Download } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function PaymentSuccessPage() {
    return (
        <div className="min-h-screen bg-transparent flex items-center justify-center p-4">
            <div className="w-full max-w-md text-center">
                <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center">
                    <CheckCircle2 className="w-10 h-10 text-green-400" />
                </div>
                <h1 className="text-3xl font-bold text-white mb-3">Payment Successful!</h1>
                <p className="text-gray-400 mb-8">Your rent payment has been processed successfully.</p>

                <div className="glass-card border-white/5 rounded-xl p-6 text-left mb-6 space-y-3">
                    {[
                        { label: "Amount", value: "₹15,000" },
                        { label: "Property", value: "Skyline Apt #12" },
                        { label: "Transaction ID", value: "TXN-RF-2025-1234" },
                        { label: "Date", value: "Oct 12, 2025" },
                        { label: "Method", value: "UPI AutoPay" },
                    ].map((item, i) => (
                        <div key={i} className="flex justify-between text-sm">
                            <span className="text-gray-500">{item.label}</span>
                            <span className="text-white font-medium">{item.value}</span>
                        </div>
                    ))}
                </div>

                <div className="space-y-3">
                    <Button fullWidth variant="secondary" className="gap-2"><Download className="w-4 h-4" /> Download Receipt</Button>
                    <Link href="/tenant"><Button fullWidth className="gap-2">Go to Dashboard <ArrowRight className="w-4 h-4" /></Button></Link>
                </div>
            </div>
        </div>
    );
}
