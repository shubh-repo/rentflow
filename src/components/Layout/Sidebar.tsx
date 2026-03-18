"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import {
    LayoutDashboard, Building2, Users, CreditCard, Settings, LogOut, Bell, Menu, X,
    ShieldCheck, HelpCircle, BedDouble, UtensilsCrossed, Wrench, FileText
} from 'lucide-react';
import { useState } from 'react';
import { useMock } from '@/lib/MockContext';
import { supabase } from '@/lib/supabase';

const baseNavItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/dashboard/properties', label: 'Properties', icon: Building2 },
    { href: '/dashboard/tenants', label: 'Tenants', icon: Users },
    { href: '/dashboard/payments', label: 'Payments', icon: CreditCard },
    { href: '/dashboard/notifications', label: 'Notifications', icon: Bell },
    { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

const hostelPgNavItems = [
    { href: '/dashboard/beds', label: 'Bed Management', icon: BedDouble },
    { href: '/dashboard/mess', label: 'Mess Fees', icon: UtensilsCrossed },
];

const homeCommercialNavItems = [
    { href: '/dashboard/maintenance', label: 'Maintenance', icon: Wrench },
    { href: '/dashboard/documents', label: 'Lease Documents', icon: FileText },
];

export function Sidebar() {
    const pathname = usePathname();
    const { isAdmin } = useAuth();
    const { openRazorpay, upgradePlan, userPlan, planExpiryDate, propertyType } = useMock();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [upgradeDuration, setUpgradeDuration] = useState(1);

    // Build nav items based on property type
    const categoryItems = propertyType === 'hostel_pg' ? hostelPgNavItems : homeCommercialNavItems;

    // Insert category items after the base items (before Settings)
    const navItems = [
        ...baseNavItems.slice(0, 4), // Dashboard, Properties, Tenants, Payments
        ...categoryItems,
        ...baseNavItems.slice(4), // Notifications, Settings
    ];

    const sidebarContent = (
        <div className="flex flex-col h-full relative z-10">
            {/* Background Blob */}
            <div className="absolute top-0 right-0 w-[200px] h-[300px] bg-blob blob-purple opacity-30 pointer-events-none" />

            {/* Logo */}
            <div className="p-6 flex items-center gap-3 relative z-10">
                <img src="/logo.png" alt="RentFlow Logo" className="h-16 w-auto object-contain logo-glow-pulse" />
                <span className="font-bold text-xl text-white tracking-wide">RentFlow</span>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                    const isActive = item.href === '/dashboard'
                        ? pathname === '/dashboard'
                        : (pathname === item.href || pathname?.startsWith(item.href + '/'));
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-300 group ${isActive
                                ? 'bg-purple-500/15 text-fuchsia-400 border border-purple-500/30 shadow-[0_0_15px_rgba(168,85,247,0.15)] glow-border'
                                : 'text-gray-400 hover:text-gray-200 hover:bg-white/5 border border-transparent hover:border-white/5'
                                }`}
                        >
                            <item.icon className={`w-5 h-5 transition-transform duration-300 ${isActive ? 'text-fuchsia-400 glow-icon scale-110' : 'text-gray-500 group-hover:text-gray-300'}`} />
                            {item.label}
                        </Link>
                    );
                })}

                {(userPlan === 'Pro' || userPlan === 'Premium') && (
                    <Link
                        href="/dashboard/support"
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-300 group ${pathname?.startsWith('/dashboard/support')
                            ? 'bg-purple-500/15 text-fuchsia-400 border border-purple-500/30 shadow-[0_0_15px_rgba(168,85,247,0.15)] glow-border'
                            : 'text-gray-400 hover:text-gray-200 hover:bg-white/5 border border-transparent hover:border-white/5'
                            }`}
                    >
                        <HelpCircle className={`w-5 h-5 transition-transform duration-300 ${pathname?.startsWith('/dashboard/support') ? 'text-fuchsia-400 glow-icon scale-110' : 'text-gray-500 group-hover:text-gray-300'}`} />
                        Support
                    </Link>
                )}

                {isAdmin && (
                    <Link
                        href="/admin"
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all duration-300 group ${pathname?.startsWith('/admin')
                            ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                            : 'text-amber-500/60 hover:text-amber-400 hover:bg-amber-500/5'
                            }`}
                    >
                        <ShieldCheck className={`w-5 h-5 ${pathname?.startsWith('/admin') ? 'text-amber-400' : 'text-amber-500/60'}`} />
                        Admin Portal
                    </Link>
                )}
            </nav>

            {/* Bottom Actions */}
            <div className="mt-auto flex flex-col w-full relative z-10">
                {/* Upgrade CTA */}
                <div className="px-4 pb-4">
                    <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-600/20 to-fuchsia-600/10 border border-purple-500/30 relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        <p className="text-sm text-fuchsia-400 font-bold mb-1 relative z-10">
                            {planExpiryDate && userPlan !== 'Free'
                                ? `Expires in ${Math.max(0, Math.ceil((new Date(planExpiryDate).getTime() - new Date().getTime()) / 86400000))} Days`
                                : `Plan: ${userPlan}`}
                        </p>
                        <p className="text-xs text-gray-400 mb-4 relative z-10">{userPlan === 'Premium' ? 'You have unlimited features' : 'Unlock unlimited features'}</p>
                        {userPlan !== 'Premium' && (
                            <div className="flex flex-col gap-2 relative z-10">
                                <select
                                    value={upgradeDuration}
                                    onChange={(e) => setUpgradeDuration(Number(e.target.value))}
                                    className="w-full bg-[#05050B]/80 border border-purple-500/20 rounded-lg text-sm text-gray-300 px-3 py-2 outline-none focus:border-purple-500/50"
                                >
                                    <option value={1}>1 Month - ₹199</option>
                                    <option value={3}>3 Months - ₹499</option>
                                    <option value={6}>6 Months - ₹899</option>
                                    <option value={12}>12 Months - ₹1,499</option>
                                </select>
                                <button
                                    onClick={() => openRazorpay({
                                        amount: upgradeDuration === 1 ? 199 : upgradeDuration === 3 ? 499 : upgradeDuration === 6 ? 899 : 1499,
                                        title: "Upgrade to Premium",
                                        description: `Get unlimited features for ${upgradeDuration} month(s).`,
                                        onSuccess: () => upgradePlan("Premium", upgradeDuration)
                                    })}
                                    className="w-full py-2.5 rounded-lg gradient-btn text-sm font-semibold"
                                >
                                    Get Premium
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Logout */}
                <div className="px-4 pb-6">
                    <button
                        onClick={async () => {
                            await supabase.auth.signOut();
                            window.location.href = '/auth/login';
                        }}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-gray-500 hover:text-red-400 hover:bg-red-500/10 hover:border hover:border-red-500/20 transition-all w-full group"
                    >
                        <LogOut className="w-5 h-5 group-hover:drop-shadow-[0_0_8px_rgba(239,68,68,0.5)] transition-all" />
                        Logout
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <>
            {/* Mobile Hamburger */}
            <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="fixed top-4 left-4 z-50 lg:hidden p-2.5 rounded-xl glass-card text-gray-300"
            >
                {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            {/* Mobile Overlay */}
            {mobileOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
            )}

            {/* Sidebar - Mobile */}
            <aside className={`fixed top-0 left-0 h-full w-72 bg-[#0A0A16]/95 backdrop-blur-2xl border-r border-white/5 z-50 transform transition-transform duration-300 lg:hidden ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                {sidebarContent}
            </aside>

            {/* Sidebar - Desktop */}
            <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:w-64 bg-[#05050B]/60 backdrop-blur-2xl border-r border-white/5 z-40">
                {sidebarContent}
            </aside>
        </>
    );
}
