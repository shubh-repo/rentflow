"use client";
import { FileText, Upload, FolderOpen, Shield } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function LeaseDocumentsPage() {
    return (
        <div className="relative z-10 animate-in">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blob blob-purple opacity-20 pointer-events-none" />

            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Lease Documents</h1>
                    <p className="text-sm text-gray-400 mt-1">Store, manage, and share lease agreements and property documents.</p>
                </div>
                <Button className="gap-2 bg-gradient-to-r from-purple-600 to-fuchsia-600 border-0">
                    <Upload className="w-4 h-4" /> Upload Document
                </Button>
            </div>

            <div className="glass-card rounded-2xl p-16 text-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-teal-500/5 pointer-events-none" />
                <div className="relative z-10">
                    <div className="w-20 h-20 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-6">
                        <FileText className="w-10 h-10 text-emerald-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-3">Document Vault</h2>
                    <p className="text-gray-400 max-w-md mx-auto mb-8">
                        Upload lease agreements, NOC documents, and property papers. 
                        Share securely with tenants and track expiration dates.
                    </p>
                    <div className="grid sm:grid-cols-3 gap-4 max-w-lg mx-auto">
                        <div className="glass-card rounded-xl p-4">
                            <div className="flex items-center justify-center gap-1.5 text-emerald-400 mb-1">
                                <FolderOpen className="w-4 h-4" />
                                <span className="text-2xl font-bold">0</span>
                            </div>
                            <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">Documents</div>
                        </div>
                        <div className="glass-card rounded-xl p-4">
                            <div className="flex items-center justify-center gap-1.5 text-amber-400 mb-1">
                                <FileText className="w-4 h-4" />
                                <span className="text-2xl font-bold">0</span>
                            </div>
                            <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">Expiring Soon</div>
                        </div>
                        <div className="glass-card rounded-xl p-4">
                            <div className="flex items-center justify-center gap-1.5 text-blue-400 mb-1">
                                <Shield className="w-4 h-4" />
                                <span className="text-2xl font-bold">0</span>
                            </div>
                            <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">Shared</div>
                        </div>
                    </div>
                    <p className="text-xs text-purple-400/60 mt-8 font-bold uppercase tracking-widest">Full module coming soon</p>
                </div>
            </div>
        </div>
    );
}
