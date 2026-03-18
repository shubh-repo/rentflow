"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthContext";
import { useMock } from "@/lib/MockContext";
import { Building2, Home, Hotel, Store, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { toast } from "sonner";

const propertyTypes = [
    {
        id: "home" as const,
        label: "Home / Apartment",
        desc: "Manage residential flats, independent houses or apartments.",
        icon: Home,
        gradient: "from-blue-500 to-cyan-500",
        glowColor: "rgba(59,130,246,0.5)",
        borderColor: "border-blue-500/40",
        bgColor: "bg-blue-500/10",
    },
    {
        id: "hostel_pg" as const,
        label: "Hostel / PG",
        desc: "Shared rooms, bed-based billing, mess fees, and occupancy tracking.",
        icon: Hotel,
        gradient: "from-purple-500 to-fuchsia-500",
        glowColor: "rgba(168,85,247,0.5)",
        borderColor: "border-purple-500/40",
        bgColor: "bg-purple-500/10",
    },
    {
        id: "commercial" as const,
        label: "Commercial / Shop",
        desc: "Office spaces, retail shops, lease agreements and CAM charges.",
        icon: Store,
        gradient: "from-amber-500 to-orange-500",
        glowColor: "rgba(245,158,11,0.5)",
        borderColor: "border-amber-500/40",
        bgColor: "bg-amber-500/10",
    },
];

export default function PropertyTypeOnboarding() {
    const router = useRouter();
    const { user, loading: authLoading } = useAuth();
    const { updateProfileSetting } = useMock();
    const [selected, setSelected] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    if (authLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
            </div>
        );
    }

    const handleContinue = async () => {
        if (!selected) {
            toast.error("Please select a property type");
            return;
        }
        setSaving(true);
        try {
            await updateProfileSetting({ property_type: selected });
            toast.success("Property type saved!");
            router.push("/onboarding/plans");
        } catch (err: any) {
            toast.error(err.message || "Failed to save. Try again.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0a0a10] text-gray-200 overflow-hidden relative flex items-center justify-center p-4">
            {/* BG Effects */}
            <div className="bg-blob blob-purple w-[600px] h-[600px] absolute top-[-20%] left-1/2 -translate-x-1/2 opacity-30 pointer-events-none" />
            <div className="bg-blob blob-pink w-[400px] h-[400px] absolute bottom-[-10%] right-[-5%] opacity-20 pointer-events-none" />

            <div className="w-full max-w-2xl relative z-10">
                {/* Logo */}
                <div className="flex items-center justify-center gap-2.5 mb-8">
                    <img src="/logo.png" alt="RentFlow Logo" className="h-16 w-auto object-contain logo-glow-pulse" />
                    <span className="font-bold text-2xl text-white tracking-tight">RentFlow</span>
                </div>

                {/* Header */}
                <div className="text-center mb-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-purple-500/10 border border-purple-500/20 rounded-full text-xs text-purple-400 font-bold uppercase tracking-widest mb-4">
                        <Sparkles className="w-3.5 h-3.5" /> Step 1 of 2
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3">What do you manage?</h1>
                    <p className="text-gray-400 text-base max-w-md mx-auto">
                        Choose your property type. This will customize your dashboard with the right tools and features.
                    </p>
                </div>

                {/* Cards */}
                <div className="grid gap-4 sm:grid-cols-3 mb-10 animate-in fade-in slide-in-from-bottom-6 duration-700">
                    {propertyTypes.map((type) => {
                        const isSelected = selected === type.id;
                        const Icon = type.icon;
                        return (
                            <button
                                key={type.id}
                                onClick={() => setSelected(type.id)}
                                className={`relative text-left p-6 rounded-2xl border transition-all duration-300 group cursor-pointer
                                    ${isSelected
                                        ? `${type.borderColor} bg-white/[0.04] shadow-[0_0_30px_${type.glowColor}] scale-[1.03]`
                                        : 'border-white/5 bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.03]'
                                    }`}
                            >
                                {/* Selection Indicator */}
                                {isSelected && (
                                    <div className="absolute top-3 right-3 w-6 h-6 rounded-full bg-gradient-to-r from-green-400 to-emerald-500 flex items-center justify-center shadow-[0_0_10px_rgba(34,197,94,0.5)] animate-in zoom-in duration-200">
                                        <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                                    </div>
                                )}

                                <div className={`w-12 h-12 rounded-xl ${type.bgColor} flex items-center justify-center mb-4 transition-transform duration-300 ${isSelected ? 'scale-110' : 'group-hover:scale-105'}`}>
                                    <Icon className={`w-6 h-6 bg-gradient-to-r ${type.gradient} bg-clip-text`} style={{ color: isSelected ? undefined : '#9ca3af' }} />
                                </div>
                                <h3 className={`text-base font-bold mb-1.5 transition-colors ${isSelected ? 'text-white' : 'text-gray-300 group-hover:text-white'}`}>{type.label}</h3>
                                <p className="text-xs text-gray-500 leading-relaxed">{type.desc}</p>
                            </button>
                        );
                    })}
                </div>

                {/* CTA */}
                <div className="flex justify-center animate-in fade-in slide-in-from-bottom-8 duration-900">
                    <Button
                        onClick={handleContinue}
                        disabled={!selected || saving}
                        size="lg"
                        className={`px-10 gap-2 font-bold transition-all ${selected ? 'bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 shadow-[0_0_25px_rgba(168,85,247,0.4)]' : 'opacity-50 cursor-not-allowed'}`}
                    >
                        {saving ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <>Continue to Plan Selection <ArrowRight className="w-4 h-4" /></>
                        )}
                    </Button>
                </div>

                <p className="text-center text-xs text-gray-600 mt-6">
                    You can change this later in Settings.
                </p>
            </div>
        </div>
    );
}
