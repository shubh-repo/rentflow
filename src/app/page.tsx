"use client";
import Link from "next/link";
import { Navbar } from "@/components/Layout/Navbar";
import { Button } from "@/components/ui/Button";
import { CheckCircle2, ArrowRight, Zap, BarChart3, ShieldCheck, CreditCard, Bell, Building2 } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useMock } from "@/lib/MockContext";

export default function Home() {
  const { user } = useAuth();
  const { openRazorpay, upgradePlan, userPlan } = useMock();
  const features = [
    { icon: <BarChart3 className="w-5 h-5" />, title: "Tenant Tracking", desc: "Add tenants, track rent status, and manage contact details." },
    { icon: <CreditCard className="w-5 h-5" />, title: "Payment Records", desc: "Maintain a history of paid, pending, and late payments." },
    { icon: <Bell className="w-5 h-5" />, title: "Smart Reminders", desc: "Automatic email reminders before and after rent due dates." },
    { icon: <Building2 className="w-5 h-5" />, title: "Property Management", desc: "Manage multiple properties and see property-wise income." },
    { icon: <Zap className="w-5 h-5" />, title: "Optional Online Payments", desc: "Enable Razorpay to collect rent via UPI and payment links." },
    { icon: <ShieldCheck className="w-5 h-5" />, title: "Optional AutoPay", desc: "Let tenants set up automatic monthly rent deductions." },
  ];

  const steps = [
    { num: "01", title: "Add Property & Tenants", desc: "Add your properties and tenant details including rent amount." },
    { num: "02", title: "Track Rent Status", desc: "Manually log payments or enable online collection via Razorpay." },
    { num: "03", title: "Send Reminders", desc: "Let the system automatically remind tenants about due rent." },
  ];

  const plans = [
    {
      name: "Free", fee: "₹0/mo", badge: null,
      features: ["2 Properties", "10 Tenants", "Basic Rent Tracking"],
      platformFee: "Optional Online Payments: Standard fees",
      buttonText: "Get Started"
    },
    {
      name: "Pro", fee: "₹99/mo", badge: "Popular",
      features: ["10 Properties", "50 Tenants", "WhatsApp Reminders", "1 Admin account"],
      platformFee: "Optional Online Payments: Standard fees",
      buttonText: "Upgrade to Pro"
    },
    {
      name: "Premium", fee: "₹199/mo", badge: "Exclusive",
      features: ["Unlimited Properties", "Unlimited Tenants", "Automations", "Manager Accounts"],
      platformFee: "Optional Online Payments: Zero extra fees",
      buttonText: "Upgrade to Premium"
    },
  ];

  return (
    <div className="min-h-screen text-gray-200 overflow-x-hidden relative">
      <Navbar />

      {/* Global BG Blobs */}
      <div className="bg-blob blob-purple w-[800px] h-[600px] top-[-100px] left-1/2 -translate-x-1/2" />
      <div className="bg-blob blob-pink w-[500px] h-[500px] top-[20%] left-[-10%]" />
      <div className="bg-blob blob-blue w-[600px] h-[600px] top-[40%] right-[-10%]" />

      {/* Hero */}
      <section className="relative pt-32 pb-16 lg:pt-44 lg:pb-24 z-10 px-4 animate-in">
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight mb-6">
            Simplify <span className="gradient-text">Rent Management</span><br /> for Landlords
          </h1>
          <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Track tenant payments, manage properties, and send smart reminders from one simple dashboard. Online payments optional.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/auth/signup">
              <Button size="lg" className="w-full sm:w-auto gap-2">Get Started <ArrowRight className="w-5 h-5" /></Button>
            </Link>
            <Link href="#how-it-works">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto">See how it works</Button>
            </Link>
          </div>
        </div>

        {/* Dashboard Preview with Glowing Background */}
        <div className="max-w-5xl mx-auto mt-20 relative px-2 sm:px-0">
          <div className="absolute inset-0 bg-fuchsia-500/20 blur-[120px] rounded-full pointer-events-none z-0" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D061A] via-transparent to-transparent z-20 pointer-events-none rounded-2xl" />
          <div className="glass-card relative z-10 rounded-2xl overflow-hidden glow-border p-1 bg-[#101018]/80">
            <div className="bg-[#0b0b12] rounded-xl overflow-hidden border border-white/5">
              <div className="h-12 border-b border-white/5 flex items-center px-6 gap-2 bg-[#12121d]">
                <div className="w-3 h-3 rounded-full bg-red-500/80 shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/80 shadow-[0_0_8px_rgba(234,179,8,0.5)]" />
                <div className="w-3 h-3 rounded-full bg-green-500/80 shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
              </div>
              <div className="p-8 grid grid-cols-2 md:grid-cols-4 gap-6 relative">
                <div className="chart-glow z-0" />
                {[
                  { label: "Total Properties", val: "24", trend: "+2 this month" },
                  { label: "Total Tenants", val: "42", trend: "+5 this month" },
                  { label: "Collected Rent", val: "₹32,450", trend: "" },
                  { label: "Pending Payments", val: "₹4,200", trend: "12.5% of total due" },
                ].map((s, i) => (
                  <div key={i} className="glass-card rounded-xl p-5 relative z-10 hover:border-purple-500/50 transition-colors">
                    <p className="text-xs text-gray-400 mb-2 uppercase tracking-wider">{s.label}</p>
                    <p className="text-3xl font-bold text-white mb-1">{s.val}</p>
                    {s.trend && <p className="text-xs text-green-400 flex items-center gap-1">↑ {s.trend}</p>}
                  </div>
                ))}
                <div className="col-span-2 md:col-span-4 h-48 mt-4 relative z-10 rounded-xl border border-white/5 bg-[#141422] p-4 flex flex-col justify-end">
                  {/* Fake Graph */}
                  <div className="absolute bottom-0 left-0 w-full h-[60%] bg-gradient-to-t from-purple-500/20 to-transparent blur-sm rounded-b-xl" />
                  <svg className="w-full h-full drop-shadow-[0_0_10px_rgba(168,85,247,0.5)]" viewBox="0 0 100 30" preserveAspectRatio="none">
                    <path d="M0,30 L10,25 L20,28 L30,15 L40,18 L50,10 L60,12 L70,5 L80,10 L90,2 L100,5" fill="none" stroke="url(#purpleGradient)" strokeWidth="1" />
                    <defs>
                      <linearGradient id="purpleGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#8B5CF6" />
                        <stop offset="100%" stopColor="#D946EF" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-32 relative z-10">
        <div className="bg-blob blob-purple w-[700px] h-[500px] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        <div className="max-w-6xl mx-auto px-4 relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-3xl sm:text-4xl font-bold mb-6">Everything you need to manage rent</h2>
            <p className="text-gray-400 max-w-2xl mx-auto text-lg">The only platform that puts your rent collection on autopilot while keeping your data crystal clear.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i} className="glass-card rounded-2xl p-8 group">
                <div className="w-14 h-14 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-6 group-hover:glow-icon transition-all duration-300">{f.icon}</div>
                <h3 className="text-xl font-semibold text-white mb-3 group-hover:text-purple-300 transition-colors">{f.title}</h3>
                <p className="text-gray-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-32 border-t border-white/5 relative z-10">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-20">
            <h2 className="text-3xl sm:text-4xl font-bold mb-6">Start collecting in minutes</h2>
            <p className="text-gray-400 text-lg">Three simple steps to automate your rent collection.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connecting line */}
            <div className="hidden md:block absolute top-[28px] left-[15%] right-[15%] h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent z-0" />

            {steps.map((s, i) => (
              <div key={i} className="text-center relative z-10">
                <div className="w-14 h-14 rounded-full bg-[#1A1A2E] border-2 border-purple-500/40 flex items-center justify-center text-purple-400 font-bold mx-auto mb-6 glow-border shadow-[0_0_15px_rgba(139,92,246,0.3)]">{s.num}</div>
                <h3 className="text-xl font-semibold text-white mb-3">{s.title}</h3>
                <p className="text-gray-400 px-4">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-32 border-t border-white/5 relative z-10">
        <div className="bg-blob blob-pink w-[600px] h-[600px] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        <div className="max-w-6xl mx-auto px-4 relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-3xl sm:text-4xl font-bold mb-6">Transparent Pricing</h2>
            <p className="text-gray-400 text-lg">Start free. Scale as your portfolio grows.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 mt-6">
            {plans.map((plan, i) => (
              <div key={i} className={`glass-card rounded-2xl p-8 flex flex-col relative transition-all duration-300 ${i === 1 ? 'glow-border scale-105 border-purple-500/50 shadow-[0_0_40px_rgba(168,85,247,0.2)]' : i === 2 ? 'border-fuchsia-500/30' : 'hover:border-white/20 mt-0 lg:mt-4'}`}>
                {plan.badge && <span className={`absolute -top-4 left-1/2 -translate-x-1/2 min-w-max text-[11px] uppercase tracking-widest text-white px-4 py-1.5 rounded-full font-bold z-20 flex items-center justify-center leading-none ${i === 2 ? 'bg-gradient-to-r from-yellow-600 to-orange-600 shadow-[0_0_15px_rgba(234,179,8,0.5)]' : 'bg-gradient-to-r from-purple-600 to-fuchsia-600 shadow-[0_0_10px_rgba(217,70,239,0.5)]'}`}>{plan.badge}</span>}
                <div className="mb-6">
                  <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                  <p className="text-sm text-fuchsia-400 font-medium">{plan.fee}</p>
                </div>

                <div className="mb-6 p-3 rounded-lg bg-white/5 border border-white/5">
                  <p className="text-xs text-purple-300 font-medium tracking-wide">
                    {plan.platformFee}
                  </p>
                </div>

                <ul className="space-y-4 flex-1 mb-8">
                  {plan.features.map((f, j) => (
                    <li key={j} className="flex gap-3 text-sm text-gray-300 items-start">
                      <CheckCircle2 className="w-5 h-5 text-purple-400 shrink-0 glow-icon" />
                      <span className="mt-0.5">{f}</span>
                    </li>
                  ))}
                </ul>
                {user ? (
                  <Link href={`/onboarding/plans${plan.name !== "Free" ? `?plan=${plan.name}` : ""}`}>
                    <Button fullWidth size="lg" variant={i === 1 ? "primary" : "secondary"} className="text-sm sm:text-base cursor-pointer">
                      {plan.name === "Free" ? "Go to Dashboard" : plan.buttonText}
                    </Button>
                  </Link>
                ) : (
                  <Link href={`/auth/signup?plan=${plan.name}`}>
                    <Button fullWidth size="lg" variant={i === 1 ? "primary" : "secondary"} className="text-sm sm:text-base cursor-pointer">
                      {plan.buttonText}
                    </Button>
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 relative z-10">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="glass-card glow-border border-purple-500/30 rounded-3xl p-12 sm:p-20 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-600/20 to-fuchsia-600/10 pointer-events-none" />
            <h2 className="text-3xl sm:text-5xl font-bold text-white mb-6 relative z-10">Start Collecting Rent on Autopilot</h2>
            <p className="text-gray-300 mb-10 text-lg relative z-10 max-w-2xl mx-auto">Join thousands of landlords who trust RentFlow to manage their properties and streamline their cash flow.</p>
            <Link href="/auth/signup" className="relative z-10"><Button size="lg" className="px-10 py-4 text-lg">Create Free Account</Button></Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 bg-[#05050B]/80 backdrop-blur-md relative z-10">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="RentFlow Logo" className="h-16 w-auto object-contain logo-glow-pulse" />
            <span className="font-bold text-xl text-white tracking-wide">RentFlow</span>
          </div>
          <div className="flex gap-8 text-sm text-gray-500 font-medium items-center">
            <Link href="/#features" className="hover:text-purple-400 cursor-pointer transition-colors">Features</Link>
            <Link href="/#pricing" className="hover:text-purple-400 cursor-pointer transition-colors">Pricing</Link>
            <Link href="/auth/login" className="hover:text-purple-400 cursor-pointer transition-colors">Login</Link>
            <Link href="/auth/signup" className="hover:text-purple-400 cursor-pointer transition-colors">Sign Up</Link>
          </div>
          <p className="text-gray-600 text-sm">© 2026 RentFlow. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
