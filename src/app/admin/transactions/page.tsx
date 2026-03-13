"use client";
import { CreditCard, Search, Download, ExternalLink, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useMock } from '@/lib/MockContext';
import { useState } from 'react';

export default function TransactionsPage() {
    const { allPayments } = useMock();
    const [search, setSearch] = useState("");

    const filteredPayments = allPayments.filter(p => 
        p.transaction_ref?.toLowerCase().includes(search.toLowerCase()) ||
        p.tenant_id?.toLowerCase().includes(search.toLowerCase())
    );

    const exportToCSV = () => {
        const headers = ["Date", "Txn ID", "Amount", "Platform Fee", "Status"];
        const rows = filteredPayments.map(p => [
            new Date(p.created_at).toLocaleDateString(),
            p.transaction_ref || 'N/A',
            p.amount,
            p.platform_fee,
            p.status
        ]);
        
        const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `platform_transactions_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-2xl font-bold text-white tracking-tight">Audit Log</h1>
                    <p className="text-sm text-gray-500 mt-1 uppercase tracking-widest text-[10px] font-bold">Platform Transaction History</p>
                </div>
                
                <div className="flex items-center gap-4">
                    <button 
                        onClick={exportToCSV}
                        className="px-6 py-2.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs font-bold uppercase tracking-widest text-gray-300 hover:text-white hover:bg-white/5 transition-all flex items-center gap-2"
                    >
                        <Download className="w-4 h-4" /> Export CSV
                    </button>
                    <div className="relative group max-w-xs w-full hidden sm:block">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-gray-500 group-focus-within:text-purple-400 transition-colors" />
                        </div>
                        <input 
                            type="text" 
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search Txn ID..." 
                            className="block w-full pl-11 pr-4 py-2.5 bg-white/[0.03] border border-white/5 rounded-xl text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-purple-500/40 backdrop-blur-xl transition-all" 
                        />
                    </div>
                </div>
            </div>

            <div className="glass-card border-white/5 rounded-[24px] bg-white/[0.02] backdrop-blur-3xl overflow-hidden group shadow-2xl">
                <div className="responsive-table p-4">
                    <table className="w-full border-separate border-spacing-y-3">
                        <thead>
                            <tr className="text-left text-[11px] font-bold text-gray-500 uppercase tracking-widest px-4">
                                <th className="pb-2 pl-4">Timestamp</th>
                                <th className="pb-2">Transaction Reference</th>
                                <th className="pb-2">Total Amount</th>
                                <th className="pb-2">Revenue (Fee)</th>
                                <th className="pb-2">Status</th>
                                <th className="pb-2 pr-4 text-right">Details</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredPayments.map((p, i) => (
                                <tr key={p.id} className="group/row transition-all duration-300">
                                    <td className="p-4 bg-white/[0.03] rounded-l-3xl border-l border-t border-b border-white/5 group-hover/row:bg-blue-500/15 transition-all duration-500">
                                        <div className="flex items-center gap-3">
                                            <Calendar className="w-4 h-4 text-blue-400/60" />
                                            <span className="text-[11px] text-gray-400 font-black font-mono tracking-widest">{new Date(p.created_at).toLocaleDateString()}</span>
                                        </div>
                                    </td>
                                    <td className="p-4 bg-white/[0.03] border-t border-b border-white/5 group-hover/row:bg-blue-500/15 transition-all duration-500">
                                        <code className="text-[10px] text-purple-400 font-black bg-purple-500/10 px-3 py-1.5 rounded-xl border border-purple-500/20 tracking-widest uppercase shadow-lg">
                                            {p.transaction_ref || 'INTERNAL-REF'}
                                        </code>
                                    </td>
                                    <td className="p-4 bg-white/[0.03] border-t border-b border-white/5 group-hover/row:bg-blue-500/15 transition-all duration-500">
                                        <span className="text-sm font-black text-white tracking-widest">₹{Number(p.amount).toLocaleString()}</span>
                                    </td>
                                    <td className="p-4 bg-white/[0.03] border-t border-b border-white/5 group-hover/row:bg-blue-500/15 transition-all duration-500">
                                        <div className="flex flex-col">
                                            <span className="text-[13px] font-black text-green-400 tracking-tight">₹{p.platform_fee || 0}</span>
                                            <span className="text-[9px] text-gray-600 uppercase font-black tracking-widest">Profit Share</span>
                                        </div>
                                    </td>
                                    <td className="p-4 bg-white/[0.03] border-t border-b border-white/5 group-hover/row:bg-blue-500/15 transition-all duration-500">
                                        <span className={`inline-flex items-center gap-2 text-[9px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest border shadow-xl ${
                                            p.status === 'Paid' ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'
                                        }`}>
                                            <div className={`w-1.5 h-1.5 rounded-full ${p.status === 'Paid' ? 'bg-green-400' : 'bg-red-400'}`} />
                                            {p.status}
                                        </span>
                                    </td>
                                    <td className="p-4 bg-white/[0.03] rounded-r-3xl border-r border-t border-b border-white/5 group-hover/row:bg-blue-500/15 transition-all duration-500 text-right pr-6">
                                        <button className="p-2.5 rounded-2xl bg-white/[0.03] hover:bg-white/10 transition-all border border-white/5 group/link shadow-lg">
                                            <ExternalLink className="w-4 h-4 text-gray-500 group-hover/link:text-white transition-all transform group-hover/link:scale-110" />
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
