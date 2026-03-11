"use client";
import { Users, Building2, CreditCard, Settings, LayoutDashboard, HelpCircle, LogOut, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const adminNav = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/landlords', label: 'Landlords', icon: Users },
    { href: '/admin/transactions', label: 'Transactions', icon: CreditCard },
    { href: '/admin/properties', label: 'Properties', icon: Building2 },
    { href: '/admin/support', label: 'Support', icon: HelpCircle },
    { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const [mobOpen, setMobOpen] = useState(false);

    const sidebar = (
        <div className="flex flex-col h-full bg-[#05050B]/60 backdrop-blur-3xl">
            <div className="p-6 flex items-center gap-3">
                <div className="w-10 h-10 flex flex-shrink-0 items-center justify-center"><img src="/logo.png" alt="RentFlow Logo" className="w-full h-full object-contain drop-shadow-[0_0_12px_rgba(217,70,239,0.5)]" /></div>
                <div><span className="font-bold text-base text-white block">RentFlow</span><span className="text-xs text-gray-500">Admin Panel</span></div>
            </div>
            <nav className="flex-1 px-3 space-y-1 mt-2">
                {adminNav.map(item => {
                    const active = pathname === item.href || (item.href !== '/admin' && pathname?.startsWith(item.href));
                    return (
                        <Link key={item.href} href={item.href} onClick={() => setMobOpen(false)} className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${active ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20 glow-border shadow-[0_0_15px_rgba(168,85,247,0.15)]' : 'text-gray-400 hover:text-gray-200 hover:bg-white/5 border border-transparent'}`}>
                            <item.icon className={`w-5 h-5 ${active ? 'text-purple-400 glow-icon' : 'text-gray-500'}`} />{item.label}
                        </Link>
                    );
                })}
            </nav>
            <div className="px-4 pb-6">
                <button className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-gray-500 hover:text-red-400 hover:bg-red-500/5 transition-all w-full"><LogOut className="w-5 h-5" /> Logout</button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-transparent flex">
            {/* Mobile Toggle */}
            <button onClick={() => setMobOpen(!mobOpen)} className="fixed top-4 left-4 z-50 lg:hidden p-2 rounded-lg glass-panel border-white/5 text-gray-300">
                {mobOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {mobOpen && <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden" onClick={() => setMobOpen(false)} />}

            <aside className={`fixed top-0 left-0 h-full w-64 bg-transparent border-r border-white/5 z-50 transform transition-transform lg:translate-x-0 lg:static ${mobOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                {sidebar}
            </aside>

            <main className="flex-1 w-full lg:w-auto overflow-x-hidden">
                {children}
            </main>
        </div>
    );
}
