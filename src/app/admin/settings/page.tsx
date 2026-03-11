"use client";
import { Button } from '@/components/ui/Button';
import { Settings, Shield, Bell as BellIcon, Database } from 'lucide-react';

export default function AdminSettingsPage() {
    const inputClass = "w-full px-4 py-3 bg-transparent border border-white/5 rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 transition-colors";

    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <div className="max-w-3xl mx-auto">
                <h1 className="text-2xl font-bold text-white mb-2">Admin Settings</h1>
                <p className="text-sm text-gray-500 mb-8">Platform configuration and settings</p>

                <div className="space-y-6">
                    <div className="glass-card border-white/5 rounded-xl p-6">
                        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><Settings className="w-5 h-5 text-purple-400" /> Platform Settings</h2>
                        <div className="space-y-4">
                            <div><label className="text-sm text-gray-400 mb-1.5 block">Platform Fee (%)</label><input type="number" defaultValue="1" className={inputClass} /></div>
                            <div><label className="text-sm text-gray-400 mb-1.5 block">Max Free Properties</label><input type="number" defaultValue="2" className={inputClass} /></div>
                            <div><label className="text-sm text-gray-400 mb-1.5 block">Max Free Tenants</label><input type="number" defaultValue="8" className={inputClass} /></div>
                            <Button size="md">Save Settings</Button>
                        </div>
                    </div>
                    <div className="glass-card border-white/5 rounded-xl p-6">
                        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><Database className="w-5 h-5 text-purple-400" /> Razorpay Configuration</h2>
                        <div className="space-y-4">
                            <div><label className="text-sm text-gray-400 mb-1.5 block">Razorpay Key ID</label><input type="text" placeholder="rzp_live_xxxxxxxxxx" className={inputClass} /></div>
                            <div><label className="text-sm text-gray-400 mb-1.5 block">Razorpay Secret</label><input type="password" placeholder="••••••••" className={inputClass} /></div>
                            <Button size="md">Update Razorpay</Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
