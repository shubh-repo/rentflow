"use client";
import { useState } from 'react';
import { Send, Megaphone, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { toast } from 'react-hot-toast';

export function BroadcastForm() {
    const [title, setTitle] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleBroadcast = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!message.trim() || !title.trim()) {
            toast.error("Title and Message are required");
            return;
        }

        setLoading(true);

        try {
            const { data: { user } } = await supabase.auth.getUser();
            
            const { error } = await supabase
                .from('system_announcements')
                .insert([{ 
                    title: title.trim(),
                    message: message.trim(), 
                    admin_id: user?.id,
                    type: 'announcement'
                }]);

            if (error) throw error;

            setTitle('');
            setMessage('');
            toast.success("Broadcast Dispatched to all Landlords");
        } catch (err) {
            console.error('Broadcast error:', err);
            toast.error("Failed to Dispatch Broadcast");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="glass-card border-white/5 rounded-[32px] p-8 bg-white/[0.02] backdrop-blur-3xl overflow-hidden relative group shadow-2xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-[80px] -z-10 group-hover:bg-indigo-500/10 transition-all duration-700" />
            
            <div className="flex items-center gap-4 mb-6">
                <div className="p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20">
                    <Megaphone className="w-5 h-5 text-indigo-400" />
                </div>
                <div>
                    <h2 className="text-lg font-bold text-white tracking-tight">Global Broadcast</h2>
                    <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">Alert all landlords across India</p>
                </div>
            </div>

            <form onSubmit={handleBroadcast} className="space-y-4">
                <input 
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Broadcast Title (e.g., System Update)"
                    className="w-full px-6 py-4 bg-white/[0.03] border border-white/5 rounded-[22px] text-sm text-white placeholder-gray-600 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/40 backdrop-blur-xl transition-all shadow-inner"
                />
                
                <textarea 
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Type your system-wide announcement here..."
                    className="w-full h-24 px-6 py-4 bg-white/[0.03] border border-white/5 rounded-[22px] text-sm text-white placeholder-gray-600 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/40 backdrop-blur-xl transition-all shadow-inner resize-none"
                />

                <div className="flex items-center justify-end">
                    <button 
                        type="submit"
                        disabled={loading || !message.trim() || !title.trim()}
                        className="px-8 py-3.5 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-[11px] font-black uppercase tracking-[0.2em] text-white shadow-2xl shadow-indigo-500/20 hover:scale-[1.03] active:scale-[0.97] transition-all disabled:opacity-50 disabled:hover:scale-100 flex items-center gap-3 group/btn"
                    >
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform duration-300" />}
                        {loading ? "Dispatching..." : "Publish Broadcast"}
                    </button>
                </div>
            </form>
        </div>
    );
}
