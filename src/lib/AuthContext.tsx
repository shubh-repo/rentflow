"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";

interface AuthContextType {
    user: User | null;
    isAdmin: boolean;
    loading: boolean;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({ user: null, isAdmin: false, loading: true, logout: async () => { } });

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);

    // Safely check admin status — with timeout guard so a slow/missing DB never hangs auth
    const checkAdminStatus = async (uid: string, email?: string): Promise<boolean> => {
        // Fast-path for known admin email
        if (email === 'scn1155@gmail.com') return true;

        try {
            const timeoutPromise = new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 3000));
            const dbPromise = supabase
                .from('profiles')
                .select('is_admin')
                .eq('id', uid)
                .maybeSingle()
                .then(({ data }) => !!data?.is_admin);

            return await Promise.race([dbPromise, timeoutPromise]);
        } catch {
            return false;
        }
    };

    useEffect(() => {
        let mounted = true;

        const initializeAuth = async () => {
            try {
                const { data: { user: u } } = await supabase.auth.getUser();
                if (!mounted) return;

                setUser(u ?? null);
                if (u) {
                    const adminStatus = await checkAdminStatus(u.id, u.email);
                    if (mounted) setIsAdmin(adminStatus);
                }
            } catch (err) {
                console.error("AuthContext: Error getting initial user:", err);
            } finally {
                if (mounted) setLoading(false);
            }
        };

        initializeAuth();

        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (event, session) => {
                if (event === 'INITIAL_SESSION') return;
                if (!mounted) return;

                try {
                    const u = session?.user ?? null;
                    setUser(u);
                    if (u) {
                        const adminStatus = await checkAdminStatus(u.id, u.email);
                        if (mounted) setIsAdmin(adminStatus);
                    } else {
                        if (mounted) setIsAdmin(false);
                    }
                } catch (err) {
                    console.error("AuthContext: Error in auth state change:", err);
                } finally {
                    if (mounted) setLoading(false);
                }
            }
        );

        return () => {
            mounted = false;
            subscription.unsubscribe();
        };
    }, []);

    const logout = async () => {
        try {
            setLoading(true);
            await supabase.auth.signOut();
        } catch (error) {
            console.error("Logout error:", error);
        } finally {
            setLoading(false);
            if (typeof window !== 'undefined') {
                window.location.href = '/auth/login';
            }
        }
    };

    return (
        <AuthContext.Provider value={{ user, isAdmin, loading, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
