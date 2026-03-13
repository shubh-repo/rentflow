"use client";
import { Users, Search, Building2, Calendar, MapPin, IndianRupee } from 'lucide-react';

const tenants = [
    { name: "Rahul Deshmukh", property: "Skyline Apartments", rent: "₹18,500", status: "Paid", joined: "Oct 2023", city: "Bangalore" },
    { name: "Sneha Kapur", property: "Green Valley Villa", rent: "₹45,000", status: "Pending", joined: "Nov 2023", city: "Hyderabad" },
    { name: "Arjun Mehta", property: "Oak Tower", rent: "₹22,000", status: "Paid", joined: "Dec 2023", city: "Noida" },
    { name: "Pooja Rawat", property: "Sunrise Flats", rent: "₹12,000", status: "Overdue", joined: "Jan 2024", city: "Mumbai" },
    { name: "Karan Johar", property: "Park Avenue", rent: "₹32,500", status: "Paid", joined: "Feb 2024", city: "Bangalore" },
];

export default function TenantsPage() {
    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-2xl font-bold text-white tracking-tight">Resident Analytics</h1>
                    <p className="text-sm text-gray-500 mt-1 uppercase tracking-widest text-[10px] font-bold">Comprehensive Tenant Database</p>
                </div>
                
                <div className="relative group max-w-sm w-full">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Search className="h-4 w-4 text-gray-500 group-focus-within:text-purple-400 transition-colors" />
                    </div>
                    <input 
                        type="text" 
                        placeholder="Filter by name or property..." 
                        className="block w-full pl-11 pr-4 py-3 bg-white/[0.03] border border-white/5 rounded-[20px] text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500/40 backdrop-blur-xl transition-all shadow-lg" 
                    />
                </div>
            </div>

            <div className="glass-card border-white/5 rounded-[24px] bg-white/[0.02] backdrop-blur-3xl overflow-hidden group shadow-2xl">
                <div className="responsive-table p-4">
                    <table className="w-full border-separate border-spacing-y-3">
                        <thead>
                            <tr className="text-left text-[11px] font-bold text-gray-500 uppercase tracking-widest px-4">
                                <th className="pb-2 pl-4">Resident</th>
                                <th className="pb-2">Assignment</th>
                                <th className="pb-2">Financials</th>
                                <th className="pb-2">Lease Start</th>
                                <th className="pb-2">Ledger status</th>
                                <th className="pb-2 pr-4 text-right">Profiles</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tenants.map((t, i) => (
                                <tr key={i} className="group/row transition-all duration-300">
                                    <td className="p-4 bg-white/[0.03] rounded-l-3xl border-l border-t border-b border-white/5 group-hover/row:bg-purple-500/15 transition-all duration-500">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#10B981] to-[#06B6D4] flex items-center justify-center p-[1px] shadow-lg">
                                                <div className="w-full h-full rounded-full bg-[#0A0A0F] flex items-center justify-center text-[11px] font-black text-white/90 ring-1 ring-white/10 uppercase italic">
                                                    {t.name.charAt(0)}
                                                </div>
                                            </div>
                                            <div>
                                                <p className="text-[13px] font-bold text-white tracking-tight">{t.name}</p>
                                                <p className="text-[9px] font-bold text-gray-500 flex items-center gap-1.5 tracking-widest uppercase">
                                                    <MapPin className="w-2.5 h-2.5 text-purple-400/50" /> {t.city}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4 bg-white/[0.03] border-t border-b border-white/5 group-hover/row:bg-purple-500/15 transition-all duration-500">
                                        <div className="flex items-center gap-3">
                                            <Building2 className="w-4 h-4 text-gray-600" />
                                            <span className="text-[11px] text-gray-300 font-bold tracking-tight uppercase">{t.property}</span>
                                        </div>
                                    </td>
                                    <td className="p-4 bg-white/[0.03] border-t border-b border-white/5 group-hover/row:bg-purple-500/15 transition-all duration-500">
                                        <div className="flex items-center gap-1.5 text-sm font-black text-white tracking-widest">
                                            <IndianRupee className="w-3.5 h-3.5 text-emerald-500" />
                                            {t.rent.replace('₹','')}
                                        </div>
                                    </td>
                                    <td className="p-4 bg-white/[0.03] border-t border-b border-white/5 group-hover/row:bg-purple-500/15 transition-all duration-500">
                                        <div className="flex items-center gap-3">
                                            <Calendar className="w-3.5 h-3.5 text-gray-600" />
                                            <span className="text-[11px] text-gray-400 font-black font-mono tracking-widest uppercase">{t.joined}</span>
                                        </div>
                                    </td>
                                    <td className="p-4 bg-white/[0.03] border-t border-b border-white/5 group-hover/row:bg-purple-500/15 transition-all duration-500">
                                        <span className={`text-[9px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest border shadow-xl ${
                                            t.status === 'Paid' ? 'text-green-400 bg-green-500/15 border-green-500/30' : 
                                            t.status === 'Pending' ? 'text-orange-400 bg-orange-500/15 border-orange-500/30' : 
                                            'text-red-400 bg-red-500/15 border-red-500/30'
                                        }`}>
                                            {t.status}
                                        </span>
                                    </td>
                                    <td className="p-4 bg-white/[0.03] rounded-r-3xl border-r border-t border-b border-white/5 group-hover/row:bg-purple-500/15 transition-all duration-500 text-right pr-6">
                                        <button className="p-2.5 rounded-2xl bg-white/[0.03] hover:bg-white/10 transition-all border border-white/10 text-gray-500 hover:text-white shadow-lg">
                                            <Users className="w-4 h-4" />
                                        </button>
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
