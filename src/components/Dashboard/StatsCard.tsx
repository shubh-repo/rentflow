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
        purple: "bg-purple-500/10 border-purple-500/20 text-purple-400 group-hover:glow-icon group-hover:border-purple-500/40",
        blue: "bg-blue-500/10 border-blue-500/20 text-blue-400 group-hover:glow-icon group-hover:border-blue-500/40",
        green: "bg-green-500/10 border-green-500/20 text-green-400 group-hover:glow-icon group-hover:border-green-500/40",
        orange: "bg-orange-500/10 border-orange-500/20 text-orange-400 group-hover:glow-icon group-hover:border-orange-500/40",
    };

    return (
        <div className="glass-card rounded-2xl p-6 group transition-all duration-300">
            <div className="flex items-start justify-between relative z-10">
                <div className="flex-1">
                    <p className="text-sm font-medium text-gray-400 mb-2 uppercase tracking-wide">{title}</p>
                    <h3 className="text-3xl font-bold text-white tracking-tight">{value}</h3>
                    {trend ? (
                        <div className="flex items-center gap-2 mt-3">
                            <span className={`text-xs font-bold px-2 py-1 rounded-md ${trend.isPositive ? 'bg-green-500/20 text-green-400 border border-green-500/30 shadow-[0_0_10px_rgba(34,197,94,0.1)]' : 'bg-red-500/20 text-red-400 border border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.1)]'}`}>
                                {trend.isPositive ? '↑' : '↓'} {trend.value}
                            </span>
                            <span className="text-xs text-gray-500 font-medium">this month</span>
                        </div>
                    ) : null}
                    {description && <p className="text-sm text-gray-500 mt-2">{description}</p>}
                </div>
                <div className={`p-4 rounded-xl transition-all duration-300 border backdrop-blur-sm ${colorMap[color]}`}>
                    {icon}
                </div>
            </div>
        </div>
    );
}
