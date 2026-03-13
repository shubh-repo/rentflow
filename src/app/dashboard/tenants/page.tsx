"use client";
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { UserPlus, Search, Phone, Mail, Building2, Zap, Check, X, Copy, CheckCircle2, QrCode, Link as LinkIcon, IndianRupee, Bell } from 'lucide-react';
import { useMock } from '@/lib/MockContext';

export default function TenantsPage() {
    const { tenants, openRazorpay, payRent, enableAutoPay, cancelAutoPay, deleteTenant, isOnlinePaymentsEnabled, updateTenantRentStatus } = useMock();
    const [search, setSearch] = useState('');
    const filtered = tenants.filter(t => t.name.toLowerCase().includes(search.toLowerCase()));

    // Payment Link Modal State
    const [paymentLinkModal, setPaymentLinkModal] = useState<{ isOpen: boolean; tenant: any | null }>({ isOpen: false, tenant: null });
    const [generatedLink, setGeneratedLink] = useState('');
    const [copied, setCopied] = useState(false);
    const [toastMessage, setToastMessage] = useState('');

    const showToast = (msg: string) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(''), 3000);
    };

    const openPaymentLinkModal = (t: any) => {
        const base = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
        setGeneratedLink(`${base}/pay/${t.id}`);
        setPaymentLinkModal({ isOpen: true, tenant: t });
        setCopied(false);
    };

    const closePaymentLinkModal = () => {
        setPaymentLinkModal({ isOpen: false, tenant: null });
        setGeneratedLink('');
        setCopied(false);
    };

    const handleCopyLink = () => {
        navigator.clipboard.writeText(generatedLink);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handlePayRent = (t: any) => {
        openRazorpay({
            amount: parseInt((t.rent || '1000').replace(/[^0-9]/g, '')),
            title: "Pay Rent - " + t.name,
            description: `Paying Monthly Rent for ${t.property || 'Property'}`,
            onSuccess: () => {
                payRent({
                    tenant: t.name,
                    property: t.property || 'Assigned Property',
                    amount: t.rent || '₹1000',
                    status: 'Paid',
                    method: 'UPI Modal'
                });
            }
        });
    };

    const qrUrl = generatedLink
        ? `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(generatedLink)}&bgcolor=0a0a10&color=ffffff`
        : '';

    return (
        <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                <div><h1 className="text-2xl font-bold text-white">Tenants</h1><p className="text-sm text-gray-500 mt-1">Manage your tenants & set up AutoPay</p></div>
                <Link href="/dashboard/tenants/add"><Button className="gap-2"><UserPlus className="w-4 h-4" /> Add Tenant</Button></Link>
            </div>

            <div className="relative mb-6 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tenants..." className="w-full pl-10 pr-4 py-2.5 glass-panel border-white/5 rounded-lg text-sm text-gray-300 placeholder-gray-500 focus:outline-none focus:border-purple-500/50 transition-colors" />
            </div>

            <div className="glass-card border-white/5 rounded-xl overflow-hidden responsive-table">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-white/5">
                            <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Tenant</th>
                            <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Contact</th>
                            <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Property</th>
                            <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Rent & Due</th>
                            <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="text-left p-4 text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map(t => (
                            <tr key={t.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors">
                                <td className="p-4 flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold">{t.name.charAt(0)}</div>
                                    <div><p className="text-sm font-medium text-gray-200">{t.name}</p><p className="text-xs text-gray-500">Joined {t.joined}</p></div>
                                </td>
                                <td className="p-4"><p className="text-xs text-gray-400 flex items-center gap-1"><Mail className="w-3 h-3" />{t.email}</p><p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5"><Phone className="w-3 h-3" />{t.phone}</p></td>
                                <td className="p-4 text-sm text-gray-300 flex items-center gap-1"><Building2 className="w-3.5 h-3.5 text-gray-500" />{t.property}</td>
                                <td className="p-4">
                                    <p className="text-sm font-medium text-white">{t.rentAmount ? `₹${t.rentAmount.toLocaleString()}` : t.rent || '₹---'}</p>
                                    <p className="text-xs text-gray-500">Due on {t.dueDate || '1st'} of mo.</p>
                                </td>
                                <td className="p-4 whitespace-nowrap"><span className={`text-xs font-medium px-2.5 py-1 rounded-full ${t.rentStatus === 'Paid' ? 'status-paid' : t.rentStatus === 'Late' ? 'status-late' : 'status-pending'}`}>• {t.rentStatus || 'Pending'}</span></td>
                                <td className="p-4 whitespace-nowrap">
                                    <div className="flex items-center gap-3">
                                        <div className="flex bg-[#0A0A10] p-1 rounded-lg border border-white/5 shrink-0">
                                            <button onClick={() => updateTenantRentStatus(t.id, 'Paid')} className={`px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded transition-colors ${t.rentStatus === 'Paid' ? 'bg-green-500/20 text-green-400' : 'text-gray-500 hover:text-white'}`}>Paid</button>
                                            <button onClick={() => updateTenantRentStatus(t.id, 'Pending')} className={`px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded transition-colors ${t.rentStatus === 'Pending' || !t.rentStatus ? 'bg-yellow-500/20 text-yellow-500' : 'text-gray-500 hover:text-white'}`}>Sent</button>
                                            <button onClick={() => updateTenantRentStatus(t.id, 'Late')} className={`px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded transition-colors ${t.rentStatus === 'Late' ? 'bg-red-500/20 text-red-400' : 'text-gray-500 hover:text-white'}`}>Late</button>
                                        </div>

                                        {isOnlinePaymentsEnabled && (
                                            <div className="flex items-center gap-2 border-l border-white/10 pl-3">
                                                <button onClick={() => handlePayRent(t)} className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-xs text-white hover:bg-white/10 transition-colors">Pay Online</button>

                                                {t.autoPay && (
                                                    <button
                                                        onClick={() => cancelAutoPay(t.id)}
                                                        className="group flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-medium transition-colors bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20"
                                                    >
                                                        <Check className="w-3 h-3 group-hover:hidden" />
                                                        <X className="w-3 h-3 hidden group-hover:block" />
                                                        <span className="group-hover:hidden">AutoPay ON</span>
                                                        <span className="hidden group-hover:block">Cancel AutoPay</span>
                                                    </button>
                                                )}
                                            </div>
                                        )}

                                        <div className={`flex items-center gap-2 border-l border-white/10 pl-3 ${!isOnlinePaymentsEnabled ? 'ml-3' : ''}`}>
                                            <button
                                                onClick={() => openPaymentLinkModal(t)}
                                                className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-colors border border-blue-500/20"
                                            >
                                                <LinkIcon className="w-3 h-3" /> Get Payment Link
                                            </button>
                                        </div>

                                        <button onClick={() => showToast(`Reminder sent to ${t.name}: "Your rent of ₹${t.rentAmount || 1800} is due."`)} className="px-2 py-1 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-purple-500/20 transition-colors ml-2 shrink-0">
                                            <Bell className="w-3 h-3 inline-block mr-1" />
                                            Remind
                                        </button>

                                        <button onClick={() => { if (confirm('Are you sure you want to delete this tenant?')) deleteTenant(t.id) }} className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-white/5 rounded-lg transition-colors ml-auto flex-shrink-0" title="Delete Tenant">
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* ============ PAYMENT LINK MODAL ============ */}
            {paymentLinkModal.isOpen && paymentLinkModal.tenant && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-300">
                    <div className="glass-card bg-[#0a0a14]/90 border border-white/10 rounded-[2.5rem] w-full max-w-lg overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-300">
                        {/* Interactive BG Glow */}
                        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[80px] pointer-events-none" />
                        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 rounded-full blur-[80px] pointer-events-none" />

                        {/* Top Gradient Bar */}
                        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" />

                        {/* Header */}
                        <div className="flex items-center justify-between p-8 border-b border-white/5 relative z-10">
                            <div>
                                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                    <LinkIcon className="w-5 h-5 text-blue-400" />
                                    Share Payment Link
                                </h2>
                                <p className="text-sm text-gray-500 mt-1">Tenant: <span className="text-gray-300 font-medium">{paymentLinkModal.tenant.name}</span></p>
                            </div>
                            <button onClick={closePaymentLinkModal} className="p-2 hover:bg-white/5 rounded-full text-gray-400 hover:text-white transition-all"><X className="w-6 h-6" /></button>
                        </div>

                        {/* QR + Link Content */}
                        <div className="p-8 space-y-8 relative z-10">
                            {/* Premium QR Presentation */}
                            <div className="flex flex-col items-center justify-center py-4">
                                <div className="relative group">
                                    {/* Rotating border effect */}
                                    <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-purple-600 rounded-[2rem] blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
                                    
                                    <div className="relative p-6 bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-[2rem] shadow-2xl flex items-center justify-center">
                                        <div className="p-4 bg-white rounded-2xl">
                                            <img src={qrUrl} alt="Payment QR Code" className="w-44 h-44" />
                                        </div>
                                        {/* Optional Logo Overlay Simulation */}
                                        <div className="absolute w-10 h-10 bg-[#0a0a14] rounded-xl border border-white/10 flex items-center justify-center shadow-xl">
                                            <img src="/logo.png" alt="RF" className="w-6 h-6" />
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-6 text-center">
                                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-[0.2em]">Scan to Pay Rent</p>
                                    <p className="text-[10px] text-gray-600 mt-2 italic px-8">Tenant can scan via PhonePe, Google Pay, or any browser</p>
                                </div>
                            </div>

                            {/* Divider with Text */}
                            <div className="relative">
                                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/5"></div></div>
                                <div className="relative flex justify-center text-xs uppercase"><span className="bg-[#0c0c16] px-4 text-gray-500 font-bold tracking-widest">or link</span></div>
                            </div>

                            {/* Copy Link Field */}
                            <div className="space-y-3">
                                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Payment URL</label>
                                <div className="flex items-center gap-2 p-1 bg-[#050508] border border-white/5 rounded-2xl">
                                    <div className="flex-1 px-4 py-3 text-xs text-gray-400 font-mono truncate">
                                        {generatedLink}
                                    </div>
                                    <button
                                        onClick={handleCopyLink}
                                        className={`px-6 py-3 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${copied ? 'bg-green-500/20 text-green-400' : 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-500/20'}`}
                                    >
                                        {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                        {copied ? 'Copied' : 'Copy'}
                                    </button>
                                </div>
                            </div>

                            {/* Share Actions Simulation */}
                            <div className="grid grid-cols-2 gap-3 pt-2">
                                <button onClick={handleCopyLink} className="flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 text-sm font-medium text-gray-300 transition-all">
                                    <Copy className="w-4 h-4" /> Copy Link
                                </button>
                                <button onClick={() => window.open(`https://wa.me/?text=Hi, your rent of ₹${paymentLinkModal.tenant.rentAmount || '---'} is due. Pay here: ${generatedLink}`, '_blank')} className="flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-green-500/10 hover:bg-green-500/20 border border-green-500/20 text-sm font-medium text-green-400 transition-all">
                                    Share on WhatsApp
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Toast Notification */}
            {toastMessage && (
                <div className="fixed bottom-4 right-4 z-[200] bg-purple-600 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4 slide-in-from-right-4 duration-300">
                    <CheckCircle2 className="w-5 h-5 text-purple-200" />
                    <p className="text-sm font-medium">{toastMessage}</p>
                </div>
            )}
        </div>
    );
}
