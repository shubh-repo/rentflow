import { NextResponse } from "next/server";
import Razorpay from "razorpay";

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(req: Request) {
    try {
        const { planId, amount, customerEmail, planName, isLandlordPlan } = await req.json();

        if (!amount || (!planId && !planName)) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // 1. Create a Plan dynamically
        // Note: In a real prod environment, you'd pre-create these in Razorpay Dashboard
        const plan = await razorpay.plans.create({
            period: "monthly",
            interval: 1,
            item: {
                name: planName || `RentFlow ${planId} Plan`,
                amount: amount * 100, // paise
                currency: "INR",
                description: isLandlordPlan ? `RentFlow SaaS Subscription` : `Rent AutoPay for Tenant`
            }
        });

        // 2. Create the Subscription
        const subscription = await razorpay.subscriptions.create({
            plan_id: plan.id,
            customer_notify: 1,
            total_count: 12, // 1 year for landlord plans
            notes: {
                planId: planId,
                isLandlordPlan: isLandlordPlan ? "true" : "false"
            }
        });

        return NextResponse.json({
            subscriptionId: subscription.id,
            planId: plan.id
        });

    } catch (error: any) {
        console.error("Razorpay Error:", error);
        return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
    }
}
