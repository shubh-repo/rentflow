"use client";
import { useState } from 'react';
import { useMock } from '@/lib/MockContext';
import { Button } from '@/components/ui/Button';
import { HelpCircle, Send, CheckCircle2 } from 'lucide-react';

export default function SupportPage() {
    const { userPlan } = useMock();
    const [message, setMessage] = useState('');
    const [subject, setSubject] = useState('');
    const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');

    if (userPlan !== 'Pro' && userPlan !== 'Premium') {
        return (
            <div className="flex flex-col items-center justify-center p-8 mt-20 text-center animate-in fade-in zoom-in duration-500">
                <div className="w-20 h-20 mb-6 rounded-full bg-fuchsia-500/10 flex items-center justify-center border border-fuchsia-500/20">
                    <HelpCircle className="w-10 h-10 text-fuchsia-400" />
                </div>
                <h1 className="text-2xl font-bold text-white mb-2">Premium Support Area</h1>
                <p className="text-gray-400 max-w-md">You need a Pro or Premium plan to access the priority support messaging system.</p>
            </div>
        );
    }

    const handleSend = () => {
        if (!subject || !message) return;
        setStatus('sending');
        // Simulated send wrapper
        setTimeout(() => {
            setStatus('sent');
            setSubject('');
            setMessage('');
            setTimeout(() => setStatus('idle'), 3000);
        }, 1200);
    };

    return (
        <div className="max-w-3xl mx-auto py-8">
            <h1 className="text-2xl font-bold text-white tracking-tight mb-2">Priority Support</h1>
            <p className="text-sm text-gray-400 mb-8">Send a direct message to your dedicated RentFlow admin account manager.</p>

            <div className="glass-card bg-white/[0.02] border border-white/5 rounded-2xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-fuchsia-600/10 rounded-full blur-[80px] pointer-events-none" />

                <div className="space-y-6 relative z-10">
                    <div>
                        <label className="text-xs uppercase tracking-widest text-gray-500 font-bold mb-2 block">Subject</label>
                        <input
                            type="text"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            placeholder="Briefly describe your issue..."
                            className="w-full bg-[#05050B]/60 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-fuchsia-500/50 transition-colors"
                        />
                    </div>
                    <div>
                        <label className="text-xs uppercase tracking-widest text-gray-500 font-bold mb-2 block">Message Details</label>
                        <textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            rows={6}
                            placeholder="Provide as much context as possible so we can help you right away."
                            className="w-full bg-[#05050B]/60 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-fuchsia-500/50 transition-colors resize-none"
                        />
                    </div>
                    
                    <div className="pt-4 flex items-center justify-between border-t border-white/5">
                        <span className="text-xs font-mono text-gray-500 bg-white/5 px-3 py-1 rounded-md">Expected response: &lt; 2 Hrs</span>
                        <Button 
                            onClick={handleSend} 
                            disabled={!subject || !message || status === 'sending'}
                            className="bg-fuchsia-600 hover:bg-fuchsia-500 text-white rounded-xl py-3 px-6 shadow-[0_0_15px_rgba(217,70,239,0.3)] transition-all font-bold tracking-wide"
                        >
                            {status === 'sending' ? 'Sending...' : status === 'sent' ? <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4"/> Sent</span> : <span className="flex items-center gap-2">Send Message <Send className="w-4 h-4"/></span>}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
