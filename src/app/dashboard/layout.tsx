"use client";
import { Sidebar } from '@/components/Layout/Sidebar';
import { useAuth } from '@/lib/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import { Search, Bell, CheckCircle2 } from 'lucide-react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const { user, loading } = useAuth();
    const router = useRouter();

    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [notifications, setNotifications] = useState([
        { id: 1, text: "Rent from Rahul (Apt #12) is due in 3 days.", time: "2 hours ago", read: false },
        { id: 2, text: "Platform Fee ₹29 successfully processed.", time: "1 day ago", read: false },
        { id: 3, text: "New tenant joined Skyline Apt.", time: "3 days ago", read: true },
    ]);

    const unreadCount = notifications.filter(n => !n.read).length;

    const markAllRead = () => {
        setNotifications(notifications.map(n => ({ ...n, read: true })));
    };

    const markAsRead = (id: number) => {
        setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
    };

    const notificationRef = useRef<HTMLDivElement>(null);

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
        // Mock mode: Bypass redirect
        // if (!loading && !user) {
        //     router.push('/auth/login');
        // }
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
            <div className="flex-1 lg:pl-64 flex flex-col min-h-screen relative">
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

                            {/* Dropdown Menu */}
                            {isNotificationsOpen && (
                                <div className="absolute top-[100%] mt-2 right-0 w-[320px] max-w-[calc(100vw-32px)] glass-card bg-[#111118] border border-white/10 shadow-2xl rounded-2xl z-[1000] animate-in fade-in duration-200">
                                    <div className="p-4 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                                        <h3 className="text-sm font-bold text-white">Notifications</h3>
                                        {unreadCount > 0 && (
                                            <button onClick={markAllRead} className="text-[10px] text-purple-400 font-bold uppercase tracking-wider hover:text-purple-300 transition-colors">Mark all read</button>
                                        )}
                                    </div>
                                    <div className="max-h-80 overflow-y-auto custom-scrollbar relative">
                                        {notifications.length === 0 ? (
                                            <div className="p-6 text-center text-sm text-gray-500">No recent notifications</div>
                                        ) : (
                                            <div className="divide-y divide-white/5">
                                                {notifications.map(n => (
                                                    <div key={n.id} className={`p-4 transition-colors hover:bg-white/[0.02] flex gap-3 ${!n.read ? 'bg-purple-500/5' : ''}`}>
                                                        <div className="flex-shrink-0 mt-0.5">
                                                            {n.read ? <CheckCircle2 className="w-4 h-4 text-gray-500" /> : <div className="w-2 h-2 rounded-full bg-purple-500 mt-1 shadow-[0_0_8px_rgba(168,85,247,0.6)]" />}
                                                        </div>
                                                        <div className="flex-1">
                                                            <p className={`text-sm ${n.read ? 'text-gray-400' : 'text-gray-200 font-medium'}`}>{n.text}</p>
                                                            <div className="flex items-center justify-between mt-1">
                                                                <p className="text-[10px] text-gray-500">{n.time}</p>
                                                                {!n.read && (
                                                                    <button onClick={() => markAsRead(n.id)} className="text-[10px] text-purple-400 hover:text-purple-300">Mark as read</button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Profile Menu */}
                        <div className="flex items-center gap-3 pl-6 border-l border-white/10">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-sm font-bold shadow-[0_0_15px_rgba(168,85,247,0.4)] overflow-hidden border border-white/10">
                                {demoUser.user_metadata?.avatar_url ? (
                                    <img src={demoUser.user_metadata.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                                ) : (
                                    demoUser.email?.charAt(0).toUpperCase()
                                )}
                            </div>
                            <div className="hidden sm:block">
                                <p className="text-sm font-semibold text-white">{demoUser.user_metadata?.full_name || demoUser.email?.split('@')[0]}</p>
                                <p className="text-[10px] uppercase tracking-wider font-bold text-gray-500">Landlord</p>
                            </div>
                        </div>
                        
                    </div>
                </header>

                {/* Main Content */}
                <main className="p-4 sm:p-6 lg:p-8 flex-1">
                    {children}
                </main>
            </div>
        </div>
    );
}
