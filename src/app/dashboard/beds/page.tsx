"use client";
import { BedDouble, Plus, Users, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function BedManagementPage() {
    return (
        <div className="relative z-10 animate-in">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blob blob-purple opacity-20 pointer-events-none" />

            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Bed Management</h1>
                    <p className="text-sm text-gray-400 mt-1">Manage rooms, beds, and occupancy for your Hostel/PG.</p>
                </div>
                <Button className="gap-2 bg-gradient-to-r from-purple-600 to-fuchsia-600 border-0">
                    <Plus className="w-4 h-4" /> Add Room
                </Button>
            </div>

            {/* Coming Soon Card */}
            <div className="glass-card rounded-2xl p-16 text-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-fuchsia-500/5 pointer-events-none" />
                <div className="relative z-10">
                    <div className="w-20 h-20 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mx-auto mb-6">
                        <BedDouble className="w-10 h-10 text-purple-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-3">Bed Management Module</h2>
                    <p className="text-gray-400 max-w-md mx-auto mb-8">
                        Track room-wise bed allocation, vacancy status, and occupancy rates. 
                        Assign and reassign tenants to specific beds with one click.
                    </p>
                    <div className="grid sm:grid-cols-3 gap-4 max-w-lg mx-auto">
                        <div className="glass-card rounded-xl p-4">
                            <div className="text-2xl font-bold text-white mb-1">0</div>
                            <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">Total Beds</div>
                        </div>
                        <div className="glass-card rounded-xl p-4">
                            <div className="text-2xl font-bold text-green-400 mb-1">0</div>
                            <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">Occupied</div>
                        </div>
                        <div className="glass-card rounded-xl p-4">
                            <div className="text-2xl font-bold text-amber-400 mb-1">0</div>
                            <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">Vacant</div>
                        </div>
                    </div>
                    <p className="text-xs text-purple-400/60 mt-8 font-bold uppercase tracking-widest">Full module coming soon</p>
                </div>
            </div>
        </div>
    );
}
