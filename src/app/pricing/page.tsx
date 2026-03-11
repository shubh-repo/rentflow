"use client";
import { Navbar } from '@/components/Layout/Navbar';
import { Button } from '@/components/ui/Button';
import { CheckCircle2, X, ArrowRight } from 'lucide-react';
import Link from 'next/link';

const plans = [
    {
        name: "Free", price: "₹0", period: "/mo", fee: "Optional Online Payments: ₹29 fee/txn", badge: null, cta: "Start Free",
        features: [
            { text: "2 properties", included: true },
            { text: "50 tenants", included: true },
            { text: "Tenant management", included: true },
            { text: "Rent tracking", included: true },
            { text: "Payment records", included: true },
            { text: "Rent reminders", included: true },
            { text: "Basic dashboard", included: true },
            { text: "Download payment reports", included: false },
        ]
    },
    {
        name: "Pro", price: "₹99", period: "/mo", fee: "Optional Online Payments: ₹9 fee/txn", badge: "Most Popular", cta: "Get Pro",
        features: [
            { text: "10 properties", included: true },
            { text: "100 tenants", included: true },
            { text: "Everything in Free", included: true },
            { text: "Download payment reports", included: true },
            { text: "Improved dashboard insights", included: true },
            { text: "Advanced rent analytics", included: false },
        ]
    },
    {
        name: "Premium", price: "₹199", period: "/mo", fee: "Optional Online Payments: ₹0 fee/txn", badge: null, cta: "Get Premium",
        features: [
            { text: "Unlimited properties", included: true },
            { text: "200 tenants", included: true },
            { text: "Everything in Pro", included: true },
            { text: "Advanced rent analytics", included: true },
            { text: "Property income tracking", included: true },
            { text: "Late payment alerts", included: true },
            { text: "Dedicated account manager", included: false },
            { text: "API access", included: false },
        ]
    },
];

export default function PricingPage() {
    return (
        <div className="min-h-screen text-gray-200 overflow-x-hidden relative">
            <Navbar />

            {/* Global BG Blobs */}
            <div className="bg-blob blob-purple w-[800px] h-[600px] top-[-100px] left-1/2 -translate-x-1/2" />
            <div className="bg-blob blob-pink w-[600px] h-[600px] top-[30%] left-1/2 -translate-x-1/2" />

            <section className="pt-32 pb-24 relative z-10 px-4 animate-in">
                <div className="max-w-6xl mx-auto">
                    <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-center mb-6">
                        Transparent <span className="gradient-text">Pricing</span>
                    </h1>
                    <p className="text-gray-400 text-lg text-center mb-16 max-w-xl mx-auto">
                        Choose the plan that fits your portfolio. Start free and upgrade as you grow.
                    </p>

                    <div className="grid md:grid-cols-3 gap-8">
                        {plans.map((plan, i) => (
                            <div key={i} className={`glass-card rounded-2xl p-8 flex flex-col relative transition-all duration-300 ${i === 1 ? 'glow-border scale-105 border-purple-500/50 shadow-[0_0_40px_rgba(168,85,247,0.2)]' : 'hover:border-white/20'}`}>
                                {plan.badge && <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-xs bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white px-4 py-1.5 rounded-full font-bold shadow-[0_0_10px_rgba(217,70,239,0.5)]">{plan.badge}</span>}
                                <div className="mb-8 relative z-10">
                                    <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                                    <div className="flex items-baseline gap-1 mb-2">
                                        <span className="text-4xl font-bold text-white">{plan.price}</span>
                                        <span className="text-gray-500 text-sm">{plan.period}</span>
                                    </div>
                                    <p className="text-sm text-fuchsia-400 font-medium">{plan.fee}</p>
                                </div>
                                <ul className="space-y-4 flex-1 mb-8 relative z-10">
                                    {plan.features.map((f, j) => (
                                        <li key={j} className="flex gap-3 text-sm items-start">
                                            {f.included ? (
                                                <CheckCircle2 className="w-5 h-5 text-purple-400 shrink-0 glow-icon" />
                                            ) : (
                                                <X className="w-5 h-5 text-gray-700 shrink-0" />
                                            )}
                                            <span className={f.included ? 'text-gray-300 mt-0.5' : 'text-gray-600 mt-0.5'}>{f.text}</span>
                                        </li>
                                    ))}
                                </ul>
                                <Link href="/auth/signup" className="relative z-10">
                                    <Button fullWidth size="lg" variant={i === 1 ? "primary" : "secondary"} className={`gap-2 ${i !== 1 && 'bg-[#161628]/80'}`}>
                                        {plan.cta} <ArrowRight className="w-4 h-4" />
                                    </Button>
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}
