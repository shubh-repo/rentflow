"use client";
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { CheckCircle, XCircle, FileText, User, ShieldCheck, Mail, Loader2, ArrowUpRight } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function VerificationsPage() {
    const [verifications, setVerifications] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    useEffect(() => {
        fetchVerifications();
    }, []);

    async function fetchVerifications() {
        try {
            // Fetch profiles which are NOT verified and have docs uploaded (mocking docs condition for now)
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('is_verified', false)
                .order('created_at', { ascending: false });

            if (data) setVerifications(data);
        } catch (err) {
            console.error("Fetch verifications error:", err);
        } finally {
            setLoading(false);
        }
    }

    async function handleVerify(id: string, email: string, approve: boolean) {
        setActionLoading(id);
        try {
            const { error } = await supabase
                .from('profiles')
                .update({ is_verified: approve })
                .eq('id', id);

            if (error) throw error;

            // Send notification email
            await fetch('/api/email', {
                method: 'POST',
                body: JSON.stringify({
                    to: email,
                    subject: approve ? 'Account Verified!' : 'Verification Refused',
                    html: `
                        <div style="font-family: Arial, sans-serif; color: #333;">
                            <h2>Verification Update</h2>
                            <p>${approve ? 'Congratulations! Your account has been verified. You now have full access to RentFlow features.' : 'We regret to inform you that your verification was not successful. Please re-upload clear documents.'}</p>
                            ${approve ? '<a href="https://rentflow.in/dashboard">Go to Dashboard</a>' : ''}
                        </div>
                    `
                })
            });

            toast.success(approve ? "Account Verified!" : "Verification Rejected");
            setVerifications(prev => prev.filter(v => v.id !== id));
        } catch (err) {
            console.error("Action error:", err);
            toast.error("Process failed");
        } finally {
            setActionLoading(null);
        }
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div>
                <h1 className="text-2xl font-bold text-white tracking-tight">Access Control</h1>
                <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest text-[10px] font-bold">Document Verification Queue</p>
            </div>

            {loading ? (
                <div className="h-64 flex items-center justify-center">
                    <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
                </div>
            ) : verifications.length === 0 ? (
                <div className="glass-card border-white/5 rounded-[24px] p-12 bg-white/[0.02] text-center">
                    <ShieldCheck className="w-12 h-12 text-gray-700 mx-auto mb-4" />
                    <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">No pending verifications</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {verifications.map((v) => (
                        <div key={v.id} className="glass-card border-white/5 rounded-[24px] p-6 bg-white/[0.02] backdrop-blur-3xl group hover:bg-white/[0.04] transition-all flex flex-wrap items-center justify-between gap-6">
                            <div className="flex items-center gap-5">
                                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500/20 to-indigo-600/20 flex items-center justify-center border border-white/10 group-hover:scale-105 transition-transform">
                                    <User className="w-6 h-6 text-purple-400" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="text-base font-bold text-white tracking-tight">{v.full_name || 'Incognito User'}</h3>
                                        <span className="px-2 py-0.5 rounded-md bg-white/5 text-[9px] font-black text-gray-500 uppercase tracking-tighter">LANDLORD</span>
                                    </div>
                                    <div className="flex items-center gap-3 mt-1">
                                        <div className="flex items-center gap-1.5 text-xs text-gray-500 font-bold">
                                            <Mail className="w-3 h-3" />
                                            {v.email}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-10">
                                <div className="hidden sm:flex items-center gap-4">
                                    <button className="flex items-center gap-2 p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 group/doc hover:bg-blue-500/20 transition-all">
                                        <FileText className="w-4 h-4" />
                                        <span className="text-[10px] font-black uppercase tracking-widest">KYC_DOC.PDF</span>
                                        <ArrowUpRight className="w-3 h-3 opacity-0 group-hover/doc:opacity-100 transition-opacity" />
                                    </button>
                                </div>

                                <div className="flex items-center gap-3">
                                    <button 
                                        onClick={() => handleVerify(v.id, v.email, false)}
                                        disabled={actionLoading === v.id}
                                        className="h-10 px-6 rounded-xl border border-red-500/30 text-red-500 text-[10px] font-black uppercase tracking-widest hover:bg-red-500/10 transition-all disabled:opacity-50 flex items-center gap-2"
                                    >
                                        <XCircle className="w-4 h-4" />
                                        Reject
                                    </button>
                                    <button 
                                        onClick={() => handleVerify(v.id, v.email, true)}
                                        disabled={actionLoading === v.id}
                                        className="h-10 px-8 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg shadow-green-500/20 text-[10px] font-black uppercase tracking-widest hover:scale-[1.05] active:scale-[0.95] transition-all disabled:opacity-50 flex items-center gap-2"
                                    >
                                        <CheckCircle className="w-4 h-4" />
                                        Approve
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
