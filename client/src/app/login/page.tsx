"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import toast from "react-hot-toast";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";

export default function LoginPage() {
    const router = useRouter();
    const { login } = useAuthStore();
    const [form, setForm] = useState({ email: "", password: "" });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.email || !form.password) { toast.error("Please fill all fields"); return; }
        setLoading(true);
        try {
            const res = await api.post("/api/auth/login", form);
            login(res.data.user, res.data.token);
            toast.success(`Welcome back, ${res.data.user.name}! 👋`);
            router.push("/");
        } catch (err: any) {
            toast.error(err.response?.data?.message || "Login failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: "100vh", background: "var(--blinkit-light)" }}>
            <Navbar />
            <CartDrawer />
            <div style={{
                display: "flex", alignItems: "center", justifyContent: "center",
                minHeight: "calc(100vh - 64px)", padding: "32px 20px"
            }}>
                <div style={{
                    background: "#fff", borderRadius: 20, padding: "40px 36px",
                    width: "100%", maxWidth: 420,
                    boxShadow: "var(--shadow-lg)", border: "1px solid var(--blinkit-border)"
                }}>
                    {/* Logo */}
                    <div style={{ textAlign: "center", marginBottom: 28 }}>
                        <div style={{ display: "flex", alignItems: "baseline", gap: 3, justifyContent: "center", marginBottom: 6 }}>
                            <span style={{ fontWeight: 800, fontSize: "2rem", color: "var(--blinkit-yellow)", letterSpacing: "-1px" }}>Blink</span>
                        </div>
                        <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>Login to continue shopping</p>
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        {[
                            { label: "Email address", key: "email", type: "email", placeholder: "you@example.com" },
                            { label: "Password", key: "password", type: "password", placeholder: "••••••••" },
                        ].map(({ label, key, type, placeholder }) => (
                            <div key={key}>
                                <label style={{
                                    display: "block", fontSize: "0.82rem", fontWeight: 600,
                                    color: "var(--text-primary)", marginBottom: 6
                                }}>{label}</label>
                                <input
                                    type={type}
                                    placeholder={placeholder}
                                    value={form[key as keyof typeof form]}
                                    onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                                    style={{
                                        width: "100%", padding: "12px 14px",
                                        border: "1.5px solid var(--blinkit-border)",
                                        borderRadius: 10, fontSize: "0.9rem",
                                        fontFamily: "'Poppins', sans-serif",
                                        outline: "none", boxSizing: "border-box",
                                        transition: "border-color 0.2s"
                                    }}
                                    onFocus={e => (e.target.style.borderColor = "var(--blinkit-green)")}
                                    onBlur={e => (e.target.style.borderColor = "var(--blinkit-border)")}
                                />
                            </div>
                        ))}

                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                width: "100%", padding: "14px",
                                background: loading ? "#aaa" : "var(--blinkit-yellow)",
                                border: "none", borderRadius: 12,
                                fontWeight: 700, fontSize: "1rem",
                                cursor: loading ? "not-allowed" : "pointer",
                                fontFamily: "'Poppins', sans-serif",
                                color: "#1a1a1a", marginTop: 4,
                                transition: "background 0.15s"
                            }}
                        >{loading ? "Logging in..." : "Login →"}</button>
                    </form>

                    <p style={{ textAlign: "center", marginTop: 20, fontSize: "0.88rem", color: "var(--text-secondary)" }}>
                        Don&apos;t have an account?{" "}
                        <Link href="/signup" style={{ color: "var(--blinkit-green)", fontWeight: 700, textDecoration: "none" }}>
                            Sign up
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
