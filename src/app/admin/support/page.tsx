"use client";
import { useState, useEffect } from 'react';
import { useMock } from '@/lib/MockContext';
import { supabase } from '@/lib/supabase';
import { toast } from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { HelpCircle, Search, Clock, CheckCircle2, AlertCircle, MessageSquare, Send, X, Loader2, Mail, ArrowUpRight } from 'lucide-react';

const priorityMap: Record<string, string> = { 
    High: "text-red-400 bg-red-500/10 border-red-500/30", 
    Medium: "text-yellow-400 bg-yellow-500/10 border-yellow-500/30", 
    Low: "text-blue-400 bg-blue-500/10 border-blue-500/30" 
};

const statusMap: Record<string, string> = { 
    Open: "text-red-400 bg-red-500/10 border-red-500/30", 
    "In Progress": "text-yellow-400 bg-yellow-500/10 border-yellow-500/30", 
    Resolved: "text-green-400 bg-green-500/10 border-green-500/30" 
};

export default function SupportPage() {
    const { tickets: mockTickets } = useMock();
    const [tickets, setTickets] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [replyingTo, setReplyingTo] = useState<any | null>(null);
    const [replyMessage, setReplyMessage] = useState("");
    const [sending, setSending] = useState(false);
    const [search, setSearch] = useState("");

    useEffect(() => {
        const fetchTickets = async () => {
            try {
                const { data, error } = await supabase
                    .from('support_tickets')
                    .select('*')
                    .order('created_at', { ascending: false });
                
                if (error) throw error;
                if (data && data.length > 0) {
                    setTickets(data);
                } else {
                    setTickets(mockTickets);
                }
            } catch (err) {
                console.error("Support fetch error:", err);
                setTickets(mockTickets);
            } finally {
                setLoading(false);
            }
        };
        fetchTickets();
    }, [mockTickets]);

    const handleSendReply = async () => {
        if (!replyMessage.trim()) return;
        setSending(true);
        try {
            const response = await fetch('/api/email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    to: replyingTo.user_email || 'user@example.com',
                    subject: `Re: ${replyingTo.subject}`,
                    html: `<div style="font-family: sans-serif; padding: 20px;">
                            <p>Hello,</p>
                            <p>${replyMessage}</p>
                            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
                            <p style="font-size: 12px; color: #666;">RentFlow Support Center</p>
                          </div>`
                })
            });

            const { error } = await supabase
                .from('support_tickets')
                .update({ status: 'Resolved' })
                .eq('id', replyingTo.id);

            if (error) throw error;

            toast.success("Reply Sent & Ticket Resolved");
            setTickets(prev => prev.map(t => t.id === replyingTo.id ? { ...t, status: 'Resolved' } : t));
            setReplyingTo(null);
            setReplyMessage("");
        } catch (err) {
            toast.error("Failed to send reply");
        } finally {
            setSending(false);
        }
    };

    const filteredTickets = tickets.filter(t => 
        t.user_name.toLowerCase().includes(search.toLowerCase()) || 
        t.subject.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-2xl font-bold text-white tracking-tight">Resolution Center</h1>
                    <p className="text-sm text-gray-500 mt-1 uppercase tracking-widest text-[10px] font-bold">Platform Support & Escalations</p>
                </div>
                
                <div className="flex items-center gap-3">
                    <div className="relative group max-w-xs">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-purple-400 transition-colors" />
                        <input 
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search tickets..."
                            className="pl-12 pr-6 py-2.5 bg-white/[0.03] border border-white/5 rounded-2xl text-xs text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all"
                        />
                    </div>
                </div>
            </div>

            <div className="space-y-4">
                {loading ? (
                    <div className="flex justify-center p-20">
                        <Loader2 className="w-10 h-10 text-purple-500 animate-spin" />
                    </div>
                ) : filteredTickets.length === 0 ? (
                    <div className="text-center p-20 glass-card rounded-[32px] border-white/5 bg-white/[0.02]">
                        <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">No tickets found</p>
                    </div>
                ) : filteredTickets.map((t) => (
                    <div key={t.id} className="glass-card border-white/5 rounded-[32px] p-7 bg-white/[0.02] backdrop-blur-3xl hover:bg-white/[0.05] transition-all duration-700 group flex flex-col sm:flex-row items-start sm:items-center justify-between gap-8 shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-32 h-full bg-gradient-to-r from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                        
                        <div className="flex items-start gap-7 relative z-10 w-full sm:w-auto">
                            <div className="p-5 rounded-[22px] bg-gradient-to-br from-purple-600/20 to-indigo-600/20 border border-purple-500/20 shadow-inner group-hover:scale-110 transition-transform duration-500">
                                <MessageSquare className="w-6 h-6 text-purple-400" />
                            </div>
                            <div className="space-y-2.5 flex-1">
                                <div className="flex items-center gap-4">
                                    <span className="text-[10px] text-gray-500 font-black font-mono tracking-tighter bg-white/5 px-3 py-1 rounded-lg border border-white/10 uppercase shadow-inner italic">{t.id}</span>
                                    <span className={`text-[9px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest border shadow-xl ${priorityMap[t.priority] || priorityMap.Medium}`}>
                                        {t.priority} Priority
                                    </span>
                                </div>
                                <p className="text-lg font-bold text-white tracking-tight group-hover:text-purple-300 transition-all duration-500 drop-shadow-md">{t.subject}</p>
                                <div className="flex items-center gap-4">
                                    <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest italic">{t.user_name}</p>
                                    <div className="w-1.5 h-1.5 rounded-full bg-gray-800" />
                                    <p className="text-[10px] text-gray-400 font-black flex items-center gap-2 uppercase tracking-wide">
                                        <Clock className="w-3.5 h-3.5 text-purple-500/50" /> {t.created_at ? new Date(t.created_at).toLocaleDateString() : 'Recently'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-7 w-full sm:w-auto relative z-10 border-t sm:border-t-0 border-white/5 pt-6 sm:pt-0 justify-between sm:justify-end">
                            <span className={`text-[10px] font-black px-5 py-2 rounded-full uppercase tracking-widest border transition-all shadow-xl hover:scale-105 duration-500 ${statusMap[t.status] || statusMap.Open}`}>
                                {t.status}
                            </span>
                            <button 
                                onClick={() => setReplyingTo(t)}
                                className="px-6 py-2.5 rounded-2xl bg-purple-600/20 text-purple-400 text-[10px] font-black uppercase tracking-widest border border-purple-500/30 hover:bg-purple-600/30 transition-all shadow-lg flex items-center gap-2"
                            >
                                <Mail className="w-4 h-4" /> Reply
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Chat-like Reply Modal */}
            {replyingTo && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
                    <div className="glass-card w-full max-w-xl border-white/10 rounded-[32px] bg-[#0A0A0F]/90 backdrop-blur-2xl overflow-hidden shadow-2xl relative">
                        <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                            <div className="flex items-center gap-4">
                                <div className="p-3 rounded-2xl bg-purple-500/10 border border-purple-500/20">
                                    <MessageSquare className="w-5 h-5 text-purple-400" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-white tracking-tight">{replyingTo.subject}</h3>
                                    <p className="text-[10px] text-gray-500 uppercase tracking-widest font-black flex items-center gap-2">
                                        Support Session with {replyingTo.user_name}
                                    </p>
                                </div>
                            </div>
                            <button onClick={() => setReplyingTo(null)} className="p-2 text-gray-500 hover:text-white transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        
                        <div className="p-8 max-h-[400px] overflow-y-auto space-y-6 flex flex-col">
                            {/* User Side (Incoming) */}
                            <div className="flex flex-col items-start max-w-[85%]">
                                <div className="p-5 rounded-[22px] rounded-tl-none bg-white/[0.05] border border-white/10 text-sm text-gray-300 leading-relaxed shadow-inner">
                                    {replyingTo.message || replyingTo.subject}
                                </div>
                                <span className="text-[9px] text-gray-600 font-bold uppercase tracking-widest mt-2 ml-1">Landlord • Just Now</span>
                            </div>

                            {/* Admin Side (Draft/Sent) */}
                            {replyMessage && (
                                <div className="flex flex-col items-end max-w-[85%] self-end">
                                    <div className="p-5 rounded-[22px] rounded-tr-none bg-purple-600/20 border border-purple-500/30 text-sm text-purple-100 leading-relaxed shadow-lg">
                                        {replyMessage}
                                    </div>
                                    <span className="text-[9px] text-purple-500 font-bold uppercase tracking-widest mt-2 mr-1">Admin Response (Draft)</span>
                                </div>
                            )}
                        </div>

                        <div className="p-8 bg-white/[0.02] border-t border-white/5">
                            <div className="relative group">
                                <textarea 
                                    value={replyMessage}
                                    onChange={(e) => setReplyMessage(e.target.value)}
                                    placeholder="Type your official response..."
                                    className="w-full h-24 px-6 py-5 bg-white/[0.03] border border-white/5 rounded-[22px] text-sm text-white placeholder-gray-600 focus:outline-none focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500/40 backdrop-blur-xl transition-all mb-4 resize-none shadow-inner"
                                />
                            </div>

                            <div className="flex justify-end gap-3">
                                <button 
                                    onClick={() => setReplyingTo(null)}
                                    className="px-6 py-3.5 rounded-2xl bg-white/5 text-[11px] font-black uppercase tracking-widest text-gray-400 hover:bg-white/10 transition-all"
                                >
                                    Dismiss
                                </button>
                                <button 
                                    disabled={sending || !replyMessage.trim()}
                                    onClick={handleSendReply}
                                    className="px-8 py-3.5 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 text-[11px] font-black uppercase tracking-[0.2em] text-white shadow-2xl shadow-purple-500/20 hover:scale-[1.03] active:scale-[0.97] transition-all disabled:opacity-50 flex items-center gap-3"
                                >
                                    {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                                    {sending ? "Resolving..." : "Dispatch & Resolve"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
