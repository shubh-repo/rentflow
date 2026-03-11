"use client";
import { Bell, CheckCircle2, AlertCircle, CreditCard, Clock } from 'lucide-react';

const notifications = [
    { id: 1, type: "payment", title: "Payment Received", desc: "John Doe paid ₹15,000 for Skyline Apt #12", time: "2 hours ago", read: false },
    { id: 2, type: "warning", title: "Payment Overdue", desc: "Robert King's rent for Oak Tower 136 is 10 days overdue", time: "5 hours ago", read: false },
    { id: 3, type: "payment", title: "Payment Received", desc: "Priya Sharma paid ₹22,000 for Sunrise Flats A2", time: "1 day ago", read: true },
    { id: 4, type: "reminder", title: "Reminder Sent", desc: "Auto-reminder sent to Sarah Miller for Green Valley Villa", time: "1 day ago", read: true },
    { id: 5, type: "payment", title: "Payment Received", desc: "Amit Patel paid ₹15,000 for Skyline Apt #8", time: "3 days ago", read: true },
    { id: 6, type: "info", title: "New Tenant Added", desc: "Neha Gupta was added to Oak Tower 201", time: "5 days ago", read: true },
];

const iconMap: Record<string, React.ReactNode> = {
    payment: <CreditCard className="w-4 h-4 text-green-400" />,
    warning: <AlertCircle className="w-4 h-4 text-red-400" />,
    reminder: <Clock className="w-4 h-4 text-yellow-400" />,
    info: <CheckCircle2 className="w-4 h-4 text-purple-400" />,
};

const bgMap: Record<string, string> = {
    payment: "bg-green-500/10 border-green-500/20",
    warning: "bg-red-500/10 border-red-500/20",
    reminder: "bg-yellow-500/10 border-yellow-500/20",
    info: "bg-purple-500/10 border-purple-500/20",
};

export default function NotificationsPage() {
    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <div><h1 className="text-2xl font-bold text-white">Notifications</h1><p className="text-sm text-gray-500 mt-1">Stay updated on your portfolio</p></div>
                <button className="text-xs text-purple-400 hover:text-purple-300">Mark all as read</button>
            </div>

            <div className="space-y-3">
                {notifications.map(n => (
                    <div key={n.id} className={`bg-[#111118] border rounded-xl p-4 flex items-start gap-4 transition-all duration-200 hover:border-[#3E3E58] ${n.read ? 'border-white/5' : 'border-purple-500/20 bg-purple-500/[0.02]'}`}>
                        <div className={`p-2.5 rounded-lg border ${bgMap[n.type]}`}>{iconMap[n.type]}</div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                                <p className="text-sm font-medium text-white">{n.title}</p>
                                {!n.read && <span className="w-2 h-2 bg-purple-500 rounded-full shrink-0 mt-1.5" />}
                            </div>
                            <p className="text-sm text-gray-400 mt-0.5">{n.desc}</p>
                            <p className="text-xs text-gray-600 mt-2">{n.time}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
