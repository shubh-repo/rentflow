"use client";
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Lock } from 'lucide-react';
import Link from 'next/link';
import { useMock } from '@/lib/MockContext';

export default function AddTenantPage() {
    const router = useRouter();
    const { addTenant, properties, canAddTenant, userPlan } = useMock();
    const [form, setForm] = useState({ name: '', email: '', phone: '', property: '', rent: '', moveIn: '' });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addTenant({
            name: form.name,
            email: form.email,
            property: form.property,
            status: "Active"
        });
        alert('Tenant added successfully!');
        router.push('/dashboard/tenants');
    };

    const inputClass = "w-full px-4 py-3 bg-[#0A0A12] border border-white/5 rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 transition-colors [color-scheme:dark] [&::-webkit-inner-spin-button]:appearance-none";

    return (
        <div className="max-w-2xl">
            <Link href="/dashboard/tenants" className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-200 mb-6"><ArrowLeft className="w-4 h-4" /> Back to Tenants</Link>
            <h1 className="text-2xl font-bold text-white mb-2">Add New Tenant</h1>
            <p className="text-sm text-gray-500 mb-8">Fill in tenant details and assign a property.</p>

            {!canAddTenant ? (
                <div className="glass-card border-purple-500/30 rounded-xl p-8 text-center space-y-4 max-w-md mx-auto mt-12">
                    <div className="w-14 h-14 bg-purple-500/10 rounded-full flex items-center justify-center mx-auto text-purple-400 mb-2">
                        <Lock className="w-6 h-6" />
                    </div>
                    <h2 className="text-xl font-bold text-white">Tenant Limit Reached</h2>
                    <p className="text-gray-400 text-sm">
                        You have reached your plan limit. Upgrade to continue.
                    </p>
                    <div className="pt-4">
                        <Link href="/"><Button size="lg" className="w-full">View Plans & Upgrade</Button></Link>
                    </div>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-5 glass-card border-white/5 rounded-xl p-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-sm text-gray-400 mb-1.5 block">Full Name*</label><input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="John Doe" required className={inputClass} /></div>
                        <div><label className="text-sm text-gray-400 mb-1.5 block">Email*</label><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="john@example.com" required className={inputClass} /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-sm text-gray-400 mb-1.5 block">Phone</label><input type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" className={inputClass} /></div>
                        <div><label className="text-sm text-gray-400 mb-1.5 block">Move-in Date</label><input type="date" value={form.moveIn} onChange={e => setForm({ ...form, moveIn: e.target.value })} className={inputClass} /></div>
                    </div>
                    <div><label className="text-sm text-gray-400 mb-1.5 block">Assign Property*</label>
                        <select value={form.property} onChange={e => setForm({ ...form, property: e.target.value })} required className={`${inputClass} appearance-none cursor-pointer bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M7%2010L12%2015L17%2010%22%20stroke%3D%22%239CA3AF%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E')] bg-[length:24px] bg-[position:96%_center] bg-no-repeat`}>
                            <option value="" className="bg-[#0A0A12]">Select a property</option>
                            {properties.map(p => (
                                <option key={p.id} value={p.name} className="bg-[#0A0A12]">{p.name}</option>
                            ))}
                        </select>
                    </div>
                    <div><label className="text-sm text-gray-400 mb-1.5 block">Monthly Rent (₹)*</label><input type="number" value={form.rent} onChange={e => setForm({ ...form, rent: e.target.value })} placeholder="15000" required className={inputClass} /></div>
                    <div className="flex gap-3 pt-2">
                        <Button type="submit" size="lg">Add Tenant</Button>
                        <Link href="/dashboard/tenants"><Button type="button" variant="secondary" size="lg">Cancel</Button></Link>
                    </div>
                </form>
            )}
        </div>
    );
}
