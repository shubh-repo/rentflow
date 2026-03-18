"use client";
import { ReactNode } from "react";

interface StatsCardProps {
    title: string;
    value: string | number;
    icon: ReactNode;
    trend?: { value: string; isPositive: boolean; };
    description?: string;
    color?: string;
}

export function StatsCard({ title, value, icon, trend, description, color = "purple" }: StatsCardProps) {
    const colorMap: Record<string, string> = {
        purple: "from-[#A855F7] via-[#8B5CF6] to-[#6366F1] text-white border-white/10 shadow-purple-500/20",
        blue: "from-[#3B82F6] via-[#2DD4BF] to-[#22D3EE] text-white border-white/10 shadow-blue-500/20",
        green: "from-[#10B981] via-[#059669] to-[#047857] text-white border-white/10 shadow-green-500/20",
        orange: "from-[#F59E0B] via-[#D97706] to-[#B45309] text-white border-white/10 shadow-orange-500/20",
        red: "from-[#EF4444] via-[#F87171] to-[#FEF2F2] text-white border-white/10 shadow-red-500/20",
    };

    const colorClasses = colorMap[color] || colorMap.purple;

    return (
        <div className="relative group overflow-hidden rounded-[24px] p-6 bg-white/[0.03] border border-white/5 backdrop-blur-2xl transition-all duration-500 hover:bg-white/[0.05] hover:border-white/10 hover:-translate-y-1">
            {/* Background Glow */}
            <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${colorClasses.split(' ').slice(0, 2).join(' ')} blur-[40px] opacity-20 group-hover:opacity-40 transition-opacity`} />
            
            <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                    <div className={`p-2.5 rounded-xl border backdrop-blur-md bg-gradient-to-br transition-all duration-300 ${colorClasses}`}>
                        {icon}
                    </div>
                    <span className="text-[11px] font-bold text-gray-500 uppercase tracking-[0.1em]">{title}</span>
                </div>

                <div className="flex items-end justify-between">
                    <div>
                        <h3 className="text-2xl font-bold text-white tracking-tight">{value}</h3>
                        {trend ? (
                            <div className="flex items-center gap-1.5 mt-2">
                                <span className={`text-[10px] font-bold ${trend.isPositive ? 'text-green-400' : 'text-red-400'}`}>
                                    {trend.isPositive ? '+' : '-'}{trend.value}
                                </span>
                                <span className="text-[9px] text-gray-600 font-medium">this month</span>
                            </div>
                        ) : null}
                    </div>
                </div>
            </div>
        </div>
    );
}
