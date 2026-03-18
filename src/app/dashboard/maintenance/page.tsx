"use client";
import { Wrench, Plus, AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function MaintenancePage() {
    return (
        <div className="relative z-10 animate-in">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blob blob-purple opacity-20 pointer-events-none" />

            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Maintenance</h1>
                    <p className="text-sm text-gray-400 mt-1">Track repair requests, scheduled maintenance, and vendor contacts.</p>
                </div>
                <Button className="gap-2 bg-gradient-to-r from-purple-600 to-fuchsia-600 border-0">
                    <Plus className="w-4 h-4" /> New Request
                </Button>
            </div>

            <div className="glass-card rounded-2xl p-16 text-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 pointer-events-none" />
                <div className="relative z-10">
                    <div className="w-20 h-20 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mx-auto mb-6">
                        <Wrench className="w-10 h-10 text-blue-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-3">Maintenance Tracker</h2>
                    <p className="text-gray-400 max-w-md mx-auto mb-8">
                        Log maintenance requests from tenants, assign vendors, track progress, 
                        and maintain a history of all repairs and costs.
                    </p>
                    <div className="grid sm:grid-cols-3 gap-4 max-w-lg mx-auto">
                        <div className="glass-card rounded-xl p-4">
                            <div className="flex items-center justify-center gap-1.5 text-amber-400 mb-1">
                                <AlertTriangle className="w-4 h-4" />
                                <span className="text-2xl font-bold">0</span>
                            </div>
                            <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">Open</div>
                        </div>
                        <div className="glass-card rounded-xl p-4">
                            <div className="flex items-center justify-center gap-1.5 text-blue-400 mb-1">
                                <Clock className="w-4 h-4" />
                                <span className="text-2xl font-bold">0</span>
                            </div>
                            <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">In Progress</div>
                        </div>
                        <div className="glass-card rounded-xl p-4">
                            <div className="flex items-center justify-center gap-1.5 text-green-400 mb-1">
                                <CheckCircle2 className="w-4 h-4" />
                                <span className="text-2xl font-bold">0</span>
                            </div>
                            <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">Resolved</div>
                        </div>
                    </div>
                    <p className="text-xs text-purple-400/60 mt-8 font-bold uppercase tracking-widest">Full module coming soon</p>
                </div>
            </div>
        </div>
    );
}
