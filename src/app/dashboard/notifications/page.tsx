"use client";
import { CheckCircle2, AlertCircle, CreditCard, Clock } from 'lucide-react';
import { useMock } from '@/lib/MockContext';
import { useState } from 'react';

const iconMap: Record<string, React.ReactNode> = {
    payment: <CreditCard className="w-4 h-4 text-green-400" />,
    warning: <AlertCircle className="w-4 h-4 text-red-400" />,
    reminder: <Clock className="w-4 h-4 text-yellow-400" />,
    info: <CheckCircle2 className="w-4 h-4 text-purple-400" />,
};

const bgMap: Record<string, string> = {
    payment: "bg-green-500/10 border-green-500/20",
    warning: "bg-red-500/10 border-red-500/20",
    reminder: "bg-yellow-500/10 border-yellow-500/20",
    info: "bg-purple-500/10 border-purple-500/20",
};

export default function NotificationsPage() {
    const { notifications, markNotificationAsRead, markAllNotificationsAsRead } = useMock();
    const [filter, setFilter] = useState<'all' | 'unread'>('all');

    const filteredNotifications = filter === 'unread' 
        ? notifications.filter(n => !n.read) 
        : notifications;

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-white tracking-tight">Notifications Center</h1>
                    <p className="text-sm text-gray-500 mt-1 uppercase tracking-widest text-[10px] font-bold">Activity & Alerts</p>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="flex p-1 bg-white/[0.03] border border-white/5 rounded-xl">
                        <button 
                            onClick={() => setFilter('all')}
                            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${filter === 'all' ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/20' : 'text-gray-500 hover:text-gray-300'}`}
                        >
                            All
                        </button>
                        <button 
                            onClick={() => setFilter('unread')}
                            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${filter === 'unread' ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/20' : 'text-gray-500 hover:text-gray-300'}`}
                        >
                            Unread
                        </button>
                    </div>
                    <button 
                        onClick={markAllNotificationsAsRead}
                        className="px-4 py-2.5 rounded-xl border border-purple-500/30 text-purple-400 text-xs font-bold hover:bg-purple-500/10 transition-all ml-auto"
                    >
                        Mark all as read
                    </button>
                </div>
            </div>

            <div className="space-y-3">
                {filteredNotifications.length === 0 ? (
                    <div className="glass-card rounded-2xl p-12 text-center border-white/5 bg-white/[0.02]">
                        <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                            <CheckCircle2 className="w-8 h-8 text-gray-600" />
                        </div>
                        <p className="text-gray-400 font-bold tracking-tight">Everything is up to date!</p>
                        <p className="text-xs text-gray-600 mt-1">Check back later for new alerts.</p>
                    </div>
                ) : (
                    filteredNotifications.map(n => (
                        <div 
                            key={n.id} 
                            onClick={() => !n.read && markNotificationAsRead(n.id)}
                            className={`glass-card rounded-2xl p-5 flex items-start gap-5 transition-all duration-300 cursor-pointer group bg-white/[0.02] ${n.read ? 'border-white/5 opacity-80' : 'border-purple-500/20 bg-purple-500/[0.03] shadow-[0_0_20px_rgba(168,85,247,0.05)]'}`}
                        >
                            <div className={`p-3 rounded-xl border ${bgMap[n.type]} transition-transform group-hover:scale-110 duration-500`}>
                                {iconMap[n.type]}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-4">
                                    <h3 className={`text-sm tracking-tight ${n.read ? 'text-gray-400 font-medium' : 'text-white font-bold'}`}>
                                        {n.title}
                                    </h3>
                                    {!n.read && (
                                        <div className="flex items-center gap-2">
                                            <span className="w-2 h-2 bg-purple-500 rounded-full shadow-[0_0_8px_rgba(168,85,247,0.6)]" />
                                            <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest italic">New</span>
                                        </div>
                                    )}
                                </div>
                                <p className={`text-sm mt-1 leading-relaxed ${n.read ? 'text-gray-500' : 'text-gray-300'}`}>
                                    {n.desc}
                                </p>
                                <div className="flex items-center justify-between mt-4">
                                    <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">{n.time}</p>
                                    {!n.read && (
                                        <button 
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                markNotificationAsRead(n.id);
                                            }}
                                            className="text-[10px] text-purple-500 font-black uppercase tracking-[0.15em] opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            Mark as read
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
