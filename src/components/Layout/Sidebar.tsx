"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { LayoutDashboard, Building2, Users, CreditCard, Settings, LogOut, Bell, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useMock } from '@/lib/MockContext';

const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/dashboard/properties', label: 'Properties', icon: Building2 },
    { href: '/dashboard/tenants', label: 'Tenants', icon: Users },
    { href: '/dashboard/payments', label: 'Payments', icon: CreditCard },
    { href: '/dashboard/notifications', label: 'Notifications', icon: Bell },
    { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
    const pathname = usePathname();
    const { logout } = useAuth();
    const { openRazorpay, upgradePlan, userPlan } = useMock();
    const [mobileOpen, setMobileOpen] = useState(false);

    const sidebarContent = (
        <div className="flex flex-col h-full relative z-10">
            {/* Background Blob in inside sidebar */}
            <div className="absolute top-0 right-0 w-[200px] h-[300px] bg-blob blob-purple opacity-30 pointer-events-none" />

            {/* Logo */}
            <div className="p-6 flex items-center gap-3 relative z-10">
                <div className="w-10 h-10 flex flex-shrink-0 items-center justify-center">
                    <img src="/logo.png" alt="RentFlow Logo" className="w-full h-full object-contain drop-shadow-[0_0_12px_rgba(217,70,239,0.5)]" />
                </div>
                <span className="font-bold text-xl text-white tracking-wide">RentFlow</span>
            </div>

            {/* Nav Items */}
            <nav className="flex-1 px-4 space-y-1.5 mt-4 relative z-10">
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
            </nav>

            {/* Upgrade CTA */}
            <div className="px-4 pb-4 relative z-10">
                <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-600/20 to-fuchsia-600/10 border border-purple-500/30 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <p className="text-sm text-fuchsia-400 font-bold mb-1 relative z-10">{userPlan === 'Premium' ? 'Premium Active' : 'Upgrade to Premium'}</p>
                    <p className="text-xs text-gray-400 mb-4 relative z-10">{userPlan === 'Premium' ? 'You have unlimited features' : 'Unlock unlimited features'}</p>
                    {userPlan !== 'Premium' && (
                        <button
                            onClick={() => openRazorpay({
                                amount: 199,
                                title: "Upgrade to Premium",
                                description: "Get unlimited properties, tenants, and premium support.",
                                onSuccess: () => upgradePlan("Premium")
                            })}
                            className="w-full py-2.5 rounded-lg gradient-btn text-sm font-semibold relative z-10"
                        >
                            Get Premium - ₹199/mo
                        </button>
                    )}
                </div>
            </div>

            {/* Logout */}
            <div className="px-4 pb-6 relative z-10">
                <button
                    onClick={logout}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-gray-500 hover:text-red-400 hover:bg-red-500/10 hover:border hover:border-red-500/20 transition-all w-full group"
                >
                    <LogOut className="w-5 h-5 group-hover:drop-shadow-[0_0_8px_rgba(239,68,68,0.5)] transition-all" />
                    Logout
                </button>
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
