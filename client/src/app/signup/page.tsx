"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import toast from "react-hot-toast";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";

export default function SignupPage() {
    const router = useRouter();
    const { login } = useAuthStore();
    const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name || !form.email || !form.password) { toast.error("Please fill all required fields"); return; }
        if (form.password !== form.confirm) { toast.error("Passwords don't match"); return; }
        if (form.password.length < 6) { toast.error("Password must be at least 6 characters"); return; }
        setLoading(true);
        try {
            const res = await api.post("/api/auth/register", {
                name: form.name, email: form.email,
                phone: form.phone, password: form.password
            });
            login(res.data.user, res.data.token);
            toast.success(`Account created! Welcome, ${res.data.user.name}! 🎉`);
            router.push("/");
        } catch (err: any) {
            toast.error(err.response?.data?.message || "Registration failed");
        } finally {
            setLoading(false);
        }
    };

    const fields = [
        { label: "Full Name *", key: "name", type: "text", placeholder: "Samiksha Trivedi" },
        { label: "Email address *", key: "email", type: "email", placeholder: "you@example.com" },
        { label: "Phone number", key: "phone", type: "tel", placeholder: "+91 9876543210" },
        { label: "Password *", key: "password", type: "password", placeholder: "Min. 6 characters" },
        { label: "Confirm Password *", key: "confirm", type: "password", placeholder: "Repeat password" },
    ];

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
                    width: "100%", maxWidth: 440,
                    boxShadow: "var(--shadow-lg)", border: "1px solid var(--blinkit-border)"
                }}>
                    {/* Logo */}
                    <div style={{ textAlign: "center", marginBottom: 28 }}>
                        <div style={{ display: "flex", alignItems: "baseline", gap: 3, justifyContent: "center", marginBottom: 6 }}>
                            <span style={{ fontWeight: 800, fontSize: "2rem", color: "var(--blinkit-yellow)", letterSpacing: "-1px" }}>Blink</span>
                        </div>
                        <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>Create your account</p>
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                        {fields.map(({ label, key, type, placeholder }) => (
                            <div key={key}>
                                <label style={{
                                    display: "block", fontSize: "0.82rem", fontWeight: 600,
                                    color: "var(--text-primary)", marginBottom: 5
                                }}>{label}</label>
                                <input
                                    type={type}
                                    placeholder={placeholder}
                                    value={form[key as keyof typeof form]}
                                    onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                                    style={{
                                        width: "100%", padding: "11px 14px",
                                        border: "1.5px solid var(--blinkit-border)",
                                        borderRadius: 10, fontSize: "0.88rem",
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
                        >{loading ? "Creating account..." : "Create Account →"}</button>
                    </form>

                    <p style={{ textAlign: "center", marginTop: 20, fontSize: "0.88rem", color: "var(--text-secondary)" }}>
                        Already have an account?{" "}
                        <Link href="/login" style={{ color: "var(--blinkit-green)", fontWeight: 700, textDecoration: "none" }}>
                            Login
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
