"use client";
import { StatsCard } from '@/components/Dashboard/StatsCard';
import { Button } from '@/components/ui/Button';
import { Building2, Users, CreditCard, AlertCircle, Plus, UserPlus, ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useMock } from '@/lib/MockContext';





export default function DashboardPage() {
    const { properties, tenants, payments } = useMock();

    const paidTenants = tenants.filter(t => t.rentStatus === 'Paid').length;
    const pendingTenants = tenants.filter(t => t.rentStatus === 'Pending' || !t.rentStatus).length;
    const lateTenants = tenants.filter(t => t.rentStatus === 'Late').length;

    const healthPercentage = tenants.length > 0 ? Math.round((paidTenants / tenants.length) * 100) : 100;
    const dashOffset = 163 - (163 * healthPercentage / 100);

    return (
        <div className="relative z-10 animate-in">
            {/* Background Blob for Dashboard */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blob blob-purple opacity-20 pointer-events-none" />

            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Dashboard Overview</h1>
                    <p className="text-sm text-gray-400 mt-1">Welcome back! Here&apos;s your portfolio performance.</p>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatsCard title="Total Tenants" value={tenants.length.toString()} icon={<Users className="w-6 h-6" />} color="blue" trend={{ value: `+${tenants.length}`, isPositive: true }} />
                <StatsCard title="Paid Tenants" value={paidTenants.toString()} icon={<CheckCircle2 className="w-6 h-6" />} color="green" />
                <StatsCard title="Pending Tenants" value={pendingTenants.toString()} icon={<AlertCircle className="w-6 h-6" />} color="orange" />
                <StatsCard title="Late Tenants" value={lateTenants.toString()} icon={<XCircle className="w-6 h-6" />} color="red" />
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Recent Payments Table */}
                <div className="lg:col-span-2 glass-card rounded-2xl overflow-hidden shadow-[0_0_30px_rgba(0,0,0,0.2)]">
                    <div className="flex items-center justify-between p-6 border-b border-white/5 bg-white/[0.02]">
                        <h2 className="text-lg font-bold text-white">Recent Payments</h2>
                        <Link href="/dashboard/payments" className="text-sm text-fuchsia-400 hover:text-fuchsia-300 transition-colors font-medium">View All →</Link>
                    </div>
                    <div className="responsive-table">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-white/5 bg-[#0A0A12]/30">
                                    <th className="text-left p-5 text-xs font-semibold text-gray-400 uppercase tracking-wider">Tenant Name</th>
                                    <th className="text-left p-5 text-xs font-semibold text-gray-400 uppercase tracking-wider">Property</th>
                                    <th className="text-left p-5 text-xs font-semibold text-gray-400 uppercase tracking-wider">Amount</th>
                                    <th className="text-left p-5 text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                                    <th className="text-left p-5 text-xs font-semibold text-gray-400 uppercase tracking-wider">Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {payments.slice(0, 5).map((p, i) => (
                                    <tr key={i} className="border-b border-white/5 last:border-0 hover:bg-purple-500/5 transition-colors cursor-pointer group">
                                        <td className="p-5 flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-fuchsia-600 flex items-center justify-center text-white text-sm font-bold shadow-[0_0_10px_rgba(217,70,239,0.3)]">{p.tenant.charAt(0)}</div>
                                            <span className="text-sm text-gray-100 font-semibold group-hover:text-fuchsia-400 transition-colors">{p.tenant}</span>
                                        </td>
                                        <td className="p-5 text-sm text-gray-400">{p.property}</td>
                                        <td className="p-5">
                                            <div className="text-sm font-bold text-white tracking-wide">{p.amount}</div>
                                            {p.platformFee > 0 && (
                                                <div className="text-xs text-red-400 mt-1 font-medium">-₹{p.platformFee} Fee</div>
                                            )}
                                        </td>
                                        <td className="p-5 whitespace-nowrap">
                                            <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${p.status === 'Paid' ? 'status-paid' : p.status === 'Pending' ? 'status-pending' : 'status-late'}`}>
                                                • {p.status}
                                            </span>
                                        </td>
                                        <td className="p-5 text-sm text-gray-500 font-medium whitespace-nowrap">{p.date}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Right Sidebar */}
                <div className="space-y-6">
                    {/* Quick Actions */}
                    <div className="glass-card rounded-2xl p-6 relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-b from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                        <h3 className="text-sm font-bold text-white mb-5 uppercase tracking-wider">Quick Actions</h3>
                        <div className="space-y-3 relative z-10">
                            <Link href="/dashboard/properties/add" className="block">
                                <Button fullWidth variant="primary" className="justify-between"><span className="flex items-center gap-2"><Plus className="w-4 h-4" /> Add Property</span><ArrowRight className="w-4 h-4" /></Button>
                            </Link>
                            <Link href="/dashboard/tenants/add" className="block">
                                <Button fullWidth variant="secondary" className="justify-between"><span className="flex items-center gap-2"><UserPlus className="w-4 h-4" /> Add Tenant</span><ArrowRight className="w-4 h-4" /></Button>
                            </Link>
                            <Link href="/dashboard/payments" className="block">
                                <Button fullWidth variant="secondary" className="justify-between"><span className="flex items-center gap-2"><CreditCard className="w-4 h-4" /> Collect Payment</span><ArrowRight className="w-4 h-4" /></Button>
                            </Link>
                        </div>
                    </div>

                    {/* Property Summary */}
                    <div className="glass-card rounded-2xl p-6">
                        <h3 className="text-sm font-bold text-white mb-5 uppercase tracking-wider">Property Rent Summary</h3>
                        <div className="space-y-5">
                            {properties.map((p, i) => {
                                const propTenants = tenants.filter(t => t.property === p.name);
                                const expected = propTenants.reduce((acc, t) => acc + (t.rentAmount || 0), 0);
                                const collected = propTenants.filter(t => t.rentStatus === 'Paid').reduce((acc, t) => acc + (t.rentAmount || 0), 0);
                                const pct = expected > 0 ? Math.round((collected / expected) * 100) : 0;
                                return (
                                    <div key={i}>
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-xs font-medium text-gray-400 truncate max-w-[120px]">{p.name}</span>
                                            <span className="text-xs font-bold text-gray-200">₹{collected} / ₹{expected}</span>
                                        </div>
                                        <div className="h-2 bg-[#1A1A2A] rounded-full overflow-hidden border border-white/5">
                                            <div className="h-full bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.5)] rounded-full transition-all duration-1000" style={{ width: `${pct}%` }} />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Portfolio Health */}
                    <div className="glass-card rounded-2xl p-6 flex items-center gap-5 border-t border-[rgba(168,85,247,0.2)] bg-gradient-to-b from-purple-900/10 to-transparent">
                        <div className="relative w-16 h-16 shrink-0 glow-icon">
                            <svg className="w-16 h-16 transform -rotate-90"><circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" /><circle cx="32" cy="32" r="26" fill="none" stroke="url(#healthGradient)" strokeWidth="6" strokeDasharray="163" strokeDashoffset={dashOffset} strokeLinecap="round" className="transition-all duration-1000" />
                                <defs>
                                    <linearGradient id="healthGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                        <stop offset="0%" stopColor="#8B5CF6" />
                                        <stop offset="100%" stopColor="#D946EF" />
                                    </linearGradient>
                                </defs>
                            </svg>
                            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white">{healthPercentage}%</span>
                        </div>
                        <div>
                            <p className="text-base font-bold text-white mb-1">Portfolio Health</p>
                            <p className="text-sm text-fuchsia-400">{healthPercentage >= 80 ? 'Optimal performance' : healthPercentage >= 50 ? 'Needs attention' : 'Critical state'}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
