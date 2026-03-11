import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!; // Note: user signup usually works with anon key, but we might need service roll if we disabled it.

const supabase = createClient(supabaseUrl, supabaseKey);

async function seedAdmin() {
    const email = "admin@rentflow.com";
    const password = "adminpassword123";

    console.log("Seeding Admin Account...");

    const { data, error } = await supabase.auth.signUp({
        email,
        password,
    });

    if (error) {
        console.error("Error creating auth user:", error.message);
        return;
    }

    if (data.user) {
        console.log("Saving Owner Profile for Admin...");
        const { error: dbError } = await supabase
            .from('owners')
            .insert([
                {
                    id: data.user.id,
                    name: "RentFlow Super Admin",
                    email: email,
                    phone: "9999999999",
                }
            ]);

        if (dbError) {
            console.error("Error saving profile:", dbError.message);
        } else {
            console.log(`✅ Admin Account Created Successfully!`);
            console.log(`👤 Username: ${email}`);
            console.log(`🔑 Password: ${password}`);
        }
    }
}

seedAdmin();
