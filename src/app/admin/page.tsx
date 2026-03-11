"use client";
import { StatsCard } from '@/components/Dashboard/StatsCard';
import { Button } from '@/components/ui/Button';
import { Users, Building2, CreditCard, ShieldCheck, TrendingUp, AlertCircle, Settings, LayoutDashboard, FileText, HelpCircle, LogOut, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useMock } from '@/lib/MockContext';

export default function AdminPage() {
    const { adminData } = useMock();

    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <div className="flex items-center justify-between mb-8">
                <div className="ml-12 lg:ml-0"><h1 className="text-2xl font-bold text-white">Admin Dashboard</h1><p className="text-sm text-gray-500 mt-1">Platform-wide overview</p></div>
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-white text-xs font-bold">A</div>
                    <span className="text-sm text-gray-300 hidden sm:block">Admin</span>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatsCard title="Total Landlords" value={adminData.totalLandlords.toString()} icon={<Users className="w-5 h-5" />} color="purple" trend={{ value: "+12", isPositive: true }} />
                <StatsCard title="Total Properties" value={adminData.totalProperties.toString()} icon={<Building2 className="w-5 h-5" />} color="blue" trend={{ value: "+45", isPositive: true }} />
                <StatsCard title="Total Revenue" value={adminData.totalPayments} icon={<TrendingUp className="w-5 h-5" />} color="green" trend={{ value: "+18%", isPositive: true }} />
                <StatsCard title="Active Issues" value="12" icon={<AlertCircle className="w-5 h-5" />} color="orange" />
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                {/* Recent Landlords */}
                <div className="glass-card border-white/5 rounded-xl overflow-hidden">
                    <div className="flex items-center justify-between p-5 border-b border-white/5">
                        <h2 className="text-lg font-semibold text-white">Recent Landlords</h2>
                        <Link href="/admin/landlords" className="text-xs text-purple-400 hover:text-purple-300">View All →</Link>
                    </div>
                    <div className="responsive-table">
                        <table className="w-full">
                            <thead><tr className="border-b border-white/5">
                                <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Name</th>
                                <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Properties</th>
                                <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Revenue</th>
                                <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Status</th>
                            </tr></thead>
                            <tbody>
                                {adminData.recentLandlords.map((l: any, i: number) => (
                                    <tr key={i} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
                                        <td className="p-4 flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold">{l.name.charAt(0)}</div><span className="text-sm text-gray-200">{l.name}</span></td>
                                        <td className="p-4 text-sm text-gray-400">{l.properties}</td>
                                        <td className="p-4 text-sm font-medium text-white">{l.revenue}</td>
                                        <td className="p-4"><span className="text-xs font-medium px-2.5 py-1 rounded-full status-paid">• {l.status}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Recent Transactions */}
                <div className="glass-card border-white/5 rounded-xl overflow-hidden">
                    <div className="flex items-center justify-between p-5 border-b border-white/5">
                        <h2 className="text-lg font-semibold text-white">Recent Transactions</h2>
                        <Link href="/admin/transactions" className="text-xs text-purple-400 hover:text-purple-300">View All →</Link>
                    </div>
                    <div className="responsive-table">
                        <table className="w-full">
                            <thead><tr className="border-b border-white/5">
                                <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Tenant</th>
                                <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Amount</th>
                                <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Status</th>
                                <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Date</th>
                            </tr></thead>
                            <tbody>
                                {adminData.recentTransactions.map((t: any, i: number) => (
                                    <tr key={i} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
                                        <td className="p-4 text-sm text-gray-200">{t.tenant}</td>
                                        <td className="p-4 text-sm font-medium text-white">{t.amount}</td>
                                        <td className="p-4"><span className={`text-xs font-medium px-2.5 py-1 rounded-full ${t.status === 'Paid' ? 'status-paid' : t.status === 'Pending' ? 'status-pending' : 'status-late'}`}>• {t.status}</span></td>
                                        <td className="p-4 text-sm text-gray-500">{t.date}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
