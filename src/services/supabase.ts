import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { Platform } from "react-native";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const supabasePublishableKey =
    process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

const webAuthStorage = {
    getItem: async (key: string) =>
        typeof window === "undefined" ? null : window.localStorage.getItem(key),
    setItem: async (key: string, value: string) => {
        if (typeof window !== "undefined") {
            window.localStorage.setItem(key, value);
        }
    },
    removeItem: async (key: string) => {
        if (typeof window !== "undefined") {
            window.localStorage.removeItem(key);
        }
    },
};

export const supabase =
    isSupabaseConfigured && supabaseUrl && supabasePublishableKey
        ? createClient(supabaseUrl, supabasePublishableKey, {
              auth: {
                  storage: Platform.OS === "web" ? webAuthStorage : AsyncStorage,
                  autoRefreshToken: true,
                  persistSession: true,
                  detectSessionInUrl: Platform.OS === "web",
              },
          })
        : null;
