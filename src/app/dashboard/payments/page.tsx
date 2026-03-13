"use client";
import { CreditCard, Download, Search, Filter } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useState } from 'react';
import { useMock } from '@/lib/MockContext';

export default function PaymentsPage() {
    const { payments } = useMock();
    const [filter, setFilter] = useState('all');
    const filtered = filter === 'all' ? payments : payments.filter(p => p.status.toLowerCase() === filter);

    const handleExport = () => {
        if (filtered.length === 0) return;
        
        const headers = ['Tenant Name', 'Property Name', 'Rent Amount', 'Payment Date', 'Payment Status', 'Payment Method', 'Transaction Reference', 'Month'];
        const csvContent = [
            headers.join(','),
            ...filtered.map(p => [
                `"${p.tenant || 'N/A'}"`,
                `"${p.property || 'N/A'}"`,
                `"${p.amount || '0'}"`,
                `"${p.date || 'N/A'}"`,
                `"${p.status || 'Pending'}"`,
                `"${p.method || 'Direct'}"`,
                `"${p.transaction_ref || p.id || 'N/A'}"`,
                `"${p.date ? new Date(p.date).toLocaleString('default', { month: 'long', year: 'numeric' }) : 'N/A'}"`
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `rentflow_payments_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                <div><h1 className="text-2xl font-bold text-white">Payments</h1><p className="text-sm text-gray-500 mt-1">Track all rent payments</p></div>
                <Button variant="secondary" onClick={handleExport} className="gap-2"><Download className="w-4 h-4" /> Export CSV</Button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input type="text" placeholder="Search payments..." className="w-full pl-10 pr-4 py-2.5 glass-panel border-white/5 rounded-lg text-sm text-gray-300 placeholder-gray-500 focus:outline-none focus:border-purple-500/50 transition-colors" />
                </div>
                <div className="flex gap-2">
                    {['all', 'paid', 'pending', 'late'].map(f => (
                        <button key={f} onClick={() => setFilter(f)} className={`px-3 py-2 rounded-lg text-xs font-medium capitalize transition-all ${filter === f ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' : 'bg-white/[0.02] text-gray-400 border border-white/5 hover:border-[#3E3E58]'}`}>{f}</button>
                    ))}
                </div>
            </div>

            <div className="glass-card border-white/5 rounded-xl overflow-hidden responsive-table">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-white/5">
                            <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Tenant</th>
                            <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Property</th>
                            <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Amount</th>
                            <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Method</th>
                            <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map(p => (
                            <tr key={p.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors">
                                <td className="p-4 flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold">{p.tenant.charAt(0)}</div>
                                    <span className="text-sm font-medium text-gray-200">{p.tenant}</span>
                                </td>
                                <td className="p-4 text-sm text-gray-400">{p.property}</td>
                                <td className="p-4">
                                    <div className="text-sm font-medium text-white">{p.amount}</div>
                                    {p.platformFee > 0 && (
                                        <div className="text-xs text-red-400 mt-0.5">-₹{p.platformFee} Fee</div>
                                    )}
                                </td>
                                <td className="p-4 whitespace-nowrap"><span className="text-xs bg-[#1E1E2E] text-gray-400 px-2 py-1 rounded-full flex items-center gap-1 w-fit"><CreditCard className="w-3 h-3" />{p.method}</span></td>
                                <td className="p-4 whitespace-nowrap"><span className={`text-xs font-medium px-2.5 py-1 rounded-full ${p.status === 'Paid' ? 'status-paid' : p.status === 'Pending' ? 'status-pending' : 'status-late'}`}>• {p.status}</span></td>
                                <td className="p-4 text-sm text-gray-500 whitespace-nowrap">{p.date}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
