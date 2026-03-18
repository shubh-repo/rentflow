"use client";
import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { CheckCircle2, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { PLANS, getPlan, canUserAddProperty, canUserAddTenant } from "@/lib/constants";
import type { PlanId } from "@/lib/constants";
import { toast } from 'sonner';

type PlanOptions = PlanId;

interface GlobalSettings {
    free_plan_fee: number;
    pro_plan_fee: number;
    maintenance_mode: boolean;
}

interface Notification {
    id: string;
    type: 'payment' | 'warning' | 'reminder' | 'info';
    title: string;
    desc: string;
    time: string;
    read: boolean;
}

interface UtilityReading {
    id: string;
    tenant_id: string;
    property_id?: string;
    prev_reading: number;
    curr_reading: number;
    rate_per_unit: number;
    total_amount: number;
    billing_month: string;
    created_at: string;
}

interface MockContextType {
    userPlan: PlanOptions;
    planExpiryDate: string | null;
    propertyType: string;
    properties: any[];
    tenants: any[];
    payments: any[];
    utilityReadings: UtilityReading[];
    isLoadingData: boolean;
    notifications: Notification[];
    markNotificationAsRead: (id: string) => void;
    markAllNotificationsAsRead: () => void;
    openRazorpay: (options: RazorpayOptions) => void;
    addProperty: (property: any) => Promise<void>;
    addTenant: (tenant: any) => Promise<void>;
    payRent: (payment: any) => Promise<void>;
    upgradePlan: (plan: PlanOptions, durationInMonths?: number) => Promise<void>;
    enableAutoPay: (tenantId: string) => void;
    cancelAutoPay: (tenantId: string) => void;
    deleteProperty: (propertyId: string) => Promise<void>;
    deleteTenant: (tenantId: string) => Promise<void>;
    adminStats: any;
    getAdminStats: () => { totalRevenue: number; platformRevenue: number };
    allLandlords: any[];
    allPayments: any[];
    tickets: any[];
    canAddProperty: boolean;
    canAddTenant: boolean;
    hasPlatformFee: boolean;
    isOnlinePaymentsEnabled: boolean;
    toggleOnlinePayments: () => Promise<void>;
    updateTenantRentStatus: (tenantId: string, rentStatus: "Paid" | "Pending" | "Late" | "Partially Paid") => Promise<void>;
    isPayoutLinked: boolean;
    setIsPayoutLinked: (val: boolean) => void;
    updatePayoutStatus: (val: boolean) => Promise<void>;
    triggerAutomations: () => Promise<{ sent: number; failed: number }>;
    // Admin functions
    globalSettings: GlobalSettings;
    updateGlobalSettings: (updates: Partial<GlobalSettings>) => Promise<void>;
    updateLandlordPlan: (landlordId: string, plan: PlanId) => Promise<void>;
    toggleLandlordBlock: (landlordId: string, isBlocked: boolean) => Promise<void>;
    toggleLandlordVerification: (landlordId: string, isVerified: boolean) => Promise<void>;
    updateProfileSetting: (updates: any) => Promise<void>;
    // Utility / Electricity
    addUtilityReading: (reading: { tenant_id: string; property_id?: string; prev_reading: number; curr_reading: number; rate_per_unit: number }) => Promise<void>;
    // Anniversary billing
    runBillingCheck: () => void;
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
    const [planExpiryDate, setPlanExpiryDate] = useState<string | null>(null);
    const [propertyType, setPropertyType] = useState<string>("home");
    const [isOnlinePaymentsEnabled, setIsOnlinePaymentsEnabled] = useState(false);
    const [isPayoutLinked, setIsPayoutLinked] = useState(false);
    const [isLoadingData, setIsLoadingData] = useState(true);
    const [userId, setUserId] = useState<string | null>(null);

    // ── Data State ──────────────────────────────────────────────
    const [properties, setProperties] = useState<any[]>([]);
    const [tenants, setTenants] = useState<any[]>([]);
    const [payments, setPayments] = useState<any[]>([]);
    const [utilityReadings, setUtilityReadings] = useState<UtilityReading[]>([]);
    const [globalSettings, setGlobalSettings] = useState<GlobalSettings>({ free_plan_fee: 29, pro_plan_fee: 9, maintenance_mode: false });
    const [allLandlords, setAllLandlords] = useState<any[]>([]);
    const [allPayments, setAllPayments] = useState<any[]>([]);
    const [tickets, setTickets] = useState<any[]>([
        { id: "SUP-001", user_name: "Ananya Sharma", subject: "AutoPay not working", message: "My autopay keeps failing without any specific error.", status: "Open", priority: "High", created_at: new Date().toISOString() },
        { id: "SUP-002", user_name: "Rajesh Kumar", subject: "Unable to add property", message: "The save button is disabled even after filling all fields.", status: "In Progress", priority: "Medium", created_at: new Date().toISOString() }
    ]);
    const [isAdmin, setIsAdmin] = useState(false);
    const [notifications, setNotifications] = useState<Notification[]>([
        { id: "1", type: "payment", title: "Payment Received", desc: "John Doe paid ₹15,000 for Skyline Apt #12", time: "2 hours ago", read: false },
        { id: "2", type: "warning", title: "Payment Overdue", desc: "Robert King's rent for Oak Tower 136 is 10 days overdue", time: "5 hours ago", read: false },
        { id: "3", type: "info", title: "New Announcement", desc: "Welcome to RentFlow v2.0 - Check out new features!", time: "1 day ago", read: false },
        { id: "4", type: "payment", title: "Payment Received", desc: "Priya Sharma paid ₹22,000 for Sunrise Flats A2", time: "1 day ago", read: true },
    ]);

    const markNotificationAsRead = (id: string) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    };

    const markAllNotificationsAsRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    };

    // ── Anniversary Billing Check ─────────────────────────────
    const runBillingCheck = useCallback(() => {
        if (!userId || tenants.length === 0) return;

        const today = new Date();
        const todayDay = today.getDate();

        tenants.forEach(async (tenant) => {
            const billingDay = tenant.billing_start_date
                ? new Date(tenant.billing_start_date).getDate()
                : parseInt(tenant.dueDate || "1");

            if (todayDay === billingDay && tenant.rentStatus !== 'Paid') {
                // It's billing day and not already paid — mark as Pending
                if (tenant.rentStatus !== 'Pending' && tenant.rentStatus !== 'Partially Paid') {
                    try {
                        await supabase
                            .from("tenants")
                            .update({ rent_status: "Pending" })
                            .eq("id", tenant.id)
                            .eq("owner_id", userId);

                        setTenants(prev => prev.map(t =>
                            t.id === tenant.id ? { ...t, rentStatus: "Pending" } : t
                        ));

                        // Add a notification for this
                        const newNotif: Notification = {
                            id: `billing-${tenant.id}-${Date.now()}`,
                            type: 'reminder',
                            title: 'Rent Due Today',
                            desc: `${tenant.name}'s rent of ₹${tenant.rentAmount?.toLocaleString() || '---'} is due today.`,
                            time: 'Just now',
                            read: false,
                        };
                        setNotifications(prev => [newNotif, ...prev]);
                    } catch (err) {
                        console.error("Billing check update error:", err);
                    }
                }
            }
        });
    }, [userId, tenants]);

    // Run billing check once data is loaded
    useEffect(() => {
        if (!isLoadingData && userId && tenants.length > 0) {
            runBillingCheck();
        }
    }, [isLoadingData, userId, tenants.length, runBillingCheck]);

    // ── Load session + data on mount ────────────────────────────
    useEffect(() => {
        const loadData = async (uid: string, email?: string, metadata?: any) => {
            setIsLoadingData(true);
            try {
                // 1. Sync User metadata for Google Users
                if (metadata && email) {
                    const fullName = metadata.full_name || metadata.name || email.split('@')[0];
                    const avatarUrl = metadata.avatar_url || metadata.picture;

                    await supabase.from('owners').upsert({
                        id: uid,
                        name: fullName,
                        email: email,
                        avatar_url: avatarUrl
                    }, { onConflict: 'id' });

                    await supabase.from('profiles').upsert({
                        id: uid,
                        avatar_url: avatarUrl,
                        is_admin: email === 'scn1155@gmail.com'
                    }, { onConflict: 'id' });
                }

                const [propsRes, tenantsRes, paymentsRes, profileRes, configRes, utilityRes] = await Promise.all([
                    supabase.from("properties").select("*").eq("owner_id", uid).order("created_at", { ascending: false }),
                    supabase.from("tenants").select("*").eq("owner_id", uid).order("created_at", { ascending: false }),
                    supabase.from("payments").select("*").eq("owner_id", uid).order("created_at", { ascending: false }),
                    supabase.from("profiles").select("plan, plan_expiry_date, payout_linked, online_payments_enabled, is_admin, property_type").eq("id", uid).single(),
                    supabase.from("system_config").select("*").eq("id", "global").single(),
                    supabase.from("utility_readings").select("*").eq("owner_id", uid).order("created_at", { ascending: false }),
                ]);

                // 2. Handle First Time User Redirect
                if (profileRes.error && profileRes.error.code === 'PGRST116') {
                    await supabase.from('profiles').insert({ id: uid });

                    const isAlreadyOnOffboarding = window.location.pathname.includes('/onboarding');
                    if (!isAlreadyOnOffboarding) {
                        toast("Welcome to RentFlow! Let's set you up.");
                        window.location.href = '/onboarding/property-type';
                    }
                    return;
                }

                if (propsRes.data) setProperties(propsRes.data.map(p => ({ ...p, rent: p.rent ?? "0" })));
                if (tenantsRes.data) setTenants(tenantsRes.data.map(t => ({
                    ...t,
                    rentAmount: t.rent_amount,
                    rentStatus: t.rent_status,
                    autoPay: t.auto_pay,
                    billing_start_date: t.billing_start_date,
                    security_deposit: t.security_deposit || 0,
                    paid_until: t.paid_until,
                    current_balance: t.current_balance || 0,
                })));
                if (paymentsRes.data) setPayments(paymentsRes.data);
                if (utilityRes.data) setUtilityReadings(utilityRes.data);

                if (profileRes.data) {
                    if (profileRes.data.plan) setUserPlan(profileRes.data.plan as PlanOptions);
                    if (profileRes.data.property_type) setPropertyType(profileRes.data.property_type);

                    if (profileRes.data.plan_expiry_date) {
                        setPlanExpiryDate(profileRes.data.plan_expiry_date);
                    } else if (profileRes.data.plan && profileRes.data.plan !== 'Free') {
                        const defaultExpiry = new Date();
                        defaultExpiry.setDate(defaultExpiry.getDate() + 30);
                        setPlanExpiryDate(defaultExpiry.toISOString());
                    }
                    if (profileRes.data.plan === 'Free') setPlanExpiryDate(null);

                    setIsPayoutLinked(!!profileRes.data.payout_linked);
                    setIsOnlinePaymentsEnabled(!!profileRes.data.online_payments_enabled);

                    const userIsAdmin = profileRes.data.is_admin || email === 'scn1155@gmail.com';
                    setIsAdmin(userIsAdmin);

                    if (userIsAdmin) {
                        fetchAdminData();
                    }
                }
                if (configRes.data) {
                    setGlobalSettings({
                        free_plan_fee: configRes.data.free_plan_fee || 29,
                        pro_plan_fee: configRes.data.pro_plan_fee || 9,
                        maintenance_mode: configRes.data.maintenance_mode
                    });
                }

            } catch (err: any) {
                console.error("Error loading data:", err);
                if (err.code !== 'PGRST116') {
                    toast.error("Error loading your data. Please check connection.");
                }
            } finally {
                setIsLoadingData(false);
            }
        };

        const fetchAdminData = async () => {
            try {
                const { data: owners, error: ownersError } = await supabase.from("owners").select("*");
                if (ownersError) console.error("Owners fetch error:", ownersError);

                const { data: profiles, error: profilesError } = await supabase.from("profiles").select("*");
                if (profilesError) console.error("Profiles fetch error:", profilesError);

                if (owners) {
                    const landlords = owners.map((o: any) => {
                        const profile = (profiles || []).find((p: any) => p.id === o.id);
                        return {
                            id: o.id,
                            name: o.name,
                            email: o.email,
                            phone: o.phone,
                            plan: profile?.plan || "Free",
                            isBlocked: profile?.is_blocked || false,
                            isVerified: profile?.is_verified || false,
                            lastLogin: profile?.last_login,
                            engagementStatus: profile?.engagement_status || 'Active',
                            status: (profile?.is_blocked) ? 'Blocked' : 'Active',
                            tenantCount: 0,
                            propertyCount: 0,
                            joinedDate: o.created_at ? new Date(o.created_at).toLocaleDateString() : 'N/A'
                        };
                    });
                    setAllLandlords(landlords);
                }

                const getCount = async (table: string) => {
                    const { count, error } = await supabase.from(table).select("*", { count: 'exact', head: true });
                    if (error) console.error(`Error counting ${table}:`, error);
                    return count || 0;
                };

                const [tCount, pCount] = await Promise.all([getCount("tenants"), getCount("properties")]);

                const { data: payData, error: payError } = await supabase
                    .from("payments")
                    .select("*")
                    .order("created_at", { ascending: false })
                    .limit(50);
                if (!payError && payData) setAllPayments(payData);

                const { data: subData } = await supabase.from("subscription_payments").select("amount");

                const platformFeeTotal = (payData || []).reduce((acc: number, curr: any) => acc + (curr.platform_fee || 0), 0);
                const subscriptionTotal = (subData || []).reduce((acc: number, curr: any) => acc + (curr.amount || 0), 0);

                setAdminStatsData({
                    totalLandlords: owners?.length || 0,
                    totalProperties: pCount,
                    totalTenants: tCount,
                    totalRevenue: platformFeeTotal + subscriptionTotal,
                    subscriptionRevenue: subscriptionTotal,
                    platformFeeRevenue: platformFeeTotal,
                    recentLandlords: [],
                    recentTransactions: payData || []
                });
            } catch (err) {
                console.error("Unexpected error in fetchAdminData:", err);
            }
        };

        supabase.auth.getSession().then(({ data: { session } }) => {
            if (session?.user) {
                setUserId(session.user.id);
                loadData(session.user.id, session.user.email, session.user.user_metadata);
            } else {
                setIsLoadingData(false);
            }
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (session?.user) {
                setUserId(session.user.id);
                loadData(session.user.id, session.user.email, session.user.user_metadata);
            } else {
                setUserId(null);
                setProperties([]);
                setTenants([]);
                setPayments([]);
                setUserPlan("Free");
                setIsAdmin(false);
                setAllLandlords([]);
                setAllPayments([]);
                setIsLoadingData(false);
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
            billing_start_date: tenant.billingStartDate || new Date().toISOString().split('T')[0],
            security_deposit: tenant.securityDeposit || 0,
        };
        const { data, error } = await supabase.from("tenants").insert([insertObj]).select().single();
        if (error) { console.error("addTenant error:", error); throw error; }
        setTenants(prev => [{
            ...data,
            rentAmount: data.rent_amount,
            rentStatus: data.rent_status,
            autoPay: data.auto_pay,
            billing_start_date: data.billing_start_date,
            security_deposit: data.security_deposit || 0,
            paid_until: data.paid_until,
            current_balance: data.current_balance || 0,
        }, ...prev]);
    };

    const deleteTenant = async (tenantId: string) => {
        if (!userId) return;
        const { error } = await supabase.from("tenants").delete().eq("id", tenantId).eq("owner_id", userId);
        if (error) { console.error("deleteTenant error:", error); throw error; }
        setTenants(prev => prev.filter(t => t.id !== tenantId));
    };

    const updateTenantRentStatus = async (tenantId: string, rentStatus: "Paid" | "Pending" | "Late" | "Partially Paid") => {
        if (!userId) return;
        const { error } = await supabase
            .from("tenants")
            .update({ rent_status: rentStatus })
            .eq("id", tenantId)
            .eq("owner_id", userId);
        if (error) { console.error("updateTenantRentStatus error:", error); throw error; }
        setTenants(prev => prev.map(t => t.id === tenantId ? { ...t, rentStatus } : t));
    };

    const enableAutoPay = (tenantId: string) => {
        setTenants(prev => prev.map(t => t.id === tenantId ? { ...t, autoPay: true } : t));
    };
    const cancelAutoPay = (tenantId: string) => {
        setTenants(prev => prev.map(t => t.id === tenantId ? { ...t, autoPay: false } : t));
    };

    // ── CRUD: Payments (with Partial/Advance Logic) ─────────────
    const currentPlanData = getPlan(userPlan);
    const platformFeeAmount = userPlan === "Free" ? globalSettings.free_plan_fee : userPlan === "Premium" ? 0 : globalSettings.pro_plan_fee;

    const payRent = async (payment: any) => {
        if (!userId) return;
        const grossAmount = parseInt((payment.amount || '0').toString().replace(/[^0-9]/g, ''));
        const netAmount = grossAmount - platformFeeAmount;

        // Find the tenant to apply partial/advance logic
        const tenant = tenants.find(t => t.name === payment.tenant);
        let newStatus: string = "Paid";
        let paidUntilUpdate: string | null = null;
        let balanceUpdate: number = 0;

        if (tenant && tenant.rentAmount > 0) {
            const totalDue = tenant.rentAmount + (tenant.current_balance || 0);

            if (grossAmount < totalDue) {
                // Partial payment — carry forward balance
                newStatus = "Partially Paid";
                balanceUpdate = totalDue - grossAmount;
            } else if (grossAmount > totalDue) {
                // Advance payment — calculate paid_until
                newStatus = "Paid";
                const excessMonths = Math.floor((grossAmount - totalDue) / tenant.rentAmount);
                const paidUntilDate = new Date();
                paidUntilDate.setMonth(paidUntilDate.getMonth() + 1 + excessMonths);
                paidUntilUpdate = paidUntilDate.toISOString().split('T')[0];
                balanceUpdate = 0;
            } else {
                newStatus = "Paid";
                balanceUpdate = 0;
            }

            // Update tenant record with balance / paid_until
            const tenantUpdates: any = { rent_status: newStatus, current_balance: balanceUpdate };
            if (paidUntilUpdate) tenantUpdates.paid_until = paidUntilUpdate;

            await supabase.from("tenants").update(tenantUpdates).eq("id", tenant.id).eq("owner_id", userId);
            setTenants(prev => prev.map(t => t.id === tenant.id ? {
                ...t,
                rentStatus: newStatus,
                current_balance: balanceUpdate,
                paid_until: paidUntilUpdate || t.paid_until,
            } : t));
        }

        const insertObj = {
            owner_id: userId,
            tenant: payment.tenant,
            property: payment.property,
            amount: payment.amount,
            net_amount: `₹${netAmount.toLocaleString()}`,
            platform_fee: platformFeeAmount,
            status: newStatus,
            method: payment.method ?? "Direct",
            transaction_ref: payment.transaction_ref || null,
            date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
        };
        const { data, error } = await supabase.from("payments").insert([insertObj]).select().single();
        if (error) { console.error("payRent error:", error); throw error; }
        setPayments(prev => [data, ...prev]);
    };

    // ── Utility / Electricity Readings ──────────────────────────
    const addUtilityReading = async (reading: { tenant_id: string; property_id?: string; prev_reading: number; curr_reading: number; rate_per_unit: number }) => {
        if (!userId) return;
        const billingMonth = new Date().toLocaleString('default', { month: 'long', year: 'numeric' });
        const { data, error } = await supabase
            .from("utility_readings")
            .insert([{
                owner_id: userId,
                tenant_id: reading.tenant_id,
                property_id: reading.property_id || null,
                prev_reading: reading.prev_reading,
                curr_reading: reading.curr_reading,
                rate_per_unit: reading.rate_per_unit,
                billing_month: billingMonth,
            }])
            .select()
            .single();
        if (error) { console.error("addUtilityReading error:", error); throw error; }
        if (data) setUtilityReadings(prev => [data, ...prev]);
        toast.success(`Electricity bill of ₹${((reading.curr_reading - reading.prev_reading) * reading.rate_per_unit).toLocaleString()} recorded.`);
    };

    const updateProfileSetting = async (updates: any) => {
        if (!userId) return;
        try {
            const { error } = await supabase
                .from("profiles")
                .upsert({ id: userId, ...updates }, { onConflict: "id" });
            if (error) throw error;
            // Also update local state if property_type changed
            if (updates.property_type) setPropertyType(updates.property_type);
        } catch (err) {
            console.error("updateProfileSetting error:", err);
            throw err;
        }
    };

    // ── Plan Upgrade ────────────────────────────────────────────
    const upgradePlan = async (plan: PlanOptions, durationInMonths: number = 1) => {
        try {
            if (!userId) {
                toast.error("Please login to upgrade your plan.");
                return;
            }

            let newExpiryDate = null;
            if (plan !== 'Free') {
                const date = new Date();
                date.setMonth(date.getMonth() + durationInMonths);
                newExpiryDate = date.toISOString();
            }

            const { error } = await supabase
                .from("profiles")
                .upsert({
                    id: userId,
                    plan,
                    plan_expiry_date: newExpiryDate,
                    updated_at: new Date().toISOString()
                }, { onConflict: "id" });

            if (error) {
                toast.error("Failed to update plan: " + (error.message || "Sync error"));
                throw error;
            }

            setUserPlan(plan);
            setPlanExpiryDate(newExpiryDate);
            toast.success(`Plan upgraded to ${plan} successfully!`);
        } catch (err: any) {
            console.error("upgradePlan exception:", err.message || err);
            throw err;
        }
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

    // ── Limits ─────────────────────────────────────────────────
    const canAddProperty = canUserAddProperty(userPlan, (properties || []).length);
    const canAddTenant = canUserAddTenant(userPlan, (tenants || []).length);
    const hasPlatformFee = platformFeeAmount > 0;

    // ── Automations ────────────────────────────────────────────
    const triggerAutomations = async () => {
        return new Promise<{ sent: number; failed: number }>(resolve => {
            setTimeout(() => resolve({ sent: 3, failed: 0 }), 1500);
        });
    };

    // ── Admin Data ──────────────────────────────────────────────
    const [adminStatsData, setAdminStatsData] = useState<any>({
        totalLandlords: 0, totalProperties: 0, totalTenants: 0, totalRevenue: 0,
        recentLandlords: [], recentTransactions: []
    });

    const updateGlobalSettings = async (updates: Partial<GlobalSettings>) => {
        const dbUpdates: any = {};
        if (updates.free_plan_fee !== undefined) dbUpdates.autopay_fee = updates.free_plan_fee;
        if (updates.pro_plan_fee !== undefined) dbUpdates.payment_link_fee = updates.pro_plan_fee;
        if (updates.maintenance_mode !== undefined) dbUpdates.maintenance_mode = updates.maintenance_mode;

        const { error } = await supabase.from("system_config").update(dbUpdates).eq("id", "global");
        if (error) throw error;
        setGlobalSettings(prev => ({ ...prev, ...updates }));
    };

    const getAdminStats = () => {
        const totalRevenue = allPayments.reduce((acc, curr) => {
            const amt = parseInt((curr.amount || '0').toString().replace(/[^0-9]/g, ''));
            return acc + amt;
        }, 0);
        const platformRevenue = allPayments.reduce((acc, curr) => acc + (curr.platform_fee || 0), 0);
        return { totalRevenue, platformRevenue };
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

    const toggleLandlordVerification = async (landlordId: string, isVerified: boolean) => {
        const { error } = await supabase.from("profiles").update({ is_verified: isVerified }).eq("owner_id", landlordId);
        if (error) throw error;
        setAllLandlords(prev => prev.map(l => l.id === landlordId ? { ...l, isVerified } : l));
    };

    const adminStats = {
        ...adminStatsData,
        grossProcess: getAdminStats().totalRevenue,
        platformEarnings: getAdminStats().platformRevenue
    };

    // ── Razorpay Modal ──────────────────────────────────────────
    const [rzpState, setRzpState] = useState<{ isOpen: boolean; options: RazorpayOptions | null }>({ isOpen: false, options: null });
    const [paymentStatus, setPaymentStatus] = useState<"idle" | "processing" | "success" | "error">("idle");

    const openRazorpay = async (options: RazorpayOptions) => {
        // @ts-ignore
        if (typeof window !== 'undefined' && window.Razorpay) {
            setPaymentStatus("processing");
            try {
                setRzpState({ isOpen: true, options });
                setPaymentStatus("idle");
            } catch (err) {
                console.error("Razorpay error:", err);
                setPaymentStatus("error");
            }
        } else {
            setRzpState({ isOpen: true, options });
            setPaymentStatus("idle");
        }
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
            userPlan, planExpiryDate, propertyType, properties, tenants, payments, utilityReadings, isLoadingData,
            notifications, markNotificationAsRead, markAllNotificationsAsRead,
            openRazorpay, addProperty, addTenant, payRent, upgradePlan,
            enableAutoPay, cancelAutoPay, deleteProperty, deleteTenant,
            adminStats, getAdminStats, allLandlords, allPayments, canAddProperty, canAddTenant, hasPlatformFee,
            isOnlinePaymentsEnabled, toggleOnlinePayments,
            updateTenantRentStatus, isPayoutLinked, setIsPayoutLinked, triggerAutomations,
            updatePayoutStatus, tickets,
            globalSettings, updateGlobalSettings, updateLandlordPlan, toggleLandlordBlock, toggleLandlordVerification,
            updateProfileSetting, addUtilityReading, runBillingCheck,
        }}>
            {children}

            {/* Razorpay Modal */}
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
