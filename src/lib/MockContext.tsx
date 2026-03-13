"use client";
import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { CheckCircle2, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { PLANS, getPlan, canUserAddProperty, canUserAddTenant } from "@/lib/constants";
import type { PlanId } from "@/lib/constants";

type PlanOptions = PlanId;

interface SystemConfig {
    autopay_fee: number;
    payment_link_fee: number;
    maintenance_mode: boolean;
}

interface MockContextType {
    userPlan: PlanOptions;
    properties: any[];
    tenants: any[];
    payments: any[];
    isLoadingData: boolean;
    openRazorpay: (options: RazorpayOptions) => void;
    addProperty: (property: any) => Promise<void>;
    addTenant: (tenant: any) => Promise<void>;
    payRent: (payment: any) => Promise<void>;
    upgradePlan: (plan: PlanOptions) => Promise<void>;
    enableAutoPay: (tenantId: string) => void;
    cancelAutoPay: (tenantId: string) => void;
    deleteProperty: (propertyId: string) => Promise<void>;
    deleteTenant: (tenantId: string) => Promise<void>;
    adminData: any;
    allLandlords: any[];
    allPayments: any[];
    tickets: any[];
    canAddProperty: boolean;
    canAddTenant: boolean;
    hasPlatformFee: boolean;
    isOnlinePaymentsEnabled: boolean;
    toggleOnlinePayments: () => Promise<void>;
    updateTenantRentStatus: (tenantId: string, rentStatus: "Paid" | "Pending" | "Late") => Promise<void>;
    isPayoutLinked: boolean;
    setIsPayoutLinked: (val: boolean) => void; 
    updatePayoutStatus: (val: boolean) => Promise<void>;
    triggerAutomations: () => Promise<{ sent: number; failed: number }>;
    // Admin functions
    systemConfig: SystemConfig;
    updateGlobalConfig: (updates: Partial<SystemConfig>) => Promise<void>;
    updateLandlordPlan: (landlordId: string, plan: PlanId) => Promise<void>;
    toggleLandlordBlock: (landlordId: string, isBlocked: boolean) => Promise<void>;
}

interface RazorpayOptions {
    amount: number;
    title: string;
    description: string;
    onSuccess: (paymentId: string) => void;
}

const MockContext = createContext<MockContextType | null>(null);

export const useMock = () => {
    const context = useContext(MockContext);
    if (!context) throw new Error("useMock must be used within MockProvider");
    return context;
};

export const MockProvider = ({ children }: { children: ReactNode }) => {
    const [userPlan, setUserPlan] = useState<PlanOptions>("Free");
    const [isOnlinePaymentsEnabled, setIsOnlinePaymentsEnabled] = useState(false);
    const [isPayoutLinked, setIsPayoutLinked] = useState(false);
    const [isLoadingData, setIsLoadingData] = useState(true);
    const [userId, setUserId] = useState<string | null>(null);

    // ── Data State ──────────────────────────────────────────────
    const [properties, setProperties] = useState<any[]>([]);
    const [tenants, setTenants] = useState<any[]>([]);
    const [payments, setPayments] = useState<any[]>([]);
    const [systemConfig, setSystemConfig] = useState<SystemConfig>({ autopay_fee: 29, payment_link_fee: 9, maintenance_mode: false });
    const [allLandlords, setAllLandlords] = useState<any[]>([]);
    const [allPayments, setAllPayments] = useState<any[]>([]);
    const [tickets, setTickets] = useState<any[]>([
        { id: "SUP-001", user_name: "Ananya Sharma", subject: "AutoPay not working", message: "My autopay keeps failing without any specific error.", status: "Open", priority: "High", created_at: new Date().toISOString() },
        { id: "SUP-002", user_name: "Rajesh Kumar", subject: "Unable to add property", message: "The save button is disabled even after filling all fields.", status: "In Progress", priority: "Medium", created_at: new Date().toISOString() }
    ]);
    const [isAdmin, setIsAdmin] = useState(false);

    // ── Load session + data on mount ────────────────────────────
    useEffect(() => {
        const loadData = async (uid: string) => {
            setIsLoadingData(true);
            try {
                const [propsRes, tenantsRes, paymentsRes, profileRes, configRes] = await Promise.all([
                    supabase.from("properties").select("*").eq("owner_id", uid).order("created_at", { ascending: false }),
                    supabase.from("tenants").select("*").eq("owner_id", uid).order("created_at", { ascending: false }),
                    supabase.from("payments").select("*").eq("owner_id", uid).order("created_at", { ascending: false }),
                    supabase.from("profiles").select("plan, payout_linked, online_payments_enabled, is_admin").eq("owner_id", uid).single(),
                    supabase.from("system_config").select("*").eq("id", "global").single(),
                ]);

                if (propsRes.data) setProperties(propsRes.data.map(p => ({ ...p, rent: p.rent ?? "₹0" })));
                if (tenantsRes.data) setTenants(tenantsRes.data.map(t => ({ ...t, rentAmount: t.rent_amount, rentStatus: t.rent_status, autoPay: t.auto_pay })));
                if (paymentsRes.data) setPayments(paymentsRes.data);
                if (profileRes.data) {
                    if (profileRes.data.plan) setUserPlan(profileRes.data.plan as PlanOptions);
                    setIsPayoutLinked(!!profileRes.data.payout_linked);
                    setIsOnlinePaymentsEnabled(!!profileRes.data.online_payments_enabled);
                    setIsAdmin(!!profileRes.data.is_admin);
                    if (profileRes.data.is_admin) fetchAdminData();
                }
                if (configRes.data) {
                    setSystemConfig({
                        autopay_fee: configRes.data.autopay_fee,
                        payment_link_fee: configRes.data.payment_link_fee,
                        maintenance_mode: configRes.data.maintenance_mode
                    });
                }
            } catch (err) {
                console.error("Error loading data:", err);
            } finally {
                setIsLoadingData(false);
            }
        };

        const fetchAdminData = async () => {
            try {
                // Fetch all landlords with their profile and tenant count
                const { data: owners, error: ownersError } = await supabase
                    .from("owners")
                    .select(`*, profiles(plan, is_blocked, is_verified, last_login, engagement_status), tenants(count)`);
                
                if (ownersError) throw ownersError;
                
                // Map to a more usable format
                const landlords = owners.map((o: any) => ({
                    id: o.owner_id, 
                    name: o.name,
                    email: o.email,
                    phone: o.phone,
                    plan: o.profiles?.plan || "Free",
                    isBlocked: o.profiles?.is_blocked || false,
                    isVerified: o.profiles?.is_verified || false,
                    lastLogin: o.profiles?.last_login ? new Date(o.profiles.last_login).toLocaleDateString() : 'N/A',
                    engagementStatus: o.profiles?.engagement_status || 'Active',
                    status: (o.profiles?.is_blocked) ? 'Blocked' : 'Active',
                    tenantCount: o.tenants?.[0]?.count || 0,
                }));
                setAllLandlords(landlords);

                // Fetch total platform stats
                const [revRes, tenantRes, propRes, payRes, subRes] = await Promise.all([
                    supabase.from("payments").select("platform_fee"),
                    supabase.from("tenants").select("*", { count: 'exact', head: true }),
                    supabase.from("properties").select("*", { count: 'exact', head: true }),
                    supabase.from("payments").select("*, owners(name, email)").order("created_at", { ascending: false }).limit(100),
                    supabase.from("subscription_payments").select("amount")
                ]);

                if (payRes.data) setAllPayments(payRes.data);

                // Calculate total revenue
                const platformFeeTotal = (revRes.data || []).reduce((acc, curr) => acc + (curr.platform_fee || 0), 0);
                const subscriptionTotal = (subRes.data || []).reduce((acc, curr) => acc + (curr.amount || 0), 0);
                
                setAdminStats({
                    totalLandlords: landlords.length,
                    totalProperties: propRes.count || 0,
                    totalTenants: tenantRes.count || 0,
                    totalRevenue: platformFeeTotal + subscriptionTotal,
                    subscriptionRevenue: subscriptionTotal,
                    platformFeeRevenue: platformFeeTotal,
                    recentLandlords: landlords.slice(0, 5),
                    recentTransactions: payRes.data || []
                });

            } catch (err) {
                console.error("Admin fetch error:", err);
            }
        };

        // Get current session
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (session?.user) {
                setUserId(session.user.id);
                loadData(session.user.id);
            } else {
                setIsLoadingData(false);
            }
        });

        // Listen for auth state changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (session?.user) {
                setUserId(session.user.id);
                loadData(session.user.id);
            } else {
                setUserId(null);
                setProperties([]);
                setTenants([]);
                setPayments([]);
                setUserPlan("Free");
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    // ── CRUD: Properties ────────────────────────────────────────
    const addProperty = async (prop: any) => {
        if (!userId) return;
        const { data, error } = await supabase
            .from("properties")
            .insert([{ owner_id: userId, name: prop.name, address: prop.address, rent: prop.rent }])
            .select()
            .single();
        if (error) { console.error("addProperty error:", error); throw error; }
        setProperties(prev => [{ ...data, rent: data.rent ?? "₹0" }, ...prev]);
    };

    const deleteProperty = async (propertyId: string) => {
        if (!userId) return;
        const { error } = await supabase.from("properties").delete().eq("id", propertyId).eq("owner_id", userId);
        if (error) { console.error("deleteProperty error:", error); throw error; }
        setProperties(prev => prev.filter(p => p.id !== propertyId));
    };

    // ── CRUD: Tenants ───────────────────────────────────────────
    const addTenant = async (tenant: any) => {
        if (!userId) return;
        const insertObj = {
            owner_id: userId,
            name: tenant.name,
            email: tenant.email,
            phone: tenant.phone,
            property: tenant.property,
            rent_amount: tenant.rentAmount ?? 0,
            due_date: tenant.dueDate ?? "1",
            rent_status: "Pending" as const,
            auto_pay: false,
            joined: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
        };
        const { data, error } = await supabase.from("tenants").insert([insertObj]).select().single();
        if (error) { console.error("addTenant error:", error); throw error; }
        setTenants(prev => [{
            ...data,
            rentAmount: data.rent_amount,
            rentStatus: data.rent_status,
            autoPay: data.auto_pay
        }, ...prev]);
    };

    const deleteTenant = async (tenantId: string) => {
        if (!userId) return;
        const { error } = await supabase.from("tenants").delete().eq("id", tenantId).eq("owner_id", userId);
        if (error) { console.error("deleteTenant error:", error); throw error; }
        setTenants(prev => prev.filter(t => t.id !== tenantId));
    };

    const updateTenantRentStatus = async (tenantId: string, rentStatus: "Paid" | "Pending" | "Late") => {
        if (!userId) return;
        const { error } = await supabase
            .from("tenants")
            .update({ rent_status: rentStatus })
            .eq("id", tenantId)
            .eq("owner_id", userId);
        if (error) { console.error("updateTenantRentStatus error:", error); throw error; }
        setTenants(prev => prev.map(t => t.id === tenantId ? { ...t, rentStatus } : t));
    };

    // Keep enableAutoPay/cancelAutoPay as local-only UI helpers (not critical data)
    const enableAutoPay = (tenantId: string) => {
        setTenants(prev => prev.map(t => t.id === tenantId ? { ...t, autoPay: true } : t));
    };
    const cancelAutoPay = (tenantId: string) => {
        setTenants(prev => prev.map(t => t.id === tenantId ? { ...t, autoPay: false } : t));
    };

    // ── CRUD: Payments ──────────────────────────────────────────
    const currentPlanData = getPlan(userPlan);
    const platformFeeAmount = userPlan === "Free" ? systemConfig.payment_link_fee : systemConfig.autopay_fee;

    const payRent = async (payment: any) => {
        if (!userId) return;
        const grossAmount = parseInt((payment.amount || '0').toString().replace(/[^0-9]/g, ''));
        const netAmount = grossAmount - platformFeeAmount;
        const insertObj = {
            owner_id: userId,
            tenant: payment.tenant,
            property: payment.property,
            amount: payment.amount,
            net_amount: `₹${netAmount.toLocaleString()}`,
            platform_fee: platformFeeAmount,
            status: payment.status ?? "Paid",
            method: payment.method ?? "Direct",
            transaction_ref: payment.transaction_ref || null,
            date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
        };
        const { data, error } = await supabase.from("payments").insert([insertObj]).select().single();
        if (error) { console.error("payRent error:", error); throw error; }
        setPayments(prev => [data, ...prev]);
    };

    // ── Plan Upgrade ────────────────────────────────────────────
    const upgradePlan = async (plan: PlanOptions) => {
        setUserPlan(plan); // optimistic UI update
        if (!userId) return;
        const { error } = await supabase
            .from("profiles")
            .upsert({ owner_id: userId, plan }, { onConflict: "owner_id" });
        if (error) { console.error("upgradePlan error:", error); }
    };

    const updateProfileSetting = async (updates: any) => {
        if (!userId) return;
        const { error } = await supabase
            .from("profiles")
            .upsert({ owner_id: userId, ...updates }, { onConflict: "owner_id" });
        if (error) { console.error("updateProfileSetting error:", error); }
    };

    const toggleOnlinePayments = async () => {
        const newValue = !isOnlinePaymentsEnabled;
        setIsOnlinePaymentsEnabled(newValue);
        await updateProfileSetting({ online_payments_enabled: newValue });
    };

    const updatePayoutStatus = async (val: boolean) => {
        setIsPayoutLinked(val);
        await updateProfileSetting({ payout_linked: val });
    };

    // ── Limits (derived from constants) ─────────────────────────
    const canAddProperty = canUserAddProperty(userPlan, (properties || []).length);
    const canAddTenant = canUserAddTenant(userPlan, (tenants || []).length);
    const hasPlatformFee = platformFeeAmount > 0;

    // ── Automations Mock ────────────────────────────────────────
    const triggerAutomations = async () => {
        return new Promise<{ sent: number; failed: number }>(resolve => {
            setTimeout(() => resolve({ sent: 3, failed: 0 }), 1500);
        });
    };

    // ── Admin Data ───────────────────────────────────────
    const [adminStats, setAdminStats] = useState<any>({
        totalLandlords: 0,
        totalProperties: 0,
        totalTenants: 0,
        totalRevenue: 0,
        recentLandlords: [],
        recentTransactions: []
    });

    const updateGlobalConfig = async (updates: Partial<SystemConfig>) => {
        const { error } = await supabase.from("system_config").update(updates).eq("id", "global");
        if (error) throw error;
        setSystemConfig(prev => ({ ...prev, ...updates }));
    };

    const updateLandlordPlan = async (landlordId: string, plan: PlanId) => {
        const { error } = await supabase.from("profiles").update({ plan }).eq("owner_id", landlordId);
        if (error) throw error;
        setAllLandlords(prev => prev.map(l => l.id === landlordId ? { ...l, plan } : l));
    };

    const toggleLandlordBlock = async (landlordId: string, isBlocked: boolean) => {
        const { error } = await supabase.from("profiles").update({ is_blocked: isBlocked }).eq("owner_id", landlordId);
        if (error) throw error;
        setAllLandlords(prev => prev.map(l => l.id === landlordId ? { ...l, isBlocked } : l));
    };

    const adminData = {
        ...adminStats,
        totalPayments: `₹${(adminStats.totalRevenue || 0).toLocaleString()}`,
    };

    // ── Razorpay Modal (for tenant payments) ────────────────────
    const [rzpState, setRzpState] = useState<{ isOpen: boolean; options: RazorpayOptions | null }>({ isOpen: false, options: null });
    const [paymentStatus, setPaymentStatus] = useState<"idle" | "processing" | "success">("idle");

    const openRazorpay = (options: RazorpayOptions) => {
        setRzpState({ isOpen: true, options });
        setPaymentStatus("idle");
    };

    const closeRazorpay = () => {
        setRzpState({ isOpen: false, options: null });
        setPaymentStatus("idle");
    };

    const simulatePayment = () => {
        setPaymentStatus("processing");
        setTimeout(() => {
            setPaymentStatus("success");
            setTimeout(() => {
                if (rzpState.options) {
                    rzpState.options.onSuccess("pay_" + Math.random().toString(36).substring(7));
                }
                closeRazorpay();
            }, 1500);
        }, 2000);
    };

    return (
        <MockContext.Provider value={{
            userPlan, properties, tenants, payments, isLoadingData,
            openRazorpay, addProperty, addTenant, payRent, upgradePlan,
            enableAutoPay, cancelAutoPay, deleteProperty, deleteTenant,
            adminData, allLandlords, allPayments, canAddProperty, canAddTenant, hasPlatformFee,
            isOnlinePaymentsEnabled, toggleOnlinePayments,
            updateTenantRentStatus, isPayoutLinked, setIsPayoutLinked, triggerAutomations,
            updatePayoutStatus, tickets,
            systemConfig, updateGlobalConfig, updateLandlordPlan, toggleLandlordBlock
        }}>
            {children}

            {/* Fake Razorpay Modal Overlay (for tenant rent payments) */}
            {rzpState.isOpen && rzpState.options && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="glass-card bg-[#0a0a10]/90 border border-white/10 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl relative">
                        <button onClick={closeRazorpay} className="absolute top-4 right-4 text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>

                        <div className="p-6 text-center border-b border-white/5">
                            <h2 className="text-xl font-bold text-white mb-1 tracking-wider">{rzpState.options.title}</h2>
                            <p className="text-sm text-gray-400">{rzpState.options.description}</p>
                        </div>

                        {paymentStatus === "idle" && (
                            <div className="p-6">
                                <div className="text-center mb-8">
                                    <span className="text-sm text-gray-500 uppercase font-semibold tracking-widest block mb-2">Amount to Pay</span>
                                    <span className="text-4xl font-bold text-white tracking-tighter">₹{rzpState.options.amount.toLocaleString()}</span>
                                </div>
                                <button onClick={simulatePayment} className="w-full py-4 rounded-xl font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 transition-all shadow-[0_0_20px_rgba(37,99,235,0.4)]">
                                    Pay Now
                                </button>
                                <div className="mt-4 flex items-center justify-center gap-2 opacity-50">
                                    <div className="w-4 h-4 rounded-full bg-blue-500 mix-blend-screen" />
                                    <span className="text-xs font-bold text-white uppercase tracking-widest">Secured by MockPay</span>
                                </div>
                            </div>
                        )}

                        {paymentStatus === "processing" && (
                            <div className="p-12 flex flex-col items-center justify-center">
                                <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mb-4" />
                                <p className="text-white font-medium">Processing payment...</p>
                                <p className="text-xs text-gray-500 mt-2">Please don't close this window.</p>
                            </div>
                        )}

                        {paymentStatus === "success" && (
                            <div className="p-12 flex flex-col items-center justify-center">
                                <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mb-4">
                                    <CheckCircle2 className="w-8 h-8 text-green-500" />
                                </div>
                                <p className="text-white font-bold text-lg">Payment Successful!</p>
                                <p className="text-xs text-green-400 mt-1">Transaction ID generated</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </MockContext.Provider>
    );
};
