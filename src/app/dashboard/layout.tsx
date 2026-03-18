"use client";
import { Sidebar } from '@/components/Layout/Sidebar';
import { useAuth } from '@/lib/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import { Search, Bell, CheckCircle2, X } from 'lucide-react';
import { useMock } from '@/lib/MockContext';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const { user, loading } = useAuth();
    const router = useRouter();
    const { userPlan, planExpiryDate, notifications, markNotificationAsRead, markAllNotificationsAsRead } = useMock();

    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const unreadCount = notifications.filter(n => !n.read).length;

    const notificationRef = useRef<HTMLDivElement>(null);

    const daysRemaining = planExpiryDate ? Math.ceil((new Date(planExpiryDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24)) : null;

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
                setIsNotificationsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (!loading && !user) {
            router.push('/auth/login');
        }
    }, [user, loading, router]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-transparent">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-600 to-violet-600 animate-pulse" />
                    <p className="text-gray-500 text-sm">Loading...</p>
                </div>
            </div>
        );
    }

    const demoUser = user || { email: 'mockadmin@rentflow.com', user_metadata: { avatar_url: null, full_name: null } } as any;

    return (
        <div className="min-h-screen bg-transparent flex">
            <Sidebar />
            <div className="flex-1 lg:pl-64 flex flex-col min-h-screen relative overflow-hidden">
                {/* Expiry Banner */}
                {daysRemaining !== null && daysRemaining <= 5 && (
                    <div className="bg-red-500/20 border-b border-red-500/50 text-red-100 text-center text-[13px] py-1.5 font-bold w-full backdrop-blur-md flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(239,68,68,0.2)]">
                        ⚠️ Notice: Your {userPlan} plan expires in {daysRemaining} days. Please top-up to avoid service interruption.
                    </div>
                )}

                {/* Top Bar */}
                <header className="sticky top-0 z-50 h-[72px] bg-[#0A0A10]/95 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-6 lg:px-10">
                    <div className="flex-1 max-w-xl hidden sm:block">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                            <input
                                type="text"
                                placeholder="Search tenants, properties..."
                                className="w-full pl-10 pr-4 py-2 border border-white/5 bg-transparent rounded-lg text-sm text-gray-300 placeholder-gray-500 focus:outline-none focus:border-purple-500/50 transition-colors"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-6 ml-auto">
                        
                        {/* Notifications */}
                        <div className="relative" ref={notificationRef}>
                            <button 
                                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)} 
                                className="relative p-2 text-gray-400 hover:text-white transition-colors focus:outline-none rounded-full hover:bg-white/5"
                            >
                                <Bell className="w-5 h-5" />
                                {unreadCount > 0 && (
                                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
                                )}
                            </button>
                        </div>

                        {/* Profile Menu */}
                        <div className="flex items-center gap-3 pl-6 border-l border-white/10">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-sm font-bold shadow-[0_0_15px_rgba(168,85,247,0.4)] overflow-hidden border border-white/10">
                                {demoUser.user_metadata?.avatar_url ? (
                                    <img src={demoUser.user_metadata.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                                ) : (
                                    (demoUser.email?.charAt(0) || 'U').toUpperCase()
                                )}
                            </div>
                            <div className="hidden sm:block">
                                <p className="text-sm font-semibold text-white">{demoUser.user_metadata?.full_name || demoUser.email?.split('@')[0] || 'User'}</p>
                                <p className="text-[10px] uppercase tracking-wider font-bold text-gray-500">Landlord</p>
                            </div>
                        </div>
                        
                    </div>
                </header>

                {/* Main Content */}
                <main className="p-4 sm:p-6 lg:p-8 flex-1 overflow-x-hidden">
                    {children}
                </main>
            </div>

            {/* Slide-over Menu for Notifications (Root Level) */}
            {isNotificationsOpen && (
                <>
                    <div className="fixed inset-0 bg-black/60 z-[99998] backdrop-blur-sm transition-opacity" onClick={() => setIsNotificationsOpen(false)} />
                    <div className="fixed top-0 right-0 h-full w-[360px] max-w-[calc(100vw-32px)] glass-card bg-[#111118]/95 backdrop-blur-3xl border-l border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] z-[99999] animate-in slide-in-from-right duration-300 flex flex-col">
                        <div className="p-5 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                            <h3 className="text-lg font-bold text-white tracking-tight">Notifications</h3>
                            <div className="flex items-center gap-3">
                                {unreadCount > 0 && (
                                    <button onClick={markAllNotificationsAsRead} className="text-[10px] text-fuchsia-400 font-bold uppercase tracking-wider hover:text-fuchsia-300 transition-colors">Mark all read</button>
                                )}
                                <button onClick={() => setIsNotificationsOpen(false)} className="text-gray-400 hover:text-white p-1.5 hover:bg-red-500/20 rounded-lg transition-all focus:outline-none">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto custom-scrollbar relative">
                            {notifications.length === 0 ? (
                                <div className="p-12 pl-10 text-center text-sm text-gray-500 flex flex-col items-center justify-center">
                                    <Bell className="w-10 h-10 mb-4 opacity-20" />
                                    No recent notifications
                                </div>
                            ) : (
                                <div className="divide-y divide-white/5">
                                    {notifications.map(n => (
                                        <div key={n.id} className={`p-5 transition-colors hover:bg-white/[0.02] flex gap-3.5 group cursor-default ${!n.read ? 'bg-fuchsia-500/[0.03]' : ''}`}>
                                            <div className="flex-shrink-0 mt-0.5 relative z-10 w-4">
                                                {n.read ? <CheckCircle2 className="w-4 h-4 text-gray-500" /> : <div className="w-2.5 h-2.5 rounded-full bg-fuchsia-500 mt-0.5 shadow-[0_0_10px_rgba(217,70,239,0.8)]" />}
                                            </div>
                                            <div className="flex-1 relative z-10">
                                                <p className={`text-[13px] leading-relaxed tracking-wide ${n.read ? 'text-gray-400' : 'text-gray-100 font-semibold'}`}>{n.title || n.desc}</p>
                                                <div className="flex items-center justify-between mt-2">
                                                    <p className="text-[10px] text-gray-600 font-mono tracking-tighter uppercase font-bold">{n.time}</p>
                                                     {!n.read && (
                                                        <button 
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                markNotificationAsRead(n.id);
                                                            }} 
                                                            className="text-[10px] text-fuchsia-400 hover:text-fuchsia-300 font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity"
                                                        >
                                                            Mark as read
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
