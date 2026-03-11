"use client";
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';

export function Navbar() {
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-[#05050B]/60 backdrop-blur-2xl border-b border-white/5 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-20">
                    <div className="flex items-center gap-3">
                        <Link href="/" className="flex items-center gap-3">
                            <div className="w-10 h-10 flex flex-shrink-0 items-center justify-center">
                                <img src="/logo.png" alt="RentFlow Logo" className="w-full h-full object-contain drop-shadow-[0_0_12px_rgba(217,70,239,0.5)]" />
                            </div>
                            <span className="font-bold text-xl tracking-tight text-white hover:text-purple-300 transition-colors">RentFlow</span>
                        </Link>
                    </div>

                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center space-x-10">
                        <Link href="/#features" className="text-gray-400 hover:text-fuchsia-400 text-sm font-semibold transition-colors">Features</Link>
                        <Link href="/#pricing" className="text-gray-400 hover:text-fuchsia-400 text-sm font-semibold transition-colors">Pricing</Link>
                        <Link href="/#how-it-works" className="text-gray-400 hover:text-fuchsia-400 text-sm font-semibold transition-colors">How it works</Link>
                    </div>

                    <div className="hidden md:flex items-center gap-4">
                        <Link href="/auth/login">
                            <Button variant="ghost" size="sm" className="font-semibold text-gray-300 hover:text-white">Log in</Button>
                        </Link>
                        <Link href="/auth/signup">
                            <Button variant="primary" size="sm" className="px-6 font-semibold">Create Account</Button>
                        </Link>
                    </div>

                    {/* Mobile Hamburger */}
                    <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden text-gray-300 p-2 hover:bg-white/5 rounded-lg transition-colors">
                        {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {mobileOpen && (
                <div className="md:hidden bg-[#0A0A16]/95 backdrop-blur-2xl border-t border-white/5 px-6 py-6 space-y-4 absolute top-20 left-0 right-0 shadow-2xl">
                    <Link href="/#features" className="block text-gray-400 hover:text-fuchsia-400 text-base font-semibold py-2" onClick={() => setMobileOpen(false)}>Features</Link>
                    <Link href="/#pricing" className="block text-gray-400 hover:text-fuchsia-400 text-base font-semibold py-2" onClick={() => setMobileOpen(false)}>Pricing</Link>
                    <Link href="/#how-it-works" className="block text-gray-400 hover:text-fuchsia-400 text-base font-semibold py-2" onClick={() => setMobileOpen(false)}>How it works</Link>
                    <hr className="border-white/5 my-4" />
                    <div className="flex flex-col gap-3">
                        <Link href="/auth/login" onClick={() => setMobileOpen(false)}>
                            <Button variant="secondary" fullWidth size="lg">Log in</Button>
                        </Link>
                        <Link href="/auth/signup" onClick={() => setMobileOpen(false)}>
                            <Button variant="primary" fullWidth size="lg">Create Account</Button>
                        </Link>
                    </div>
                </div>
            )}
        </nav>
    );
}
