import { NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";

// Initialize Supabase Admin client for Webhooks
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = createClient(supabaseUrl, supabaseServiceKey);

export async function POST(req: Request) {
    try {
        const body = await req.text();
        const signature = req.headers.get("x-razorpay-signature");

        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET || "")
            .update(body)
            .digest("hex");

        if (expectedSignature !== signature) {
            return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
        }

        const event = JSON.parse(body);

        if (event.event === "payment.captured" || event.event === "subscription.charged") {
            const paymentData = event.payload.payment.entity;
            const subscriptionId = paymentData.subscription_id;

            // Find tenant with this subscription ID using Supabase
            const { data: tenants, error: fetchError } = await supabase
                .from("tenants")
                .select("*")
                .eq("razorpay_subscription_id", subscriptionId)
                .limit(1);

            if (!fetchError && tenants && tenants.length > 0) {
                const tenant = tenants[0];

                // Log payment in Supabase
                await supabase.from("payments").insert([{
                    tenant_id: tenant.id,
                    owner_id: tenant.owner_id,
                    property_id: tenant.propertyId,
                    property_name: tenant.propertyName,
                    tenant_name: tenant.name,
                    amount: paymentData.amount / 100,
                    status: "success",
                    payment_date: new Date().toISOString(),
                    razorpay_payment_id: paymentData.id
                }]);

                // Trigger internal email logic here (or via separate /api/email route)
                const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
                await fetch(`${baseUrl}/api/email`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        to: tenant.email,
                        subject: "Rent Payment Successful",
                        html: `<p>Hi ${tenant.name},</p><p>Your rent of ₹${paymentData.amount / 100} for ${tenant.propertyName} was successfully processed via AutoPay.</p>`
                    })
                }).catch(e => console.error("Failed to send email", e));
            }
        }

        return NextResponse.json({ status: "ok" });
    } catch (error: any) {
        console.error("Webhook Error:", error);
        return NextResponse.json({ error: "Webhook Error" }, { status: 500 });
    }
}
