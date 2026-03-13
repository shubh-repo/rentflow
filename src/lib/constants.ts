// ============================================================
// RentFlow — Single Source of Truth for Plan Data
// ============================================================
// Import this in: MockContext, pricing/page, onboarding/plans
// ============================================================

export type PlanId = "Free" | "Pro" | "Premium";

export interface Plan {
    planId: PlanId;
    name: string;
    price: number;           // monthly price in INR
    propertyLimit: number;   // -1 = unlimited
    tenantLimit: number;     // -1 = unlimited
    platformFee: number;     // per-transaction fee in INR
    badge: string | null;
    buttonText: string;
    feeLabel: string;
    features: string[];
    featureObjects?: { text: string; included: boolean }[];
}

export const PLANS: Plan[] = [
    {
        planId: "Free",
        name: "Free",
        price: 0,
        propertyLimit: 2,
        tenantLimit: 50,
        platformFee: 29,
        badge: null,
        buttonText: "Start Free",
        feeLabel: "Optional Online Payments: ₹29 fee/txn",
        features: [
            "2 Properties",
            "50 Tenants",
            "Basic Rent Tracking",
            "Payment Records",
            "Rent Reminders",
            "Basic Dashboard",
        ],
        featureObjects: [
            { text: "2 properties", included: true },
            { text: "50 tenants", included: true },
            { text: "Tenant management", included: true },
            { text: "Rent tracking", included: true },
            { text: "Payment records", included: true },
            { text: "Rent reminders", included: true },
            { text: "Basic dashboard", included: true },
            { text: "Download payment reports", included: false },
        ],
    },
    {
        planId: "Pro",
        name: "Pro",
        price: 99,
        propertyLimit: 10,
        tenantLimit: 100,
        platformFee: 9,
        badge: "Most Popular",
        buttonText: "Get Pro",
        feeLabel: "Optional Online Payments: ₹9 fee/txn",
        features: [
            "10 Properties",
            "100 Tenants",
            "Everything in Free",
            "Download Payment Reports",
            "Improved Dashboard Insights",
            "WhatsApp Reminders",
        ],
        featureObjects: [
            { text: "10 properties", included: true },
            { text: "100 tenants", included: true },
            { text: "Everything in Free", included: true },
            { text: "Download payment reports", included: true },
            { text: "Improved dashboard insights", included: true },
            { text: "Advanced rent analytics", included: false },
        ],
    },
    {
        planId: "Premium",
        name: "Premium",
        price: 199,
        propertyLimit: -1,  // unlimited
        tenantLimit: -1,    // unlimited
        platformFee: 0,
        badge: "Exclusive",
        buttonText: "Get Premium",
        feeLabel: "Optional Online Payments: ₹0 fee/txn",
        features: [
            "Unlimited Properties",
            "Unlimited Tenants",
            "Everything in Pro",
            "Advanced Rent Analytics",
            "Property Income Tracking",
            "Late Payment Alerts",
            "Automations",
            "Manager Accounts",
        ],
        featureObjects: [
            { text: "Unlimited properties", included: true },
            { text: "Unlimited tenants", included: true },
            { text: "Everything in Pro", included: true },
            { text: "Advanced rent analytics", included: true },
            { text: "Property income tracking", included: true },
            { text: "Late payment alerts", included: true },
            { text: "Dedicated account manager", included: false },
            { text: "API access", included: false },
        ],
    },
];

/** Helper: get a plan object by planId */
export const getPlan = (planId: PlanId): Plan =>
    PLANS.find((p) => p.planId === planId) ?? PLANS[0];

/** Helper: check if a property can be added given current count */
export const canUserAddProperty = (planId: PlanId, currentCount: number): boolean => {
    const plan = getPlan(planId);
    return plan.propertyLimit === -1 || currentCount < plan.propertyLimit;
};

/** Helper: check if a tenant can be added given current count */
export const canUserAddTenant = (planId: PlanId, currentCount: number): boolean => {
    const plan = getPlan(planId);
    return plan.tenantLimit === -1 || currentCount < plan.tenantLimit;
};
