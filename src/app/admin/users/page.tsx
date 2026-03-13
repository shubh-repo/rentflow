"use client";
import { User, Shield, Search, Mail, Calendar } from 'lucide-react';

const users = [
    { id: "USR-001", name: "Amit Patel", email: "amit@example.com", role: "Landlord", joined: "2023-10-12", status: "Active" },
    { id: "USR-002", name: "Suresh Gupta", email: "suresh@example.com", role: "Landlord", joined: "2023-11-05", status: "Active" },
    { id: "USR-003", name: "Vikram Singh", email: "vikram@example.com", role: "Super Admin", joined: "2023-01-20", status: "Active" },
    { id: "USR-004", name: "Neha Sharma", email: "neha@example.com", role: "Support", joined: "2024-02-14", status: "Active" },
];

export default function UsersPage() {
    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-2xl font-bold text-white tracking-tight">Identity & Access</h1>
                    <p className="text-sm text-gray-500 mt-1 uppercase tracking-widest text-[10px] font-bold">Platform Personnel Management</p>
                </div>
                
                <div className="relative group max-w-sm w-full">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Search className="h-4 w-4 text-gray-500 group-focus-within:text-purple-400 transition-colors" />
                    </div>
                    <input 
                        type="text" 
                        placeholder="Search by name or email..." 
                        className="block w-full pl-11 pr-4 py-3 bg-white/[0.03] border border-white/5 rounded-[20px] text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500/40 backdrop-blur-xl transition-all shadow-lg" 
                    />
                </div>
            </div>

            <div className="glass-card border-white/5 rounded-[24px] bg-white/[0.02] backdrop-blur-3xl overflow-hidden group shadow-2xl">
                <div className="responsive-table p-4">
                    <table className="w-full border-separate border-spacing-y-3">
                        <thead>
                            <tr className="text-left text-[11px] font-bold text-gray-500 uppercase tracking-widest px-4">
                                <th className="pb-2 pl-4">Member</th>
                                <th className="pb-2">Authorization</th>
                                <th className="pb-2">Enrolled On</th>
                                <th className="pb-2">Status</th>
                                <th className="pb-2 pr-4 text-right">Settings</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((u) => (
                                <tr key={u.id} className="group/row transition-all duration-300">
                                    <td className="p-4 bg-white/[0.03] rounded-l-3xl border-l border-t border-b border-white/5 group-hover/row:bg-purple-500/15 transition-all duration-500">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#10B981] to-[#06B6D4] flex items-center justify-center p-[1px] shadow-lg">
                                                <div className="w-full h-full rounded-full bg-[#0A0A0F] flex items-center justify-center text-[11px] font-black text-white/90 ring-1 ring-white/10 uppercase italic">
                                                    {u.name.charAt(0)}
                                                </div>
                                            </div>
                                            <div>
                                                <p className="text-[13px] font-bold text-white tracking-tight">{u.name}</p>
                                                <p className="text-[9px] font-bold text-gray-500 flex items-center gap-1.5 tracking-widest uppercase">
                                                    <Mail className="w-2.5 h-2.5 text-purple-400/50" /> {u.email}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4 bg-white/[0.03] border-t border-b border-white/5 group-hover/row:bg-purple-500/15 transition-all duration-500">
                                        <span className={`text-[9px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest border shadow-xl ${
                                            u.role === 'Super Admin' ? 'text-purple-400 border-purple-500/30 bg-purple-500/10 shadow-purple-500/10' : 
                                            u.role === 'Support' ? 'text-blue-400 border-blue-500/30 bg-blue-500/10 shadow-blue-500/10' : 
                                            'text-gray-400 border-white/10 bg-white/5'
                                        }`}>
                                            {u.role}
                                        </span>
                                    </td>
                                    <td className="p-4 bg-white/[0.03] border-t border-b border-white/5 group-hover/row:bg-purple-500/15 transition-all duration-500">
                                        <div className="flex items-center gap-3">
                                            <Calendar className="w-3.5 h-3.5 text-gray-600" />
                                            <span className="text-[11px] text-gray-400 font-black font-mono tracking-widest uppercase">{u.joined}</span>
                                        </div>
                                    </td>
                                    <td className="p-4 bg-white/[0.03] border-t border-b border-white/5 group-hover/row:bg-purple-500/15 transition-all duration-500">
                                        <span className="inline-flex items-center gap-2 text-[9px] font-black text-green-400 uppercase tracking-widest">
                                            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse shadow-[0_0_8px_rgba(74,222,128,0.5)]" />
                                            {u.status}
                                        </span>
                                    </td>
                                    <td className="p-4 bg-white/[0.03] rounded-r-3xl border-r border-t border-b border-white/5 group-hover/row:bg-purple-500/15 transition-all duration-500 text-right pr-6">
                                        <button className="px-5 py-2 rounded-xl bg-white/[0.03] hover:bg-white/10 text-[9px] font-black uppercase tracking-widest text-gray-500 hover:text-white transition-all border border-white/10 shadow-lg">
                                            Edit Policy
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
