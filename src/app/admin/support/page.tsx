"use client";
import { Button } from '@/components/ui/Button';
import { HelpCircle, MessageSquare, Clock, CheckCircle2 } from 'lucide-react';

const tickets = [
    { id: "SUP-001", user: "Ananya Sharma", subject: "AutoPay not working", status: "Open", priority: "High", time: "2 hours ago" },
    { id: "SUP-002", user: "Rajesh Kumar", subject: "Unable to add property", status: "In Progress", priority: "Medium", time: "5 hours ago" },
    { id: "SUP-003", user: "John Doe (Tenant)", subject: "Payment receipt not received", status: "Open", priority: "Low", time: "1 day ago" },
    { id: "SUP-004", user: "Meera Patel", subject: "Account upgrade issue", status: "Resolved", priority: "Medium", time: "2 days ago" },
];

const priorityMap: Record<string, string> = { High: "text-red-400 bg-red-500/10", Medium: "text-yellow-400 bg-yellow-500/10", Low: "text-blue-400 bg-blue-500/10" };
const statusMap: Record<string, string> = { Open: "text-red-400 bg-red-500/10", "In Progress": "text-yellow-400 bg-yellow-500/10", Resolved: "text-green-400 bg-green-500/10" };

export default function SupportPage() {
    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <div className="max-w-5xl mx-auto">
                <h1 className="text-2xl font-bold text-white mb-2">Support Requests</h1>
                <p className="text-sm text-gray-500 mb-6">Manage platform support tickets</p>

                <div className="space-y-3">
                    {tickets.map(t => (
                        <div key={t.id} className="glass-card border-white/5 rounded-xl p-5 hover:border-[#3E3E58] transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div className="flex items-start gap-4">
                                <div className="p-2.5 rounded-lg bg-purple-500/10 border border-purple-500/20"><MessageSquare className="w-4 h-4 text-purple-400" /></div>
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-xs text-gray-500 font-mono">{t.id}</span>
                                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${priorityMap[t.priority]}`}>{t.priority}</span>
                                    </div>
                                    <p className="text-sm font-medium text-white">{t.subject}</p>
                                    <p className="text-xs text-gray-500 mt-0.5">{t.user} • {t.time}</p>
                                </div>
                            </div>
                            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusMap[t.status]}`}>{t.status}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
