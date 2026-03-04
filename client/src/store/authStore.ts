"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface AuthUser {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    role: string;
}

interface AuthState {
    user: AuthUser | null;
    token: string | null;
    isLoggedIn: boolean;
    login: (user: AuthUser, token: string) => void;
    logout: () => void;
    updateUser: (user: Partial<AuthUser>) => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            token: null,
            isLoggedIn: false,
            login: (user, token) => {
                if (typeof window !== "undefined") {
                    localStorage.setItem("blinkit_token", token);
                }
                set({ user, token, isLoggedIn: true });
            },
            logout: () => {
                if (typeof window !== "undefined") {
                    localStorage.removeItem("blinkit_token");
                }
                set({ user: null, token: null, isLoggedIn: false });
            },
            updateUser: (updated) =>
                set((s) => ({ user: s.user ? { ...s.user, ...updated } : s.user })),
        }),
        {
            name: "blinkit_auth",
            partialize: (s) => ({ user: s.user, token: s.token, isLoggedIn: s.isLoggedIn }),
        }
    )
);
