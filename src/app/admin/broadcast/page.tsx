"use client";
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Send, Megaphone, Clock, Trash2, Loader2, Info, Users, CheckCircle2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function BroadcastPage() {
    const [message, setMessage] = useState('');
    const [title, setTitle] = useState('');
    const [type, setType] = useState('info'); // info, warning, success
    const [loading, setLoading] = useState(false);
    const [announcements, setAnnouncements] = useState<any[]>([]);
    const [fetchLoading, setFetchLoading] = useState(true);

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    async function fetchAnnouncements() {
        try {
            const { data } = await supabase
                .from('system_announcements')
                .select('*')
                .order('created_at', { ascending: false });
            if (data) setAnnouncements(data);
        } catch (err) {
            console.error("Fetch error:", err);
        } finally {
            setFetchLoading(false);
        }
    }

    async function handleBroadcast(e: React.FormEvent) {
        e.preventDefault();
        if (!message || !title) return;
        
        setLoading(true);
        try {
            const { error } = await supabase
                .from('system_announcements')
                .insert({
                    title,
                    message,
                    type,
                    created_at: new Date().toISOString()
                });

            if (error) throw error;
            
            toast.success("Broadcast sent to all users!");
            setMessage('');
            setTitle('');
            fetchAnnouncements();
        } catch (err) {
            console.error("Broadcast failed:", err);
            toast.error("Failed to send broadcast");
        } finally {
            setLoading(false);
        }
    }

    async function deleteAnnouncement(id: string) {
        try {
            const { error } = await supabase.from('system_announcements').delete().eq('id', id);
            if (error) throw error;
            setAnnouncements(prev => prev.filter(a => a.id !== id));
            toast.success("Announcement removed");
        } catch (err) {
            toast.error("Delete failed");
        }
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white tracking-tight">System Broadcast</h1>
                    <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest text-[10px] font-bold">Global Notifications Engine</p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20">
                    <Users className="w-4 h-4 text-purple-400" />
                    <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Active nodes: 1,240</span>
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
                {/* Form */}
                <div className="glass-card border-white/5 rounded-[32px] p-8 bg-white/[0.02] backdrop-blur-3xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 blur-[80px] -z-10" />
                    
                    <h2 className="text-[11px] font-black text-white mb-8 border-b border-white/5 pb-4 uppercase tracking-[0.2em] italic flex items-center gap-3">
                        <Megaphone className="w-4 h-4 text-purple-400" />
                        Compose Announcement
                    </h2>

                    <form onSubmit={handleBroadcast} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-2">Broadcast Title</label>
                            <input 
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="e.g. Server Maintenance"
                                className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-6 py-4 text-white font-bold placeholder:text-gray-700 focus:outline-none focus:ring-4 focus:ring-purple-500/10 transition-all"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-2">Message Payload</label>
                            <textarea 
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                rows={4}
                                placeholder="Describe the update..."
                                className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-6 py-4 text-white font-medium placeholder:text-gray-700 focus:outline-none focus:ring-4 focus:ring-purple-500/10 transition-all resize-none"
                            />
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            {['info', 'warning', 'success'].map((t) => (
                                <button
                                    key={t}
                                    type="button"
                                    onClick={() => setType(t)}
                                    className={`py-3 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all ${
                                        type === t 
                                        ? t === 'info' ? 'bg-blue-500/20 text-blue-400 border-blue-500/40 shadow-lg shadow-blue-500/10' 
                                          : t === 'warning' ? 'bg-orange-500/20 text-orange-400 border-orange-500/40 shadow-lg shadow-orange-500/10'
                                          : 'bg-green-500/20 text-green-400 border-green-500/40 shadow-lg shadow-green-500/10'
                                        : 'bg-white/5 border-white/5 text-gray-600 hover:bg-white/10'
                                    }`}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>

                        <button 
                            disabled={loading || !title || !message}
                            className="w-full py-5 rounded-2xl bg-gradient-to-r from-purple-500 via-indigo-600 to-blue-600 text-white text-[11px] font-black uppercase tracking-[0.3em] flex items-center justify-center gap-4 group/btn hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform" />}
                            Execute Broadcast
                        </button>
                    </form>
                </div>

                {/* History */}
                <div className="space-y-4">
                    <h2 className="text-[11px] font-black text-gray-500 mb-2 uppercase tracking-widest ml-2">Previous Echoes</h2>
                    {fetchLoading ? (
                        <div className="h-32 flex items-center justify-center">
                            <Loader2 className="w-6 h-6 text-gray-700 animate-spin" />
                        </div>
                    ) : announcements.length === 0 ? (
                        <div className="p-8 text-center glass-card border-white/5 bg-white/[0.01] rounded-3xl">
                             <p className="text-[10px] font-bold text-gray-600 uppercase">Silence in the air...</p>
                        </div>
                    ) : (
                        announcements.map((a) => (
                            <div key={a.id} className="glass-card border-white/5 rounded-[24px] p-5 bg-white/[0.03] backdrop-blur-3xl hover:bg-white/[0.05] transition-all flex items-start gap-4 group">
                                <div className={`p-2.5 rounded-xl border ${
                                    a.type === 'info' ? 'bg-blue-500/10 border-blue-500/20 text-blue-400'
                                    : a.type === 'warning' ? 'bg-orange-500/10 border-orange-500/20 text-orange-400'
                                    : 'bg-green-500/10 border-green-500/20 text-green-400'
                                }`}>
                                    {a.type === 'info' ? <Info className="w-4 h-4" /> 
                                    : a.type === 'warning' ? <Megaphone className="w-4 h-4" />
                                    : <CheckCircle2 className="w-4 h-4" />}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-sm font-bold text-white truncate">{a.title}</h3>
                                        <div className="flex items-center gap-3">
                                            <span className="text-[8px] font-black text-gray-600 uppercase tracking-widest whitespace-nowrap">{new Date(a.created_at).toLocaleDateString()}</span>
                                            <button 
                                                onClick={() => deleteAnnouncement(a.id)}
                                                className="p-2 text-gray-600 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                    <p className="text-[11px] text-gray-500 mt-1 line-clamp-2">{a.message}</p>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
