"use client";
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { Plus, Search, MapPin, Users, CreditCard, X } from 'lucide-react';
import { useMock } from '@/lib/MockContext';



export default function PropertiesPage() {
    const { properties, deleteProperty } = useMock();
    const [search, setSearch] = useState('');
    const filtered = properties.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

    return (
        <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-white">Properties</h1>
                    <p className="text-sm text-gray-500 mt-1">Manage all your properties</p>
                </div>
                <Link href="/dashboard/properties/add">
                    <Button className="gap-2"><Plus className="w-4 h-4" /> Add Property</Button>
                </Link>
            </div>

            <div className="relative mb-6 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search properties..." className="w-full pl-10 pr-4 py-2.5 glass-panel border-white/5 rounded-lg text-sm text-gray-300 placeholder-gray-500 focus:outline-none focus:border-purple-500/50 transition-colors" />
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtered.map(p => (
                    <div key={p.id} className="glass-card border-white/5 rounded-xl p-5 hover:border-[#3E3E58] transition-all duration-200 group">
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <h3 className="text-base font-semibold text-white">{p.name}</h3>
                                <p className="text-xs text-gray-500 flex items-center gap-1 mt-1"><MapPin className="w-3 h-3" />{p.address}</p>
                            </div>
                            <button onClick={() => { if (confirm('Delete property?')) deleteProperty(p.id) }} className="p-1.5 rounded-lg hover:bg-red-500/10 hover:text-red-400 text-gray-500 transition-colors" title="Delete Property">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="flex items-center gap-4 mb-4 text-xs text-gray-400">
                            <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {p.tenants || 0}/{p.units || 1} tenants</span>
                            <span className="flex items-center gap-1"><CreditCard className="w-3.5 h-3.5" /> {p.rent || 'N/A'}/mo</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${p.status !== 'Maintenance' ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'}`}>• {p.status || 'Active'}</span>
                            <span className="text-xs bg-[#1E1E2E] text-gray-400 px-2.5 py-1 rounded-full">{p.type}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
