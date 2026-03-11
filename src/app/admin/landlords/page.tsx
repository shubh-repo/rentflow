"use client";
import { Users, Search, MoreVertical, Building2, CreditCard } from 'lucide-react';

const landlords = [
    { name: "Ananya Sharma", email: "ananya@email.com", properties: 8, tenants: 24, revenue: "₹1,45,000", plan: "Pro", status: "Active" },
    { name: "Rajesh Kumar", email: "rajesh@email.com", properties: 3, tenants: 12, revenue: "₹72,000", plan: "Free", status: "Active" },
    { name: "Meera Patel", email: "meera@email.com", properties: 5, tenants: 18, revenue: "₹95,000", plan: "Pro", status: "Active" },
    { name: "Vikram Singh", email: "vikram@email.com", properties: 2, tenants: 6, revenue: "₹38,000", plan: "Free", status: "Inactive" },
    { name: "Priya Reddy", email: "priya@email.com", properties: 12, tenants: 42, revenue: "₹3,20,000", plan: "Premium", status: "Active" },
];

export default function LandlordsPage() {
    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <div className="max-w-6xl mx-auto">
                <h1 className="text-2xl font-bold text-white mb-2">Landlords</h1>
                <p className="text-sm text-gray-500 mb-6">All registered landlords on the platform</p>

                <div className="relative mb-6 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input type="text" placeholder="Search landlords..." className="w-full pl-10 pr-4 py-2.5 glass-panel border-white/5 rounded-lg text-sm text-gray-300 placeholder-gray-500 focus:outline-none focus:border-purple-500/50" />
                </div>

                <div className="glass-card border-white/5 rounded-xl overflow-hidden responsive-table">
                    <table className="w-full">
                        <thead><tr className="border-b border-white/5">
                            <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Landlord</th>
                            <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Properties</th>
                            <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Tenants</th>
                            <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Revenue</th>
                            <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Plan</th>
                            <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Status</th>
                        </tr></thead>
                        <tbody>
                            {landlords.map((l, i) => (
                                <tr key={i} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
                                    <td className="p-4 flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold">{l.name.charAt(0)}</div><div><p className="text-sm text-gray-200">{l.name}</p><p className="text-xs text-gray-500">{l.email}</p></div></td>
                                    <td className="p-4 text-sm text-gray-400">{l.properties}</td>
                                    <td className="p-4 text-sm text-gray-400">{l.tenants}</td>
                                    <td className="p-4 text-sm font-medium text-white">{l.revenue}</td>
                                    <td className="p-4"><span className={`text-xs px-2 py-1 rounded-full ${l.plan === 'Premium' ? 'bg-purple-500/10 text-purple-400' : l.plan === 'Pro' ? 'bg-blue-500/10 text-blue-400' : 'bg-[#1E1E2E] text-gray-400'}`}>{l.plan}</span></td>
                                    <td className="p-4"><span className={`text-xs font-medium px-2.5 py-1 rounded-full ${l.status === 'Active' ? 'status-paid' : 'bg-gray-500/10 text-gray-400'}`}>• {l.status}</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
