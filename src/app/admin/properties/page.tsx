"use client";
import { Building2, MapPin, Search, Users, ArrowUpRight } from 'lucide-react';

const properties = [
    { name: "Skyline Apartments", owner: "Ananya Sharma", location: "MG Road, Bangalore", units: 8, tenants: 6, revenue: "₹96,000", type: "Apartment" },
    { name: "Green Valley Villa", owner: "Rajesh Kumar", location: "Jubilee Hills, Hyderabad", units: 1, tenants: 1, revenue: "₹35,000", type: "Villa" },
    { name: "Oak Tower", owner: "Meera Patel", location: "Sector 62, Noida", units: 12, tenants: 10, revenue: "₹1,20,000", type: "Apartment" },
    { name: "Sunrise Flats", owner: "Ananya Sharma", location: "Andheri West, Mumbai", units: 4, tenants: 3, revenue: "₹66,000", type: "Flat" },
    { name: "Park Avenue", owner: "Priya Reddy", location: "Whitefield, Bangalore", units: 20, tenants: 18, revenue: "₹2,70,000", type: "Apartment" },
];

export default function AdminPropertiesPage() {
    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-2xl font-bold text-white tracking-tight">Portfolio Analysis</h1>
                    <p className="text-sm text-gray-500 mt-1 uppercase tracking-widest text-[10px] font-bold">Real Estate Asset Monitoring</p>
                </div>
                
                <div className="relative group max-w-sm w-full">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Search className="h-4 w-4 text-gray-500 group-focus-within:text-purple-400 transition-colors" />
                    </div>
                    <input 
                        type="text" 
                        placeholder="Filter property name or location..." 
                        className="block w-full pl-11 pr-4 py-3 bg-white/[0.03] border border-white/5 rounded-[20px] text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500/40 backdrop-blur-xl transition-all shadow-lg" 
                    />
                </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {properties.map((p, i) => (
                    <div key={i} className="glass-card border-white/5 rounded-[32px] p-7 bg-white/[0.02] backdrop-blur-3xl hover:bg-white/[0.05] transition-all duration-700 group relative overflow-hidden shadow-2xl">
                        <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-purple-500/10 to-transparent blur-[50px] opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                        
                        <div className="flex items-start justify-between mb-8">
                            <div className="p-4 rounded-[22px] bg-gradient-to-br from-purple-600/20 to-indigo-600/20 border border-purple-500/20 shadow-inner group-hover:scale-110 transition-transform duration-500">
                                <Building2 className="w-5 h-5 text-purple-400" />
                            </div>
                            <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] bg-white/5 px-4 py-2 rounded-full border border-white/5 shadow-xl">
                                {p.type}
                            </span>
                        </div>

                        <div className="space-y-2 mb-8">
                            <h3 className="text-xl font-bold text-white tracking-tight group-hover:text-purple-300 transition-colors drop-shadow-lg">{p.name}</h3>
                            <p className="text-[10px] text-gray-500 font-bold flex items-center gap-2 line-clamp-1 uppercase tracking-widest italic">
                                <MapPin className="w-3.5 h-3.5 text-purple-500/50" /> {p.location}
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4 py-5 border-t border-white/5">
                            <div className="space-y-1">
                                <p className="text-[9px] text-gray-600 font-black uppercase tracking-[0.15em]">Ownership</p>
                                <p className="text-[13px] text-gray-300 font-bold tracking-tight">{p.owner}</p>
                            </div>
                            <div className="text-right space-y-1">
                                <p className="text-[9px] text-gray-600 font-black uppercase tracking-[0.15em]">Monthly Yield</p>
                                <p className="text-base font-black text-green-400 tracking-wider shadow-green-500/20 drop-shadow-md">{p.revenue}</p>
                            </div>
                        </div>

                        <div className="mt-4 flex items-center gap-3">
                            <div className="flex-1 bg-white/[0.03] rounded-2xl p-3.5 border border-white/10 flex items-center justify-between shadow-inner">
                                <div className="flex items-center gap-2.5">
                                    <Users className="w-4 h-4 text-gray-500" />
                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Occupancy</span>
                                </div>
                                <span className="text-[13px] font-black text-white italic">{p.tenants}/{p.units}</span>
                            </div>
                            <button className="h-12 w-12 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all text-gray-500 hover:text-white shadow-xl group/btn overflow-hidden">
                                <ArrowUpRight className="w-5 h-5 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
