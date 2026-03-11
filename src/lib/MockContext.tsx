"use client";
import { createContext, useContext, useState, ReactNode } from "react";
import { CheckCircle2, X } from "lucide-react";

type PlanOptions = "Free" | "Pro" | "Premium";

interface MockContextType {
    userPlan: PlanOptions;
    properties: any[];
    tenants: any[];
    payments: any[];
    openRazorpay: (options: RazorpayOptions) => void;
    addProperty: (property: any) => void;
    addTenant: (tenant: any) => void;
    payRent: (payment: any) => void;
    upgradePlan: (plan: PlanOptions) => void;
    enableAutoPay: (tenantId: string) => void;
    cancelAutoPay: (tenantId: string) => void;
    deleteProperty: (propertyId: string) => void;
    deleteTenant: (tenantId: string) => void;
    adminData: any;
    canAddProperty: boolean;
    canAddTenant: boolean;
    hasPlatformFee: boolean;
    isOnlinePaymentsEnabled: boolean;
    toggleOnlinePayments: () => void;
    updateTenantRentStatus: (tenantId: string, rentStatus: "Paid" | "Pending" | "Late") => void;
    isPayoutLinked: boolean;
    setIsPayoutLinked: (val: boolean) => void;
    triggerAutomations: () => Promise<{ sent: number; failed: number }>;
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
    const [properties, setProperties] = useState<any[]>([
        { id: "1", name: "Skyline Apt #12", address: "123 Main St", rent: "₹1,800" },
    ]);
    const [tenants, setTenants] = useState<any[]>([
        { id: "1", name: "John Doe", email: "john@example.com", property: "Skyline Apt #12", autoPay: false, status: "Active", rentAmount: 1800, dueDate: "15", rentStatus: "Paid" },
    ]);
    const [payments, setPayments] = useState<any[]>([
        { id: "1", tenant: "John Doe", property: "Skyline Apt #12", amount: "₹1,800", status: "Paid", date: "Oct 12, 2025" },
    ]);

    const adminData = {
        totalLandlords: 156,
        totalProperties: 843,
        totalTenants: 4200,
        totalPayments: "₹24.5L",
        recentLandlords: [
            { name: "Ananya Sharma", properties: 8, tenants: 24, revenue: "₹1,45,000", status: "Active" },
            { name: "Rajesh Kumar", properties: 3, tenants: 12, revenue: "₹72,000", status: "Active" },
        ],
        recentTransactions: [
            { tenant: "John Doe", landlord: "Ananya Sharma", amount: "₹15,000", status: "Paid", date: "Oct 12" },
        ]
    };

    const addProperty = (prop: any) => setProperties([...properties, { id: Date.now().toString(), ...prop }]);
    const addTenant = (tenant: any) => setTenants([...tenants, { id: Date.now().toString(), autoPay: false, ...tenant }]);
    const payRent = (payment: any) => {
        const grossAmount = parseInt((payment.amount || '0').toString().replace(/[^0-9]/g, ''));
        const netAmount = grossAmount - platformFeeAmount;

        setPayments([{
            id: Date.now().toString(),
            date: new Date().toLocaleDateString(),
            platformFee: platformFeeAmount,
            netAmount: `₹${netAmount.toLocaleString()}`,
            ...payment
        }, ...payments]);
    };
    const upgradePlan = (plan: PlanOptions) => setUserPlan(plan);
    const enableAutoPay = (tenantId: string) => {
        setTenants(tenants.map(t => t.id === tenantId ? { ...t, autoPay: true } : t));
    };
    const cancelAutoPay = (tenantId: string) => {
        setTenants(tenants.map(t => t.id === tenantId ? { ...t, autoPay: false } : t));
    };
    const deleteProperty = (propertyId: string) => setProperties(properties.filter(p => p.id !== propertyId));
    const deleteTenant = (tenantId: string) => setTenants(tenants.filter(t => t.id !== tenantId));

    const toggleOnlinePayments = () => setIsOnlinePaymentsEnabled(prev => !prev);
    
    const triggerAutomations = async () => {
        return new Promise<{ sent: number; failed: number }>(resolve => {
            setTimeout(() => resolve({ sent: 3, failed: 0 }), 1500);
        });
    };

    const updateTenantRentStatus = (tenantId: string, rentStatus: "Paid" | "Pending" | "Late") => {
        setTenants(tenants.map(t => t.id === tenantId ? { ...t, rentStatus } : t));
    };

    // Limits Logic
    const canAddProperty = userPlan === "Free" ? properties.length < 2 : (userPlan === "Pro" ? properties.length < 10 : true);
    const canAddTenant = userPlan === "Free" ? tenants.length < 50 : (userPlan === "Pro" ? tenants.length < 100 : tenants.length < 200);
    const hasPlatformFee = userPlan === "Free" || userPlan === "Pro";
    const platformFeeAmount = userPlan === "Free" ? 29 : (userPlan === "Pro" ? 9 : 0);

    // Razorpay Modal State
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
        <MockContext.Provider value={{ userPlan, properties, tenants, payments, openRazorpay, addProperty, addTenant, payRent, upgradePlan, enableAutoPay, cancelAutoPay, deleteProperty, deleteTenant, adminData, canAddProperty, canAddTenant, hasPlatformFee, isOnlinePaymentsEnabled, toggleOnlinePayments,            updateTenantRentStatus,
            isPayoutLinked,
            setIsPayoutLinked,
            triggerAutomations,
        }}>    {children}

            {/* Fake Razorpay Modal Overlay */}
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
