"use client";
import { UtensilsCrossed, Plus, Calendar } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function MessFeesPage() {
    return (
        <div className="relative z-10 animate-in">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blob blob-purple opacity-20 pointer-events-none" />

            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Mess Fees</h1>
                    <p className="text-sm text-gray-400 mt-1">Manage meal plans, mess charges, and monthly billing.</p>
                </div>
                <Button className="gap-2 bg-gradient-to-r from-purple-600 to-fuchsia-600 border-0">
                    <Plus className="w-4 h-4" /> Add Plan
                </Button>
            </div>

            <div className="glass-card rounded-2xl p-16 text-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-amber-500/5 pointer-events-none" />
                <div className="relative z-10">
                    <div className="w-20 h-20 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center mx-auto mb-6">
                        <UtensilsCrossed className="w-10 h-10 text-orange-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-3">Mess Fee Management</h2>
                    <p className="text-gray-400 max-w-md mx-auto mb-8">
                        Create meal plans (Veg/Non-Veg), track daily attendance, and auto-generate 
                        monthly mess bills based on consumption.
                    </p>
                    <div className="grid sm:grid-cols-3 gap-4 max-w-lg mx-auto">
                        <div className="glass-card rounded-xl p-4">
                            <div className="text-2xl font-bold text-white mb-1">0</div>
                            <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">Active Plans</div>
                        </div>
                        <div className="glass-card rounded-xl p-4">
                            <div className="text-2xl font-bold text-green-400 mb-1">₹0</div>
                            <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">Collected</div>
                        </div>
                        <div className="glass-card rounded-xl p-4">
                            <div className="text-2xl font-bold text-amber-400 mb-1">₹0</div>
                            <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">Pending</div>
                        </div>
                    </div>
                    <p className="text-xs text-purple-400/60 mt-8 font-bold uppercase tracking-widest">Full module coming soon</p>
                </div>
            </div>
        </div>
    );
}
