import type { Session, User } from "@supabase/supabase-js";
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/src/services/supabase";

type AuthContextValue = {
    user: User | null;
    isLoading: boolean;
    isConfigured: boolean;
    error: string | null;
    signIn: (email: string, password: string) => Promise<void>;
    signUp: (email: string, password: string) => Promise<boolean>;
    signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function getClient() {
    if (!supabase) {
        throw new Error(
            "La autenticación no está configurada. Agrega la URL y la clave pública de Supabase.",
        );
    }

    return supabase;
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const client = supabase;
        if (!client) {
            setIsLoading(false);
            return;
        }

        let isActive = true;
        const { data: { subscription } } = client.auth.onAuthStateChange(
            (_event, session: Session | null) => {
                if (!isActive) return;
                setUser(session?.user ?? null);
                setError(null);
                setIsLoading(false);
            },
        );

        client.auth
            .getSession()
            .then(({ data, error: sessionError }) => {
                if (!isActive) return;
                if (sessionError) {
                    setError(sessionError.message);
                } else {
                    setUser(data.session?.user ?? null);
                }
                setIsLoading(false);
            })
            .catch((sessionError: unknown) => {
                if (!isActive) return;
                setError(
                    sessionError instanceof Error
                        ? sessionError.message
                        : "No se pudo recuperar la sesión.",
                );
                setIsLoading(false);
            });

        return () => {
            isActive = false;
            subscription.unsubscribe();
        };
    }, []);

    const value = useMemo<AuthContextValue>(
        () => ({
            user,
            isLoading,
            isConfigured: isSupabaseConfigured,
            error,
            signIn: async (email, password) => {
                const { error: signInError } = await getClient().auth.signInWithPassword({
                    email,
                    password,
                });
                if (signInError) throw signInError;
            },
            signUp: async (email, password) => {
                const { data, error: signUpError } = await getClient().auth.signUp({
                    email,
                    password,
                });
                if (signUpError) throw signUpError;
                return Boolean(data.session);
            },
            signOut: async () => {
                const { error: signOutError } = await getClient().auth.signOut();
                if (signOutError) throw signOutError;
            },
        }),
        [error, isLoading, user],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth debe usarse dentro de AuthProvider.");
    }

    return context;
}
