"use client";
import { CreditCard, Search, Download } from 'lucide-react';
import { Button } from '@/components/ui/Button';

const transactions = [
    { id: "TXN-001", tenant: "John Doe", landlord: "Ananya Sharma", amount: "₹15,000", platform_fee: "₹150", status: "Paid", date: "Oct 12, 2025" },
    { id: "TXN-002", tenant: "Sarah Miller", landlord: "Rajesh Kumar", amount: "₹35,000", platform_fee: "₹350", status: "Pending", date: "Oct 10, 2025" },
    { id: "TXN-003", tenant: "Robert King", landlord: "Meera Patel", amount: "₹12,000", platform_fee: "₹120", status: "Failed", date: "Oct 1, 2025" },
    { id: "TXN-004", tenant: "Priya Sharma", landlord: "Ananya Sharma", amount: "₹22,000", platform_fee: "₹220", status: "Paid", date: "Oct 5, 2025" },
    { id: "TXN-005", tenant: "Amit Patel", landlord: "Priya Reddy", amount: "₹15,000", platform_fee: "₹150", status: "Paid", date: "Oct 3, 2025" },
];

export default function TransactionsPage() {
    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <div className="max-w-6xl mx-auto">
                <div className="flex items-center justify-between mb-6">
                    <div><h1 className="text-2xl font-bold text-white">Transactions</h1><p className="text-sm text-gray-500 mt-1">All platform transactions</p></div>
                    <Button variant="secondary" className="gap-2"><Download className="w-4 h-4" /> Export</Button>
                </div>
                <div className="glass-card border-white/5 rounded-xl overflow-hidden responsive-table">
                    <table className="w-full">
                        <thead><tr className="border-b border-white/5">
                            <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">ID</th>
                            <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Tenant</th>
                            <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Landlord</th>
                            <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Amount</th>
                            <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Fee</th>
                            <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Date</th>
                        </tr></thead>
                        <tbody>
                            {transactions.map(t => (
                                <tr key={t.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
                                    <td className="p-4 text-xs text-gray-500 font-mono">{t.id}</td>
                                    <td className="p-4 text-sm text-gray-200">{t.tenant}</td>
                                    <td className="p-4 text-sm text-gray-400">{t.landlord}</td>
                                    <td className="p-4 text-sm font-medium text-white">{t.amount}</td>
                                    <td className="p-4 text-sm text-purple-400">{t.platform_fee}</td>
                                    <td className="p-4"><span className={`text-xs font-medium px-2.5 py-1 rounded-full ${t.status === 'Paid' ? 'status-paid' : t.status === 'Pending' ? 'status-pending' : 'status-late'}`}>• {t.status}</span></td>
                                    <td className="p-4 text-sm text-gray-500">{t.date}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
