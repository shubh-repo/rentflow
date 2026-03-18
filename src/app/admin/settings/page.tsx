"use client";
import { Button } from '@/components/ui/Button';
import { Settings as SettingsIcon, Shield, Bell as BellIcon, Database, AlertTriangle, Save, Loader2, IndianRupee } from 'lucide-react';
import { useMock } from '@/lib/MockContext';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export default function AdminSettingsPage() {
    const { globalSettings, updateGlobalSettings } = useMock();
    const [config, setConfig] = useState({
        free_plan_fee: globalSettings.free_plan_fee,
        pro_plan_fee: globalSettings.pro_plan_fee,
        maintenance_mode: globalSettings.maintenance_mode,
    });
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);

    useEffect(() => {
        const fetchConfig = async () => {
            try {
                const { data, error } = await supabase
                    .from('system_config')
                    .select('*')
                    .single();
                
                if (data) {
                    setConfig({
                        free_plan_fee: data.autopay_fee ?? globalSettings.free_plan_fee,
                        pro_plan_fee: data.payment_link_fee ?? globalSettings.pro_plan_fee,
                        maintenance_mode: data.maintenance_mode ?? globalSettings.maintenance_mode,
                    });
                }
            } catch (err) {
                console.error("Config fetch error:", err);
            } finally {
                setInitialLoading(false);
            }
        };
        fetchConfig();
    }, [globalSettings]);

    const handleSave = async () => {
        setLoading(true);
        try {
            const { error } = await supabase
                .from('system_config')
                .upsert({ 
                    id: 'global', 
                    autopay_fee: Number(config.free_plan_fee),
                    payment_link_fee: Number(config.pro_plan_fee),
                    maintenance_mode: config.maintenance_mode,
                    updated_at: new Date().toISOString()
                }, { onConflict: 'id' });

            if (error) throw error;
            
            await updateGlobalSettings(config);
            toast.success("Settings updated successfully!");
        } catch (err) {
            console.error("Failed to update settings:", err);
            toast.error("Failed to update settings");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
            <div>
                <h1 className="text-2xl font-bold text-white tracking-tight">System Configuration</h1>
                <p className="text-sm text-gray-500 mt-1 uppercase tracking-widest text-[10px] font-bold">Global Fees & Emergency Controls</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-6">
                    <div className="glass-card border-white/5 rounded-[32px] p-10 bg-white/[0.02] backdrop-blur-3xl relative overflow-hidden group shadow-2xl">
                        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-purple-500/10 to-transparent blur-[100px] -z-10 group-hover:bg-purple-500/20 transition-all duration-1000" />
                        
                        <h2 className="text-[13px] font-black text-white mb-10 flex items-center gap-4 uppercase tracking-[0.2em] italic">
                            <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20">
                                <Database className="w-4 h-4 text-purple-400" />
                            </div>
                            Revenue Parameters
                        </h2>
                        
                        <div className="grid sm:grid-cols-2 gap-10 mb-10">
                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.25em] ml-2">Free Plan Flat Fee (₹)</label>
                                <div className="relative group/input">
                                    <span className="absolute left-6 top-1/2 -translate-y-1/2 text-purple-500 font-black text-xl italic drop-shadow-[0_0_8px_rgba(168,85,247,0.4)]">₹</span>
                                    <input 
                                        type="number" 
                                        value={config.free_plan_fee}
                                        onChange={(e) => setConfig(prev => ({ ...prev, free_plan_fee: Number(e.target.value) }))}
                                        className="w-full pl-12 pr-6 py-4 bg-white/[0.03] border border-white/10 rounded-[22px] text-xl font-black text-white focus:outline-none focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500/40 backdrop-blur-3xl transition-all shadow-inner italic" 
                                        disabled={initialLoading || loading}
                                    />
                                </div>
                                <p className="text-[10px] text-gray-600 font-bold px-2 leading-relaxed tracking-wider uppercase">Platform cut for Free plan users per transaction.</p>
                            </div>
                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.25em] ml-2">Pro Plan Flat Fee (₹)</label>
                                <div className="relative group/input">
                                    <span className="absolute left-6 top-1/2 -translate-y-1/2 text-blue-500 font-black text-xl italic drop-shadow-[0_0_8px_rgba(59,130,246,0.4)]">₹</span>
                                    <input 
                                        type="number" 
                                        value={config.pro_plan_fee}
                                        onChange={(e) => setConfig(prev => ({ ...prev, pro_plan_fee: Number(e.target.value) }))}
                                        className="w-full pl-12 pr-6 py-4 bg-white/[0.03] border border-white/10 rounded-[22px] text-xl font-black text-white focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/40 backdrop-blur-3xl transition-all shadow-inner italic" 
                                        disabled={initialLoading || loading}
                                    />
                                </div>
                                <p className="text-[10px] text-gray-600 font-bold px-2 leading-relaxed tracking-wider uppercase">Platform cut for Pro plan users per transaction.</p>
                            </div>
                        </div>

                        <div className="flex justify-end pt-8 border-t border-white/5 mt-6">
                            <button 
                                onClick={handleSave}
                                disabled={loading || initialLoading}
                                className="px-10 py-4 rounded-2xl bg-gradient-to-br from-purple-500 via-indigo-600 to-blue-600 text-[11px] font-black uppercase tracking-[0.2em] text-white shadow-2xl shadow-indigo-500/30 hover:scale-[1.03] active:scale-[0.97] transition-all duration-500 disabled:opacity-50 disabled:hover:scale-100 flex items-center gap-4 group/btn"
                            >
                                {loading ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <Save className="w-4 h-4 group-hover/btn:rotate-12 transition-transform" />
                                )}
                                {loading ? "Synchronizing..." : "Apply Global Config"}
                            </button>
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="glass-card border-white/5 rounded-[32px] p-8 bg-white/[0.02] backdrop-blur-3xl shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 blur-[50px] opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
                        
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-[11px] font-black text-white uppercase tracking-[0.15em] flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-orange-500/10 border border-orange-500/20">
                                    <AlertTriangle className={`w-4 h-4 ${config.maintenance_mode ? 'text-orange-500 animate-pulse' : 'text-gray-600'}`} /> 
                                </div>
                                Cluster Status
                            </h3>
                            <button 
                                onClick={() => setConfig(prev => ({ ...prev, maintenance_mode: !prev.maintenance_mode }))}
                                className={`relative w-16 h-8 rounded-full transition-all duration-700 shadow-inner p-1 ${config.maintenance_mode ? 'bg-orange-600/30 ring-2 ring-orange-500/50' : 'bg-white/5 ring-1 ring-white/10'}`}
                            >
                                <div className={`w-6 h-6 bg-white rounded-full shadow-[0_0_15px_rgba(255,255,255,0.4)] transition-all duration-700 ${config.maintenance_mode ? 'translate-x-8' : 'translate-x-0'}`} />
                            </button>
                        </div>
                        
                        <div className="space-y-5">
                            <div className="p-5 rounded-[22px] bg-white/[0.03] border border-white/5 shadow-inner">
                                <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest italic">Node Reliability</p>
                                <div className="mt-2.5 flex items-center gap-3">
                                    <div className={`w-2 h-2 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.5)] ${config.maintenance_mode ? 'bg-orange-500 shadow-orange-500/50 animate-pulse' : 'bg-green-500'}`} />
                                    <span className={`text-[11px] font-black uppercase tracking-[0.1em] ${config.maintenance_mode ? 'text-orange-400' : 'text-green-400'}`}>
                                        {config.maintenance_mode ? 'Offline Maintenance' : 'High Availability'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
