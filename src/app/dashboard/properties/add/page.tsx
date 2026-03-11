"use client";
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Lock } from 'lucide-react';
import Link from 'next/link';
import { useMock } from '@/lib/MockContext';

export default function AddPropertyPage() {
    const router = useRouter();
    const { addProperty, canAddProperty, userPlan } = useMock();
    const [form, setForm] = useState({ name: '', address: '', type: 'Apartment', units: '', rent: '', description: '' });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addProperty({
            name: form.name,
            address: form.address,
            type: form.type,
            rent: `₹${parseInt(form.rent).toLocaleString()}`,
        });
        alert('Property added successfully!');
        router.push('/dashboard/properties');
    };

    const inputClass = "w-full px-4 py-3 bg-[#0A0A12] border border-white/5 rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 transition-colors [color-scheme:dark] [&::-webkit-inner-spin-button]:appearance-none";

    return (
        <div className="max-w-2xl">
            <Link href="/dashboard/properties" className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-200 mb-6 transition-colors"><ArrowLeft className="w-4 h-4" /> Back to Properties</Link>
            <h1 className="text-2xl font-bold text-white mb-2">Add New Property</h1>
            <p className="text-sm text-gray-500 mb-8">Fill in the details to add a new property.</p>

            {!canAddProperty ? (
                <div className="glass-card border-purple-500/30 rounded-xl p-8 text-center space-y-4 max-w-md mx-auto mt-12">
                    <div className="w-14 h-14 bg-purple-500/10 rounded-full flex items-center justify-center mx-auto text-purple-400 mb-2">
                        <Lock className="w-6 h-6" />
                    </div>
                    <h2 className="text-xl font-bold text-white">Property Limit Reached</h2>
                    <p className="text-gray-400 text-sm">
                        You have reached your plan limit. Upgrade to continue.
                    </p>
                    <div className="pt-4">
                        <Link href="/"><Button size="lg" className="w-full">View Plans & Upgrade</Button></Link>
                    </div>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-5 glass-card border-white/5 rounded-xl p-6">
                    <div>
                        <label className="text-sm text-gray-400 mb-1.5 block">Property Name*</label>
                        <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Skyline Apartments" required className={inputClass} />
                    </div>
                    <div>
                        <label className="text-sm text-gray-400 mb-1.5 block">Address*</label>
                        <input type="text" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="Full address" required className={inputClass} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm text-gray-400 mb-1.5 block">Property Type</label>
                            <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className={`${inputClass} appearance-none cursor-pointer bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M7%2010L12%2015L17%2010%22%20stroke%3D%22%239CA3AF%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E')] bg-[length:24px] bg-[position:96%_center] bg-no-repeat`}>
                                <option value="Apartment" className="bg-[#0A0A12]">Apartment</option>
                                <option value="Villa" className="bg-[#0A0A12]">Villa</option>
                                <option value="Flat" className="bg-[#0A0A12]">Flat</option>
                                <option value="House" className="bg-[#0A0A12]">House</option>
                                <option value="Commercial" className="bg-[#0A0A12]">Commercial</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-sm text-gray-400 mb-1.5 block">Number of Units</label>
                            <input type="number" value={form.units} onChange={e => setForm({ ...form, units: e.target.value })} placeholder="e.g. 8" className={inputClass} />
                        </div>
                    </div>
                    <div>
                        <label className="text-sm text-gray-400 mb-1.5 block">Monthly Rent (₹)*</label>
                        <input type="number" value={form.rent} onChange={e => setForm({ ...form, rent: e.target.value })} placeholder="e.g. 15000" required className={inputClass} />
                    </div>
                    <div>
                        <label className="text-sm text-gray-400 mb-1.5 block">Description</label>
                        <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Optional description..." rows={3} className={inputClass} />
                    </div>
                    <div className="flex gap-3 pt-2">
                        <Button type="submit" size="lg">Add Property</Button>
                        <Link href="/dashboard/properties"><Button type="button" variant="secondary" size="lg">Cancel</Button></Link>
                    </div>
                </form>
            )}
        </div>
    );
}
