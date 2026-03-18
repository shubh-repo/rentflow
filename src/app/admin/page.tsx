"use client";
import { useState, useEffect } from 'react';
import { useMock } from '@/lib/MockContext';
import { supabase } from '@/lib/supabase';
import { BroadcastForm } from './components/BroadcastForm';
import { StatsCard } from '@/components/Dashboard/StatsCard';
import { TrendingUp, Users, CreditCard, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function AdminPage() {
    const { adminStats, globalSettings } = useMock();
    const [pendingTickets, setPendingTickets] = useState(0);
    const [realStats, setRealStats] = useState({
        grossVolume: 0,
        platformFees: 0,
        subscriptionRevenue: 0,
        totalEarnings: 0
    });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchRealAdminData() {
            setIsLoading(true);
            try {
                // 1. Fetch Gross Rent & Platform Fees (from payments)
                const { data: payData } = await supabase
                    .from('payments')
                    .select('amount, platform_fee')
                    .eq('status', 'Completed');
                
                const volume = (payData || []).reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
                const fees = (payData || []).reduce((acc, p) => acc + (p.platform_fee || 0), 0);

                // 2. Fetch Subscription Revenue
                const { data: subData } = await supabase
                    .from('subscription_payments')
                    .select('amount')
                    .eq('status', 'Completed');
                
                const subs = (subData || []).reduce((acc, s) => acc + (s.amount || 0), 0);

                setRealStats({
                    grossVolume: volume,
                    platformFees: fees,
                    subscriptionRevenue: subs,
                    totalEarnings: fees + subs
                });

                // 3. Pending Tickets
                const { count } = await supabase
                    .from('support_tickets')
                    .select('*', { count: 'exact', head: true })
                    .eq('status', 'Open');
                setPendingTickets(count || 0);

            } catch (err) {
                console.error("Dashboard real fetch error:", err);
            } finally {
                setIsLoading(false);
            }
        }
        fetchRealAdminData();
    }, []);

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                <StatsCard 
                    title="Gross Rent Processed" 
                    value={`₹${realStats.grossVolume.toLocaleString()}`} 
                    icon={<CreditCard className="w-5 h-5" />} 
                    color="blue" 
                    trend={{ value: `Overall Volume`, isPositive: true }} 
                />
                <StatsCard 
                    title="RentFlow Earnings" 
                    value={`₹${realStats.totalEarnings.toLocaleString()}`} 
                    icon={<TrendingUp className="w-5 h-5 transition-transform group-hover:scale-110" />} 
                    color="green" 
                    trend={{ value: `Total Rev`, isPositive: true }} 
                />
                <StatsCard title="Total Landlords" value={adminStats.totalLandlords} icon={<Users className="w-5 h-5" />} color="purple" trend={{ value: "Verified Profiles", isPositive: true }} />
                <StatsCard title="Active Tenants" value={adminStats.totalTenants} icon={<Users className="w-5 h-5" />} color="orange" trend={{ value: "Active Users", isPositive: true }} />
                <StatsCard title="Pending Tickets" value={pendingTickets} icon={<AlertCircle className="w-5 h-5" />} color="red" trend={{ value: "Support Desk", isPositive: false }} />
            </div>

            <div className="grid md:grid-cols-3 gap-8">
                <div className="md:col-span-2">
                    <div className="glass-card border-white/5 rounded-[24px] p-6 bg-white/[0.02] backdrop-blur-3xl h-full flex items-center justify-between gap-6 overflow-hidden relative group">
                        <div className="absolute top-0 left-0 w-32 h-full bg-green-500/5 blur-[50px] -z-10" />
                        <div>
                            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Fee Breakdown</p>
                            <h3 className="text-xl font-bold text-white tracking-tight">Revenue Split</h3>
                            <div className="mt-4 flex gap-8">
                                <div>
                                    <p className="text-[9px] font-black text-purple-400 uppercase tracking-widest">Subscription Rev</p>
                                    <p className="text-lg font-black text-white italic">₹{realStats.subscriptionRevenue.toLocaleString()} <span className="text-[10px] text-gray-600 not-italic ml-1">PLANS</span></p>
                                </div>
                                <div className="w-px h-10 bg-white/5" />
                                <div>
                                    <p className="text-[9px] font-black text-blue-400 uppercase tracking-widest">Platform Fees</p>
                                    <p className="text-lg font-black text-white italic">₹{realStats.platformFees.toLocaleString()} <span className="text-[10px] text-gray-600 not-italic ml-1">FEE</span></p>
                                </div>
                            </div>
                        </div>
                        <div className="hidden sm:block">
                             <div className="w-24 h-24 rounded-full border-[6px] border-white/5 flex items-center justify-center relative">
                                <svg className="w-full h-full -rotate-90">
                                    <circle cx="48" cy="48" r="42" fill="none" stroke="currentColor" strokeWidth="6" className="text-white/5" />
                                    <circle cx="48" cy="48" r="42" fill="none" stroke="currentColor" strokeWidth="6" strokeDasharray="264" strokeDashoffset={264 - (264 * (realStats.platformFees / (realStats.totalEarnings || 1)))} className="text-blue-500 drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                                </svg>
                                <span className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-white">
                                    {Math.round((realStats.platformFees / (realStats.totalEarnings || 1)) * 100)}%
                                </span>
                             </div>
                        </div>
                    </div>
                </div>
                <BroadcastForm />
            </div>

            {/* Revenue Trends Chart */}
            <div className="glass-card border-white/5 rounded-[24px] p-8 bg-white/[0.02] backdrop-blur-3xl overflow-hidden relative group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 blur-[80px] -z-10 group-hover:bg-purple-500/10 transition-all duration-700" />
                
                <div className="flex items-center justify-between mb-10">
                    <div>
                        <h2 className="text-lg font-bold text-white tracking-tight">Revenue Trends (Last 6 Months)</h2>
                        <p className="text-xs text-gray-500 mt-1 uppercase tracking-widest">INR (₹)</p>
                    </div>
                </div>

                <div className="h-64 w-full relative">
                    <svg viewBox="0 0 1000 300" className="w-full h-full overflow-visible">
                        <defs>
                            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#A855F7" stopOpacity="0.4" />
                                <stop offset="50%" stopColor="#6366F1" stopOpacity="0.1" />
                                <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
                            </linearGradient>
                            <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                                <stop offset="0%" stopColor="#8B5CF6" />
                                <stop offset="50%" stopColor="#D946EF" />
                                <stop offset="100%" stopColor="#3B82F6" />
                            </linearGradient>
                        </defs>
                        
                        {/* Grid Lines */}
                        {[0, 75, 150, 225, 300].map(y => (
                            <line key={y} x1="0" y1={y} x2="1000" y2={y} stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                        ))}

                        {/* Area */}
                        <path d="M0,250 C150,230 250,180 400,180 C550,180 650,80 800,80 C900,80 950,50 1000,50 L1000,300 L0,300 Z" fill="url(#chartGradient)" />
                        
                        {/* Line */}
                        <path d="M0,250 C150,230 250,180 400,180 C550,180 650,80 800,80 C900,80 950,50 1000,50" 
                              fill="none" stroke="url(#lineGradient)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" 
                              className="drop-shadow-[0_0_8px_rgba(168,85,247,0.5)]" />

                        {/* Points */}
                        {[
                            {x: 400, y: 180, label: '₹17,200'},
                            {x: 800, y: 80, label: '₹48,200'},
                            {x: 1000, y: 50, label: '₹48,200'}
                        ].map((pt, i) => (
                            <g key={i}>
                                <circle cx={pt.x} cy={pt.y} r="6" fill="#A855F7" className="animate-pulse" />
                                <circle cx={pt.x} cy={pt.y} r="3" fill="white" />
                                <text x={pt.x} y={pt.y - 15} textAnchor="middle" fill="white" className="text-[12px] font-bold">{pt.label}</text>
                            </g>
                        ))}
                    </svg>
                    
                    {/* X-Axis Labels */}
                    <div className="flex justify-between mt-4 text-[11px] font-bold text-gray-600 uppercase tracking-widest px-2">
                        <span>Apr</span><span>May</span><span>Jun</span><span>Jul</span><span>Aug</span><span>Sep</span>
                    </div>
                </div>
            </div>

            <div className="grid lg:grid-cols-1 gap-8">
                {/* Recent Landlords Table - Ranked Style */}
                <div className="glass-card border-white/5 rounded-[24px] bg-white/[0.02] backdrop-blur-3xl overflow-hidden group">
                    <div className="flex items-center justify-between p-6 border-b border-white/5 bg-white/5">
                        <h2 className="text-lg font-bold text-white tracking-tight">Recent Landlords</h2>
                        <Link href="/admin/landlords" className="text-xs font-bold text-purple-400 hover:text-purple-300 uppercase tracking-widest flex items-center gap-2 group/link transition-all">
                            View All <TrendingUp className="w-3 h-3 group-hover/link:translate-x-1 transition-transform" />
                        </Link>
                    </div>
                    <div className="p-4">
                        <div className="responsive-table overflow-visible">
                            <table className="w-full border-separate border-spacing-y-2">
                                <thead>
                                    <tr className="text-left text-[11px] font-bold text-gray-500 uppercase tracking-widest px-4">
                                        <th className="pb-4 pl-4 w-12 text-center">Rank</th>
                                        <th className="pb-4 pl-4">Name</th>
                                        <th className="pb-4">Property</th>
                                        <th className="pb-4">Email</th>
                                        <th className="pb-4">Status</th>
                                        <th className="pb-4 pr-4 text-right">Joined Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {adminStats.recentLandlords?.map((l: any, i: number) => (
                                        <tr key={i} className="group/row transition-all duration-300">
                                            <td className="p-4 text-center">
                                                <span className="text-[10px] font-black text-gray-600 uppercase tracking-tighter">{i + 1}.</span>
                                            </td>
                                            <td className={`p-4 bg-white/[0.03] rounded-l-3xl border-l border-t border-b border-white/5 transition-all duration-500 ${
                                                i === 0 ? 'group-hover/row:bg-purple-500/15 group-hover/row:border-purple-500/30' : 
                                                i === 1 ? 'group-hover/row:bg-blue-500/15 group-hover/row:border-blue-500/30' :
                                                'group-hover/row:bg-white/10'
                                            }`}>
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500/20 to-indigo-600/20 flex items-center justify-center p-[1px] shadow-lg">
                                                        <div className="w-full h-full rounded-full bg-[#0A0A0F] overflow-hidden ring-1 ring-white/10">
                                                            <img src={`https://ui-avatars.com/api/?name=${l.name}&background=random`} alt={l.name} className="w-full h-full object-cover opacity-90 scale-110" />
                                                        </div>
                                                    </div>
                                                    <span className="text-[13px] font-bold text-white tracking-tight">{l.name}</span>
                                                </div>
                                            </td>
                                            <td className={`p-4 bg-white/[0.03] border-t border-b border-white/5 transition-all duration-500 ${
                                                i === 0 ? 'group-hover/row:bg-purple-500/15 group-hover/row:border-purple-500/30' : 
                                                i === 1 ? 'group-hover/row:bg-blue-500/15 group-hover/row:border-blue-500/30' :
                                                'group-hover/row:bg-white/10'
                                            }`}>
                                                <span className="text-[12px] text-gray-400 font-bold tracking-tight uppercase">{l.propertyCount || 0} Properties</span>
                                            </td>
                                            <td className={`p-4 bg-white/[0.03] border-t border-b border-white/5 transition-all duration-500 ${
                                                i === 0 ? 'group-hover/row:bg-purple-500/15 group-hover/row:border-purple-500/30' : 
                                                i === 1 ? 'group-hover/row:bg-blue-500/15 group-hover/row:border-blue-500/30' :
                                                'group-hover/row:bg-white/10'
                                            }`}>
                                                <span className="text-[11px] text-purple-400/80 font-black font-mono tracking-tight">{l.email}</span>
                                            </td>
                                            <td className={`p-4 bg-white/[0.03] border-t border-b border-white/5 transition-all duration-500 text-center ${
                                                i === 0 ? 'group-hover/row:bg-purple-500/15 group-hover/row:border-purple-500/30' : 
                                                i === 1 ? 'group-hover/row:bg-blue-500/15 group-hover/row:border-blue-500/30' :
                                                'group-hover/row:bg-white/10'
                                            }`}>
                                                <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border shadow-lg ${
                                                    l.status?.toLowerCase() === 'active' ? 'bg-green-500/20 text-green-400 border-green-500/30 shadow-green-500/10' : 'bg-red-500/20 text-red-400 border-red-500/30 shadow-red-500/10'
                                                }`}>
                                                    {l.status}
                                                </span>
                                            </td>
                                            <td className={`p-4 bg-white/[0.03] rounded-r-3xl border-r border-t border-b border-white/5 transition-all duration-500 text-right pr-6 ${
                                                i === 0 ? 'group-hover/row:bg-purple-500/15 group-hover/row:border-purple-500/30' : 
                                                i === 1 ? 'group-hover/row:bg-blue-500/15 group-hover/row:border-blue-500/30' :
                                                'group-hover/row:bg-white/10'
                                            }`}>
                                                <span className="text-[11px] text-gray-500 font-bold font-mono tracking-widest">{l.joinedDate || "18 SEP 2023"}</span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
