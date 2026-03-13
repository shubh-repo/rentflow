import { NextResponse } from "next/server";
import Razorpay from "razorpay";

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export async function POST(req: Request) {
    try {
        const { amount, planName } = await req.json();

        if (!amount || !planName) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // Create a one-time Razorpay Order for SaaS plan billing
        const order = await razorpay.orders.create({
            amount: amount * 100, // amount in paise
            currency: "INR",
            notes: {
                plan: planName,
                type: "saas_subscription",
            },
        });

        return NextResponse.json({
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
        });
    } catch (error: any) {
        console.error("Razorpay create-order error:", error);
        return NextResponse.json(
            { error: error.message || "Internal Server Error" },
            { status: 500 }
        );
    }
}
