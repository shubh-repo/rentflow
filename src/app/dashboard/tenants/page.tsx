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
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <div className="glass-card bg-[#0a0a12]/95 border border-white/10 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl relative">
                        {/* Top Gradient Bar */}
                        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-t-2xl" />

                        {/* Header */}
                        <div className="flex items-center justify-between p-6 border-b border-white/5">
                            <div>
                                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                                    <LinkIcon className="w-5 h-5 text-blue-400" />
                                    Tenant Payment Link
                                </h2>
                                <p className="text-xs text-gray-500 mt-0.5">For: <span className="text-gray-300">{paymentLinkModal.tenant.name}</span> • {paymentLinkModal.tenant.property}</p>
                            </div>
                            <button onClick={closePaymentLinkModal} className="text-gray-500 hover:text-white transition-colors"><X className="w-5 h-5" /></button>
                        </div>

                        {/* QR + Link Content */}
                        <div className="p-6 space-y-6">
                            {/* QR Code */}
                            <div className="flex flex-col items-center justify-center">
                                <div className="p-4 bg-white rounded-2xl shadow-lg shadow-blue-500/10 mb-4 inline-block">
                                    <img src={qrUrl} alt="Payment QR Code" className="w-48 h-48" />
                                </div>
                                <p className="text-xs text-gray-500 text-center">Tenant can scan this QR to pay rent directly or via Razorpay</p>
                            </div>

                            {/* Divider */}
                            <div className="flex items-center gap-3">
                                <div className="flex-1 h-px bg-white/5" />
                                <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider">or share link</span>
                                <div className="flex-1 h-px bg-white/5" />
                            </div>

                            {/* Copy Link */}
                            <div className="flex items-center gap-2">
                                <div className="flex-1 px-4 py-3 bg-[#0A0A10] border border-white/10 rounded-xl text-xs text-gray-400 font-mono truncate">
                                    {generatedLink}
                                </div>
                                <button
                                    onClick={handleCopyLink}
                                    className={`flex-shrink-0 px-4 py-3 rounded-xl font-semibold text-sm flex items-center gap-2 transition-all ${copied ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-white/10 text-white border border-white/10 hover:bg-white/20'}`}
                                >
                                    {copied ? <><CheckCircle2 className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy</>}
                                </button>
                            </div>

                            {/* Info */}
                            <div className="bg-blue-500/5 p-4 rounded-xl border border-blue-500/10 text-xs text-gray-400 space-y-1.5">
                                <p><strong className="text-blue-400">How it works:</strong></p>
                                <p>1. Share the link or QR with your tenant.</p>
                                <p>2. Tenant opens the link to see amount due and your payout details.</p>
                                <p>3. Tenant pays via preferred method and uploads reference/screenshot.</p>
                                <p>4. Status automatically updates to Paid.</p>
                            </div>

                            <button onClick={closePaymentLinkModal} className="w-full py-3 rounded-xl text-sm font-semibold text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5 transition-all">
                                Done
                            </button>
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
