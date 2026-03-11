import { NextResponse } from "next/server";
import Razorpay from "razorpay";

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(req: Request) {
    try {
        const { tenantId, amount, customerEmail, customerPhone } = await req.json();

        if (!tenantId || !amount) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // 1. Create a Plan dynamically (or assume standard pre-created plan if amount is fixed)
        // Razorpay requires a Plan before a Subscription. 
        // For SaaS, usually plans are created once, but for custom property rents,
        // we must create a Plan dynamically per tenant's rent amount.
        const plan = await razorpay.plans.create({
            period: "monthly",
            interval: 1,
            item: {
                name: `Rent AutoPay for ${tenantId}`,
                amount: amount * 100, // paise
                currency: "INR",
                description: "Monthly rent auto-deduction"
            }
        });

        // 2. Create the Subscription attached to the new Plan
        const subscription = await razorpay.subscriptions.create({
            plan_id: plan.id,
            customer_notify: 1, // Razorpay sends notification
            total_count: 60, // 5 years mandate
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
