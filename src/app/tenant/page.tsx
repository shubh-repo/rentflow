"use client";
import { Button } from '@/components/ui/Button';
import { CreditCard, Building2, Calendar, CheckCircle2, Clock, Download, ArrowRight } from 'lucide-react';

const paymentHistory = [
    { month: "October 2025", amount: "₹15,000", status: "Paid", date: "Oct 1, 2025", method: "UPI AutoPay" },
    { month: "September 2025", amount: "₹15,000", status: "Paid", date: "Sep 1, 2025", method: "UPI AutoPay" },
    { month: "August 2025", amount: "₹15,000", status: "Paid", date: "Aug 2, 2025", method: "Payment Link" },
    { month: "July 2025", amount: "₹15,000", status: "Paid", date: "Jul 1, 2025", method: "UPI AutoPay" },
];

export default function TenantPortalPage() {
    return (
        <div className="min-h-screen bg-transparent text-gray-200">
            {/* Top Bar */}
            <nav className="h-16 bg-transparent border-b border-white/5 flex items-center justify-between px-6">
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-violet-600 flex items-center justify-center"><span className="text-white font-bold text-sm">R</span></div>
                    <span className="font-bold text-lg text-white">RentFlow</span>
                </div>
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold">J</div>
                    <span className="text-sm text-gray-300 hidden sm:block">John Doe</span>
                </div>
            </nav>

            <main className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
                <h1 className="text-2xl font-bold text-white mb-2">Welcome, John</h1>
                <p className="text-sm text-gray-500 mb-8">Manage your rent payments and view history</p>

                {/* Summary Cards */}
                <div className="grid sm:grid-cols-3 gap-4 mb-8">
                    <div className="glass-card border-white/5 rounded-xl p-5">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 rounded-lg bg-purple-500/10 border border-purple-500/20"><Building2 className="w-4 h-4 text-purple-400" /></div>
                            <p className="text-sm text-gray-500">Property</p>
                        </div>
                        <p className="text-lg font-bold text-white">Skyline Apt #12</p>
                        <p className="text-xs text-gray-500 mt-1">MG Road, Bangalore</p>
                    </div>
                    <div className="glass-card border-white/5 rounded-xl p-5">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 rounded-lg bg-green-500/10 border border-green-500/20"><CreditCard className="w-4 h-4 text-green-400" /></div>
                            <p className="text-sm text-gray-500">Monthly Rent</p>
                        </div>
                        <p className="text-lg font-bold text-white">₹15,000</p>
                        <p className="text-xs text-green-400 mt-1">AutoPay Active</p>
                    </div>
                    <div className="glass-card border-white/5 rounded-xl p-5">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20"><Calendar className="w-4 h-4 text-blue-400" /></div>
                            <p className="text-sm text-gray-500">Next Due Date</p>
                        </div>
                        <p className="text-lg font-bold text-white">Nov 1, 2025</p>
                        <p className="text-xs text-gray-500 mt-1">Auto-deduction enabled</p>
                    </div>
                </div>

                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Payment History */}
                    <div className="lg:col-span-2 glass-card border-white/5 rounded-xl overflow-hidden">
                        <div className="flex items-center justify-between p-5 border-b border-white/5">
                            <h2 className="text-lg font-semibold text-white">Payment History</h2>
                            <button className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1"><Download className="w-3 h-3" /> Download Receipts</button>
                        </div>
                        <div className="responsive-table">
                            <table className="w-full">
                                <thead><tr className="border-b border-white/5">
                                    <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Month</th>
                                    <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Amount</th>
                                    <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Method</th>
                                    <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Status</th>
                                    <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Date</th>
                                </tr></thead>
                                <tbody>
                                    {paymentHistory.map((p, i) => (
                                        <tr key={i} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
                                            <td className="p-4 text-sm text-gray-200 font-medium">{p.month}</td>
                                            <td className="p-4 text-sm font-medium text-white">{p.amount}</td>
                                            <td className="p-4 text-xs text-gray-400">{p.method}</td>
                                            <td className="p-4"><span className="text-xs font-medium px-2.5 py-1 rounded-full status-paid">• {p.status}</span></td>
                                            <td className="p-4 text-sm text-gray-500">{p.date}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Pay Now / Actions */}
                    <div className="space-y-4">
                        <div className="bg-gradient-to-br from-purple-600/20 to-violet-600/10 border border-purple-500/20 rounded-xl p-6 text-center">
                            <h3 className="text-lg font-bold text-white mb-2">Pay Rent Now</h3>
                            <p className="text-sm text-gray-400 mb-4">Quick one-time payment</p>
                            <p className="text-3xl font-bold text-white mb-4">₹15,000</p>
                            <Button fullWidth size="lg" className="gap-2">Pay Now <ArrowRight className="w-4 h-4" /></Button>
                        </div>
                        <div className="glass-card border-white/5 rounded-xl p-5">
                            <h3 className="text-sm font-semibold text-white mb-3">Payment Status</h3>
                            <div className="flex items-center gap-3 p-3 rounded-lg bg-green-500/5 border border-green-500/10">
                                <CheckCircle2 className="w-5 h-5 text-green-400" />
                                <div>
                                    <p className="text-sm text-green-400 font-medium">All Caught Up!</p>
                                    <p className="text-xs text-gray-500">No pending payments</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
