"use client";
import { Users, Building2, CreditCard, Settings, LayoutDashboard, HelpCircle, LogOut, Menu, X, Search } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const adminNav = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/users', label: 'Users', icon: Users },
    { href: '/admin/properties', label: 'Properties', icon: Building2 },
    { href: '/admin/transactions', label: 'Transactions', icon: CreditCard },
    { href: '/admin/landlords', label: 'Landlords', icon: Users },
    { href: '/admin/tenants', label: 'Tenants', icon: Users },
    { href: '/admin/support', label: 'Support', icon: HelpCircle },
    { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const [mobOpen, setMobOpen] = useState(false);

    const sidebar = (
        <div className="flex flex-col h-full bg-black/40 backdrop-blur-3xl border-r border-white/5">
            {/* Window Controls */}
            <div className="p-6 flex gap-1.5 border-b border-white/[0.03] bg-white/[0.02] mb-4">
                <div className="w-3 h-3 rounded-full bg-[#FF5F56] shadow-[0_0_10px_rgba(255,95,86,0.4)]" />
                <div className="w-3 h-3 rounded-full bg-[#FFBD2E] shadow-[0_0_10px_rgba(255,189,46,0.3)]" />
                <div className="w-3 h-3 rounded-full bg-[#27C93F] shadow-[0_0_10px_rgba(39,201,63,0.3)]" />
            </div>

            <div className="px-6 py-2 flex items-center gap-3">
                <div className="w-8 h-8 flex flex-shrink-0 items-center justify-center p-1.5 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg shadow-lg shadow-purple-500/20">
                    <img src="/logo.png" alt="Logo" className="w-full h-full object-contain invert opacity-90" />
                </div>
                <span className="font-bold text-lg text-white/90 tracking-tight">Super Admin</span>
            </div>

            <nav className="flex-1 px-4 space-y-1.5 mt-8 overflow-y-auto custom-scrollbar">
                {adminNav.map(item => {
                    const active = pathname === item.href || (item.href !== '/admin' && pathname?.startsWith(item.href));
                    return (
                        <Link 
                            key={item.href} 
                            href={item.href} 
                            onClick={() => setMobOpen(false)} 
                            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-300 group ${
                                active 
                                ? 'bg-white/10 text-white border border-white/10 shadow-[0_4px_12px_rgba(0,0,0,0.2)] backdrop-blur-md' 
                                : 'text-gray-400 hover:text-gray-200 hover:bg-white/5 border border-transparent'
                            }`}
                        >
                            <item.icon className={`w-4 h-4 transition-colors ${active ? 'text-white' : 'text-gray-500 group-hover:text-gray-300'}`} />
                            {item.label}
                        </Link>
                    );
                })}
            </nav>

            <div className="px-4 pb-8 border-t border-white/5 pt-6 mt-4">
                <button className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-[13px] font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-all w-full group">
                    <LogOut className="w-4 h-4 text-gray-500 group-hover:text-red-400 transition-colors" /> Logout
                </button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#0A0A0F] text-white flex overflow-hidden font-inter selection:bg-purple-500/30">
            {/* Background Gradients */}
            <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden -z-10">
                <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/[0.08] blur-[150px] rounded-full" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/[0.08] blur-[150px] rounded-full" />
                <div className="absolute top-[20%] left-[10%] w-[30%] h-[30%] bg-indigo-500/[0.05] blur-[120px] rounded-full" />
            </div>

            {/* Mobile Toggle */}
            <button onClick={() => setMobOpen(!mobOpen)} className="fixed top-6 left-6 z-[60] lg:hidden p-2 rounded-xl bg-white/5 border border-white/10 backdrop-blur-md text-gray-300">
                {mobOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {/* Mobile Sidebar Overlay */}
            {mobOpen && (
                <div 
                    className="fixed inset-0 bg-black/60 backdrop-blur-md z-40 lg:hidden transition-all duration-500"
                    onClick={() => setMobOpen(false)}
                />
            )}

            <aside className={`fixed inset-y-0 left-0 z-50 w-72 lg:static lg:translate-x-0 transition-all duration-500 ease-in-out ${mobOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                {sidebar}
            </aside>

            <main className="flex-1 w-full lg:w-auto h-screen overflow-y-auto custom-scrollbar relative">
                {/* Dashboard Global Header */}
                <header className="sticky top-0 z-40 bg-[#0A0A0F]/60 backdrop-blur-2xl border-b border-white/[0.03] px-6 py-5 flex items-center justify-between shadow-2xl">
                    <div className="flex items-center gap-4">
                        <div className="lg:hidden w-10" /> {/* Spacer for mobile menu button */}
                        <h2 className="text-xl font-bold text-white tracking-tight">Dashboard Overview</h2>
                    </div>
                    
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2 pr-6 border-r border-white/5">
                            <button className="p-2.5 rounded-xl bg-white/[0.03] text-gray-400 hover:text-white transition-all hover:bg-white/5 group relative">
                                <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-[#0A0A0F] shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
                                <Menu className="w-4.5 h-4.5 group-hover:scale-110 transition-transform" />
                            </button>
                            <button className="p-2.5 rounded-xl bg-white/[0.03] text-gray-400 hover:text-white transition-all hover:bg-white/5 group">
                                <Search className="w-4.5 h-4.5 group-hover:scale-110 transition-transform" />
                            </button>
                        </div>
                        
                        <div className="flex items-center gap-4">
                            <div className="text-right hidden md:block">
                                <p className="text-[13px] font-bold text-white tracking-tight">Welcome, Admin!</p>
                                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                            </div>
                            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 p-[1.5px] shadow-2xl shadow-purple-500/20 group cursor-pointer">
                                <div className="w-full h-full rounded-[14px] bg-[#0A0A0F] flex items-center justify-center overflow-hidden ring-1 ring-white/10 group-hover:ring-white/20 transition-all">
                                    <img src="https://ui-avatars.com/api/?name=Admin&background=random" alt="Admin" className="w-full h-full object-cover scale-110" />
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                <div className="p-6 md:p-8">
                    {children}
                </div>
            </main>
        </div>
    );
}
