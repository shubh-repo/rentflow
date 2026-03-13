"use client";
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { supabase } from '@/lib/supabase';
import { toast } from 'react-hot-toast';
import { Users, Search, ShieldAlert, ShieldCheck, MoreVertical, Building2, CreditCard, ChevronDown } from 'lucide-react';
import { useMock } from '@/lib/MockContext';

export default function LandlordsPage() {
    const { allLandlords, updateLandlordPlan, toggleLandlordBlock } = useMock();
    const [search, setSearch] = useState("");
    const [loadingId, setLoadingId] = useState<string | null>(null);

    const filteredLandlords = allLandlords.filter(l => 
        l.name.toLowerCase().includes(search.toLowerCase()) || 
        l.email.toLowerCase().includes(search.toLowerCase())
    );

    const handlePlanChange = async (id: string, plan: any) => {
        setLoadingId(id);
        try {
            await updateLandlordPlan(id, plan);
        } catch (err) {
            alert("Failed to update plan");
        } finally {
            setLoadingId(null);
        }
    };

    const handleToggleBlock = async (id: string, currentlyBlocked: boolean) => {
        setLoadingId(id);
        try {
            await toggleLandlordBlock(id, !currentlyBlocked);
            toast.success(currentlyBlocked ? "Account Restored" : "Account Restricted");
        } catch (err) {
            toast.error("Operation failed");
        } finally {
            setLoadingId(null);
        }
    };

    const handleVerify = async (id: string, verify: boolean, email: string, name: string) => {
        setLoadingId(id);
        try {
            const { error } = await supabase
                .from('profiles')
                .update({ is_verified: verify })
                .eq('owner_id', id);
            
            if (error) throw error;
            
            if (verify) {
                // Send automated email notification
                await fetch('/api/email', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        to: email,
                        subject: "Your RentFlow Landlord Account is Verified!",
                        html: `
                            <div style="font-family: sans-serif; padding: 20px; color: #333;">
                                <h1 style="color: #6366f1;">Verification Successful!</h1>
                                <p>Hello <strong>${name}</strong>,</p>
                                <p>Congratulations! Your landlord account on RentFlow has been successfully verified.</p>
                                <p>You can now access all premium features and start collecting rent with confidence.</p>
                                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
                                <p style="font-size: 12px; color: #666;">The RentFlow Team</p>
                            </div>
                        `
                    })
                });
            }

            toast.success(verify ? "Landlord Verified & Notified" : "Verification Revoked");
            // Local refresh logic would go here
        } catch (err) {
            toast.error("Verification update failed");
        } finally {
            setLoadingId(null);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-2xl font-bold text-white tracking-tight">Landlord Management</h1>
                    <p className="text-sm text-gray-500 mt-1 uppercase tracking-widest text-[10px] font-bold">Comprehensive platform control</p>
                </div>
                
                <div className="relative group max-w-md w-full">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Search className="h-4 w-4 text-gray-500 group-focus-within:text-purple-400 transition-colors" />
                    </div>
                    <input 
                        type="text" 
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search landlords by email..." 
                        className="block w-full pl-11 pr-4 py-3 bg-white/[0.03] border border-white/5 rounded-[20px] text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500/40 backdrop-blur-xl transition-all shadow-lg" 
                    />
                </div>
            </div>

            <div className="glass-card border-white/5 rounded-[24px] bg-white/[0.02] backdrop-blur-3xl overflow-hidden group shadow-2xl">
                <div className="responsive-table p-4">
                    <table className="w-full border-separate border-spacing-y-3">
                        <thead>
                            <tr className="text-left text-[11px] font-bold text-gray-500 uppercase tracking-widest px-4">
                                <th className="pb-2 pl-4 w-12 text-center">ID</th>
                                <th className="pb-2">Landlord Account</th>
                                <th className="pb-2">Last Activity</th>
                                <th className="pb-2 text-center">Engagement</th>
                                <th className="pb-2">Subscription</th>
                                <th className="pb-2">Account Status</th>
                                <th className="pb-2 pr-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredLandlords.map((l, i) => (
                                <tr key={l.id} className="group/row transition-all duration-300">
                                    <td className="p-4 text-center">
                                        <span className="text-xs font-bold text-gray-500">{i + 1}.</span>
                                    </td>
                                    <td className="p-4 bg-white/[0.03] rounded-l-3xl border-l border-t border-b border-white/5 group-hover/row:bg-purple-500/15 group-hover/row:border-purple-500/30 transition-all duration-500">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500/20 to-indigo-600/20 flex items-center justify-center p-[1px] shadow-lg">
                                                <div className="w-full h-full rounded-full bg-[#0A0A0F] overflow-hidden ring-1 ring-white/10">
                                                    <img src={`https://ui-avatars.com/api/?name=${l.name}&background=random`} alt={l.name} className="w-full h-full object-cover opacity-90 scale-110" />
                                                </div>
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <p className="text-[13px] font-bold text-white tracking-tight">{l.name}</p>
                                                    {l.isVerified && <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />}
                                                </div>
                                                <p className="text-[10px] font-bold text-gray-500 font-mono tracking-tighter uppercase">{l.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4 bg-white/[0.03] border-t border-b border-white/5 group-hover/row:bg-purple-500/15 transition-all duration-500">
                                        <div className="flex flex-col">
                                            <span className="text-[11px] text-gray-400 font-bold uppercase tracking-tight">{l.lastLogin || '2 Hours Ago'}</span>
                                            <span className="text-[9px] text-gray-600 font-black flex items-center gap-1 uppercase tracking-widest">
                                                <Building2 className="w-3 h-3" /> {l.tenantCount} tenants
                                            </span>
                                        </div>
                                    </td>
                                    <td className="p-4 bg-white/[0.03] border-t border-b border-white/5 group-hover/row:bg-purple-500/15 transition-all duration-500 text-center">
                                         <span className={`text-[9px] font-black px-3 py-1 rounded-lg border uppercase tracking-widest ${
                                            l.engagementStatus === 'Active' || !l.engagementStatus ? 'text-blue-400 bg-blue-500/10 border-blue-500/20' : 'text-gray-500 bg-white/5 border-white/10'
                                         }`}>
                                            {l.engagementStatus || 'Active'}
                                         </span>
                                    </td>
                                    <td className="p-4 bg-white/[0.03] border-t border-b border-white/5 group-hover/row:bg-purple-500/15 transition-all duration-500">
                                        <div className="relative inline-block">
                                            <select 
                                                disabled={loadingId === l.id}
                                                value={l.plan}
                                                onChange={(e) => handlePlanChange(l.id, e.target.value)}
                                                className={`text-[9px] font-black uppercase tracking-widest px-4 py-2 rounded-xl bg-black/60 border border-white/10 text-white focus:outline-none focus:border-purple-500/50 appearance-none cursor-pointer pr-10 shadow-2xl ${
                                                    l.plan === 'Premium' ? 'text-purple-400 border-purple-500/40 shadow-purple-500/20' : 
                                                    l.plan === 'Pro' ? 'text-blue-400 border-blue-500/40' : 'text-gray-400'
                                                }`}
                                            >
                                                <option value="Free">Free</option>
                                                <option value="Pro">Pro</option>
                                                <option value="Premium">Premium</option>
                                            </select>
                                            <ChevronDown className="w-3.5 h-3.5 text-gray-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                        </div>
                                    </td>
                                    <td className="p-4 bg-white/[0.03] border-t border-b border-white/5 group-hover/row:bg-purple-500/15 transition-all duration-500">
                                        <span className={`inline-flex items-center gap-2 text-[9px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest border shadow-xl ${l.isBlocked ? 'bg-red-500/20 text-red-400 border-red-500/30 shadow-red-500/10' : 'bg-green-500/20 text-green-400 border-green-500/30 shadow-green-500/10'}`}>
                                            <div className={`w-1.5 h-1.5 rounded-full ${l.isBlocked ? 'bg-red-400' : 'bg-green-400'} ${!l.isBlocked && 'animate-pulse'}`} />
                                            {l.isBlocked ? 'Blocked' : 'Active'}
                                        </span>
                                    </td>
                                    <td className="p-4 bg-white/[0.03] rounded-r-3xl border-r border-t border-b border-white/5 group-hover/row:bg-purple-500/15 transition-all duration-500 text-right pr-6">
                                        <div className="flex items-center gap-3">
                                            <button 
                                                disabled={loadingId === l.id}
                                                onClick={() => handleVerify(l.id, true, l.email, l.name)}
                                                className="p-2 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 hover:bg-green-500/20 transition-all shadow-lg"
                                                title="Approve"
                                            >
                                                <ShieldCheck className="w-4 h-4" />
                                            </button>
                                            <button 
                                                disabled={loadingId === l.id}
                                                onClick={() => handleVerify(l.id, false, l.email, l.name)}
                                                className="p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all shadow-lg"
                                                title="Reject"
                                            >
                                                <ShieldAlert className="w-4 h-4" />
                                            </button>
                                            <div className="w-px h-6 bg-white/10 mx-1" />
                                            <button 
                                                disabled={loadingId === l.id}
                                                onClick={() => handleToggleBlock(l.id, l.isBlocked)}
                                                className={`px-4 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all shadow-lg ${
                                                    l.isBlocked 
                                                    ? 'bg-green-600/20 text-green-400 hover:bg-green-600/30 border border-green-500/40' 
                                                    : 'bg-red-600/10 text-red-400 hover:bg-red-600/20 border border-red-500/30'
                                                }`}
                                            >
                                                {loadingId === l.id ? '...' : l.isBlocked ? 'Restore' : 'Block'}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
