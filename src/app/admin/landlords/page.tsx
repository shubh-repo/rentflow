"use client";
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { Users, Search, ShieldAlert, ShieldCheck, MoreVertical, Building2, CreditCard, ChevronDown } from 'lucide-react';
import { useMock } from '@/lib/MockContext';

export default function LandlordsPage() {
    const { allLandlords, updateLandlordPlan, toggleLandlordBlock, toggleLandlordVerification } = useMock();
    const [search, setSearch] = useState("");
    const [loadingId, setLoadingId] = useState<string | null>(null);
    const [selectedUser, setSelectedUser] = useState<any>(null);
    const [drawerData, setDrawerData] = useState<{ tenants: any[], properties: any[] }>({ tenants: [], properties: [] });
    const [loadingDrawer, setLoadingDrawer] = useState(false);

    useEffect(() => {
        if (selectedUser?.id) {
            const fetchDetails = async () => {
                setLoadingDrawer(true);
                try {
                    const [tenantsRes, propertiesRes] = await Promise.all([
                        supabase.from('tenants').select('*').eq('landlord_id', selectedUser.id),
                        supabase.from('properties').select('*').eq('owner_id', selectedUser.id)
                    ]);
                    setDrawerData({
                        tenants: tenantsRes.data || [],
                        properties: propertiesRes.data || []
                    });
                } catch (err) {
                    console.error("Failed to fetch landlord details:", err);
                } finally {
                    setLoadingDrawer(false);
                }
            };
            fetchDetails();
        } else {
            setDrawerData({ tenants: [], properties: [] });
        }
    }, [selectedUser]);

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
            await toggleLandlordVerification(id, verify);
            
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
                                    <td 
                                        className="p-4 bg-white/[0.03] rounded-l-3xl border-l border-t border-b border-white/5 group-hover/row:bg-purple-500/15 group-hover/row:border-purple-500/30 transition-all duration-500 cursor-pointer"
                                        onClick={() => setSelectedUser(l)}
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500/20 to-indigo-600/20 flex items-center justify-center p-[1px] shadow-lg">
                                                <div className="w-full h-full rounded-full bg-[#0A0A0F] overflow-hidden ring-1 ring-white/10">
                                                    <img src={`https://ui-avatars.com/api/?name=${l.name}&background=random`} alt={l.name} className="w-full h-full object-cover opacity-90 scale-110" />
                                                </div>
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <p className="text-[13px] font-bold text-white tracking-tight group-hover/row:text-purple-300 transition-colors">{l.name}</p>
                                                    {l.isVerified && <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />}
                                                </div>
                                                <p className="text-[10px] font-bold text-gray-500 font-mono tracking-tighter uppercase">{l.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4 bg-white/[0.03] border-t border-b border-white/5 group-hover/row:bg-purple-500/15 transition-all duration-500">
                                        <div className="flex flex-col">
                                            <span className="text-[11px] text-gray-400 font-bold uppercase tracking-tight">{l.lastLogin ? new Date(l.lastLogin).toLocaleDateString() : 'Active Recently'}</span>
                                            <span className="text-[9px] text-gray-600 font-black flex items-center gap-1 uppercase tracking-widest mt-1">
                                                <Building2 className="w-3 h-3" /> View Profile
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

            {/* Profile Drawer */}
            {selectedUser && (
                <>
                    <div className="fixed inset-0 bg-black/60 z-[9998] backdrop-blur-sm" onClick={() => setSelectedUser(null)} />
                    <div className="fixed top-0 right-0 h-full w-[400px] max-w-[calc(100vw-32px)] glass-card bg-[#111118] border-l border-white/10 shadow-2xl z-[9999] animate-in slide-in-from-right duration-300 flex flex-col">
                        <div className="p-6 border-b border-white/5 flex items-start justify-between bg-white/[0.02]">
                            <div>
                                <h3 className="text-xl font-bold text-white tracking-tight">Landlord Profile</h3>
                                <p className="text-xs text-gray-500 uppercase tracking-widest mt-1">Detailed Info</p>
                            </div>
                            <button onClick={() => setSelectedUser(null)} className="text-gray-400 hover:text-white p-2 hover:bg-white/5 rounded-lg transition-colors focus:outline-none">
                                <span className="sr-only">Close</span>
                                ✕
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto w-full p-6 space-y-6">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500/20 to-indigo-600/20 flex items-center justify-center p-[2px] shadow-lg">
                                    <div className="w-full h-full rounded-full overflow-hidden bg-[#0A0A0F]">
                                        <img src={`https://ui-avatars.com/api/?name=${selectedUser.name}&background=random`} alt={selectedUser.name} className="w-full h-full object-cover" />
                                    </div>
                                </div>
                                <div>
                                    <p className="text-lg font-bold text-white">{selectedUser.name}</p>
                                    <p className="text-xs text-gray-400 font-mono mt-1">{selectedUser.email}</p>
                                    {selectedUser.phone && <p className="text-xs text-gray-500 mt-0.5">{selectedUser.phone}</p>}
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5 shadow-inner">
                                    <p className="text-[10px] uppercase text-gray-500 tracking-widest font-bold mb-1 flex items-center gap-1.5"><Building2 className="w-3 h-3"/> Properties</p>
                                    <p className="text-xl font-black text-white">{loadingDrawer ? '...' : drawerData.properties.length}</p>
                                </div>
                                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5 shadow-inner">
                                    <p className="text-[10px] uppercase text-gray-500 tracking-widest font-bold mb-1 flex items-center gap-1.5"><Users className="w-3 h-3"/> Tenants</p>
                                    <p className="text-xl font-black text-purple-400">{loadingDrawer ? '...' : drawerData.tenants.length}</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 gap-4">
                                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5 shadow-inner">
                                    <p className="text-[10px] uppercase text-gray-500 tracking-widest font-bold mb-1 flex items-center gap-1.5"><CreditCard className="w-3 h-3"/> Plan</p>
                                    <p className="text-base font-black text-purple-400">{selectedUser.plan}</p>
                                </div>
                            </div>
                            
                            {/* Detailed Lists */}
                            {!loadingDrawer && (
                                <div className="space-y-4 pt-4 border-t border-white/5">
                                    <div>
                                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Properties ({drawerData.properties.length})</h4>
                                        <div className="space-y-2">
                                            {drawerData.properties.slice(0, 5).map(p => (
                                                <div key={p.id} className="text-sm text-gray-200 bg-white/5 rounded-lg px-3 py-2 flex items-center justify-between">
                                                    <span>{p.name}</span>
                                                    <span className="text-xs text-gray-500">{p.type}</span>
                                                </div>
                                            ))}
                                            {drawerData.properties.length > 5 && <p className="text-xs text-gray-500 italic pl-2">+ {drawerData.properties.length - 5} more...</p>}
                                            {drawerData.properties.length === 0 && <p className="text-xs text-gray-600 italic">No properties added yet.</p>}
                                        </div>
                                    </div>
                                    
                                    <div>
                                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 mt-4">Tenants ({drawerData.tenants.length})</h4>
                                        <div className="space-y-2">
                                            {drawerData.tenants.slice(0, 5).map(t => (
                                                <div key={t.id} className="text-sm text-gray-200 bg-white/5 rounded-lg px-3 py-2 flex items-center justify-between">
                                                    <span>{t.name}</span>
                                                    <span className="text-xs text-gray-500">{t.contact || t.email}</span>
                                                </div>
                                            ))}
                                            {drawerData.tenants.length > 5 && <p className="text-xs text-gray-500 italic pl-2">+ {drawerData.tenants.length - 5} more...</p>}
                                            {drawerData.tenants.length === 0 && <p className="text-xs text-gray-600 italic">No active tenants.</p>}
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="space-y-4 pt-4 border-t border-white/5">
                                <div className="flex justify-between items-center py-2">
                                    <span className="text-sm font-medium text-gray-400">Account Status</span>
                                    <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-md ${selectedUser.isBlocked ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-green-500/10 text-green-400 border border-green-500/20'}`}>
                                        {selectedUser.isBlocked ? 'Restricted' : 'Active'}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center py-2">
                                    <span className="text-sm font-medium text-gray-400">Verification</span>
                                    <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-md flex items-center gap-1 ${selectedUser.isVerified ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'bg-gray-500/10 text-gray-400 border border-gray-500/20'}`}>
                                        {selectedUser.isVerified ? <><ShieldCheck className="w-3 h-3"/> Verified</> : 'Pending'}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center py-2">
                                    <span className="text-sm font-medium text-gray-400">Activity Level</span>
                                    <span className="text-xs font-bold text-white bg-white/5 px-3 py-1 rounded-full uppercase tracking-wider">{selectedUser.engagementStatus || 'High'}</span>
                                </div>
                                <div className="flex justify-between items-center py-2">
                                    <span className="text-sm font-medium text-gray-400">Joined</span>
                                    <span className="text-xs font-bold text-gray-300 bg-white/5 px-3 py-1 rounded-full">{selectedUser.joinedDate || 'N/A'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
