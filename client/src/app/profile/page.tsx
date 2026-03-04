"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import toast from "react-hot-toast";

export default function ProfilePage() {
    const { user, isLoggedIn, logout, updateUser } = useAuthStore();
    const router = useRouter();
    const [form, setForm] = useState({ name: "", phone: "" });
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [orders, setOrders] = useState<any[]>([]);

    useEffect(() => {
        if (!isLoggedIn) { router.push("/login"); return; }
        if (user) setForm({ name: user.name, phone: user.phone || "" });
        api.get("/api/orders").then((r) => setOrders((r.data || []).slice(0, 3))).catch(() => { });
    }, [isLoggedIn, user]);

    const handleSave = async () => {
        setSaving(true);
        try {
            const res = await api.put("/api/auth/profile", form);
            updateUser(res.data.user);
            toast.success("Profile updated!");
            setEditing(false);
        } catch {
            toast.error("Failed to update profile");
        } finally {
            setSaving(false);
        }
    };

    if (!user) return null;

    return (
        <div style={{ minHeight: "100vh", background: "var(--blinkit-light)" }}>
            <Navbar />
            <CartDrawer />
            <main style={{ maxWidth: 800, margin: "0 auto", padding: "32px 20px" }}>
                <h1 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: 28 }}>👤 My Profile</h1>

                {/* Avatar + name card */}
                <div style={{
                    background: "linear-gradient(135deg, var(--blinkit-green) 0%, #186a3b 100%)",
                    borderRadius: 20, padding: "28px 28px", marginBottom: 20,
                    display: "flex", alignItems: "center", gap: 20
                }}>
                    <div style={{
                        width: 72, height: 72, borderRadius: "50%",
                        background: "var(--blinkit-yellow)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontWeight: 800, fontSize: "1.8rem", color: "#333", flexShrink: 0
                    }}>{user.name[0].toUpperCase()}</div>
                    <div>
                        <h2 style={{ color: "#fff", fontWeight: 800, fontSize: "1.2rem", marginBottom: 4 }}>{user.name}</h2>
                        <p style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.88rem" }}>{user.email}</p>
                        {user.phone && <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "0.83rem" }}>{user.phone}</p>}
                    </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                    {/* Personal Info */}
                    <div style={{ background: "#fff", borderRadius: 16, padding: "20px", border: "1px solid var(--blinkit-border)", gridColumn: "1 / -1" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                            <h3 style={{ fontWeight: 700 }}>Personal Information</h3>
                            {!editing ? (
                                <button onClick={() => setEditing(true)} style={{
                                    padding: "6px 16px", border: "1.5px solid var(--blinkit-green)",
                                    borderRadius: 8, color: "var(--blinkit-green)",
                                    background: "none", cursor: "pointer", fontWeight: 600,
                                    fontFamily: "'Poppins', sans-serif", fontSize: "0.83rem"
                                }}>Edit</button>
                            ) : (
                                <div style={{ display: "flex", gap: 8 }}>
                                    <button onClick={handleSave} disabled={saving} style={{
                                        padding: "6px 16px", background: "var(--blinkit-green)",
                                        color: "#fff", border: "none", borderRadius: 8,
                                        cursor: "pointer", fontWeight: 600, fontFamily: "'Poppins', sans-serif", fontSize: "0.83rem"
                                    }}>{saving ? "Saving..." : "Save"}</button>
                                    <button onClick={() => { setEditing(false); setForm({ name: user.name, phone: user.phone || "" }); }} style={{
                                        padding: "6px 12px", border: "1px solid #eee",
                                        borderRadius: 8, background: "#fff", cursor: "pointer", fontFamily: "'Poppins', sans-serif"
                                    }}>Cancel</button>
                                </div>
                            )}
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                            {[
                                { label: "Full Name", key: "name", val: form.name },
                                { label: "Phone", key: "phone", val: form.phone },
                                { label: "Email", key: "_email", val: user.email, readonly: true },
                                { label: "Role", key: "_role", val: user.role, readonly: true },
                            ].map(({ label, key, val, readonly }) => (
                                <div key={key}>
                                    <label style={{ fontSize: "0.78rem", fontWeight: 600, color: "#999", display: "block", marginBottom: 5 }}>{label}</label>
                                    {editing && !readonly ? (
                                        <input
                                            value={val}
                                            onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                                            style={{
                                                width: "100%", padding: "9px 12px",
                                                border: "1.5px solid var(--blinkit-green)",
                                                borderRadius: 8, fontFamily: "'Poppins', sans-serif", fontSize: "0.88rem",
                                                outline: "none", boxSizing: "border-box"
                                            }}
                                        />
                                    ) : (
                                        <p style={{ fontWeight: 600, fontSize: "0.9rem", color: "var(--text-primary)" }}>{val || "—"}</p>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Recent Orders */}
                    <div style={{ background: "#fff", borderRadius: 16, padding: "20px", border: "1px solid var(--blinkit-border)", gridColumn: "1 / -1" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                            <h3 style={{ fontWeight: 700 }}>Recent Orders</h3>
                            <Link href="/orders" style={{ color: "var(--blinkit-green)", fontWeight: 600, fontSize: "0.85rem", textDecoration: "none" }}>
                                View all →
                            </Link>
                        </div>
                        {orders.length === 0 ? (
                            <p style={{ color: "#aaa", fontSize: "0.9rem" }}>No orders yet.</p>
                        ) : orders.map((order) => (
                            <div key={order._id} style={{
                                display: "flex", justifyContent: "space-between",
                                padding: "10px 0", borderBottom: "1px solid #f5f5f5"
                            }}>
                                <div>
                                    <p style={{ fontWeight: 600, fontSize: "0.85rem" }}>#{order._id.slice(-8).toUpperCase()}</p>
                                    <p style={{ fontSize: "0.77rem", color: "#aaa" }}>
                                        {new Date(order.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                                <div style={{ textAlign: "right" }}>
                                    <p style={{ fontWeight: 700, color: "var(--blinkit-green)" }}>₹{order.totalAmount}</p>
                                    <span style={{
                                        background: "#e8f5e9", color: "var(--blinkit-green)",
                                        fontSize: "0.7rem", fontWeight: 700, padding: "2px 8px", borderRadius: 10
                                    }}>{(order.orderStatus || "pending").toUpperCase()}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Logout */}
                <button
                    onClick={() => { logout(); router.push("/"); toast.success("Logged out!"); }}
                    style={{
                        marginTop: 24, width: "100%", padding: "14px",
                        background: "#fff", border: "2px solid #e53935",
                        borderRadius: 12, color: "#e53935",
                        fontWeight: 700, fontSize: "1rem",
                        cursor: "pointer", fontFamily: "'Poppins', sans-serif",
                        transition: "all 0.2s"
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = "#e53935"; e.currentTarget.style.color = "#fff"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "#fff"; e.currentTarget.style.color = "#e53935"; }}
                >🚪  Logout</button>
            </main>
        </div>
    );
}
