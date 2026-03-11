"use client";
import { Building2, MapPin, Search, Users } from 'lucide-react';

const properties = [
    { name: "Skyline Apartments", owner: "Ananya Sharma", location: "MG Road, Bangalore", units: 8, tenants: 6, revenue: "₹96,000", type: "Apartment" },
    { name: "Green Valley Villa", owner: "Rajesh Kumar", location: "Jubilee Hills, Hyderabad", units: 1, tenants: 1, revenue: "₹35,000", type: "Villa" },
    { name: "Oak Tower", owner: "Meera Patel", location: "Sector 62, Noida", units: 12, tenants: 10, revenue: "₹1,20,000", type: "Apartment" },
    { name: "Sunrise Flats", owner: "Ananya Sharma", location: "Andheri West, Mumbai", units: 4, tenants: 3, revenue: "₹66,000", type: "Flat" },
    { name: "Park Avenue", owner: "Priya Reddy", location: "Whitefield, Bangalore", units: 20, tenants: 18, revenue: "₹2,70,000", type: "Apartment" },
];

export default function AdminPropertiesPage() {
    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <div className="max-w-6xl mx-auto">
                <h1 className="text-2xl font-bold text-white mb-2">Properties Overview</h1>
                <p className="text-sm text-gray-500 mb-6">All properties on the platform</p>
                <div className="relative mb-6 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input type="text" placeholder="Search properties..." className="w-full pl-10 pr-4 py-2.5 glass-panel border-white/5 rounded-lg text-sm text-gray-300 placeholder-gray-500 focus:outline-none focus:border-purple-500/50" />
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {properties.map((p, i) => (
                        <div key={i} className="glass-card border-white/5 rounded-xl p-5 hover:border-[#3E3E58] transition-all">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-base font-semibold text-white">{p.name}</h3>
                                <span className="text-xs bg-[#1E1E2E] text-gray-400 px-2 py-1 rounded-full">{p.type}</span>
                            </div>
                            <p className="text-xs text-gray-500 flex items-center gap-1 mb-3"><MapPin className="w-3 h-3" />{p.location}</p>
                            <p className="text-xs text-gray-400 mb-3">Owner: <span className="text-gray-300">{p.owner}</span></p>
                            <div className="flex items-center gap-4 text-xs text-gray-400">
                                <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{p.tenants}/{p.units}</span>
                                <span className="text-green-400 font-medium">{p.revenue}/mo</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
