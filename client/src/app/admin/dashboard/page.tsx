"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import toast from "react-hot-toast";

interface Product {
    _id: string;
    title: string;
    price: number;
    category?: string;
    stock: number;
    image?: string;
}
interface Stats { totalRevenue: number; orderCount: number; }

export default function AdminDashboard() {
    const { user, isLoggedIn } = useAuthStore();
    const router = useRouter();
    const [token, setToken] = useState("");
    const [loggedIn, setLoggedIn] = useState(false);
    const [creds, setCreds] = useState({ email: "", password: "" });
    const [stats, setStats] = useState<Stats | null>(null);
    const [products, setProducts] = useState<Product[]>([]);
    const [orders, setOrders] = useState<any[]>([]);
    const [tab, setTab] = useState<"stats" | "products" | "orders">("stats");
    const [showAdd, setShowAdd] = useState(false);
    const [form, setForm] = useState({ title: "", price: "", category: "", stock: "", image: "" });

    const adminLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await api.post("/api/admin/login", creds);
            setToken(res.data.token);
            setLoggedIn(true);
            toast.success("Admin access granted!");
        } catch { toast.error("Invalid admin credentials"); }
    };

    const authHeader = { headers: { Authorization: `Bearer ${token}` } };

    useEffect(() => {
        if (!loggedIn) return;
        Promise.all([
            api.get("/api/admin/stats", authHeader).then(r => setStats(r.data)).catch(() => { }),
            api.get("/api/admin/products", authHeader).then(r => setProducts(r.data || [])).catch(() => { }),
            api.get("/api/admin/orders", authHeader).then(r => setOrders(r.data || [])).catch(() => { }),
        ]);
    }, [loggedIn]);

    const handleAdd = async () => {
        if (!form.title || !form.price) { toast.error("Title and price required"); return; }
        try {
            const res = await api.post("/api/admin/products", {
                title: form.title, price: Number(form.price),
                category: form.category, stock: Number(form.stock) || 0, image: form.image
            }, authHeader);
            setProducts(p => [res.data, ...p]);
            setForm({ title: "", price: "", category: "", stock: "", image: "" });
            setShowAdd(false);
            toast.success("Product added!");
        } catch { toast.error("Failed to add product"); }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Delete this product?")) return;
        try {
            await api.delete(`/api/admin/products/${id}`, authHeader);
            setProducts(p => p.filter(pr => pr._id !== id));
            toast.success("Product deleted");
        } catch { toast.error("Delete failed"); }
    };

    const updateStatus = async (orderId: string, status: string) => {
        try {
            await api.put(`/api/orders/${orderId}/update-status`, { orderStatus: status }, authHeader);
            setOrders(o => o.map(ord => ord._id === orderId ? { ...ord, orderStatus: status } : ord));
            toast.success("Status updated");
        } catch { toast.error("Update failed"); }
    };

    if (!loggedIn) return (
        <div style={{ minHeight: "100vh", background: "var(--blinkit-light)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ background: "#fff", borderRadius: 20, padding: "40px 36px", width: "100%", maxWidth: 400, boxShadow: "var(--shadow-lg)" }}>
                <div style={{ textAlign: "center", marginBottom: 28 }}>
                    <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 3, marginBottom: 8 }}>
                        <span style={{ fontWeight: 800, fontSize: "2rem", color: "var(--blinkit-yellow)", letterSpacing: "-1px" }}>Blink</span>
                    </div>
                    <p style={{ color: "#999", fontSize: "0.9rem" }}>🔐 Admin Panel</p>
                </div>
                <form onSubmit={adminLogin} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    {[{ l: "Admin Email", k: "email", t: "email" }, { l: "Password", k: "password", t: "password" }].map(({ l, k, t }) => (
                        <div key={k}>
                            <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 600, marginBottom: 5 }}>{l}</label>
                            <input type={t} placeholder={l} value={creds[k as keyof typeof creds]}
                                onChange={e => setCreds(c => ({ ...c, [k]: e.target.value }))}
                                style={{ width: "100%", padding: "11px 12px", border: "1.5px solid var(--blinkit-border)", borderRadius: 8, fontFamily: "'Poppins', sans-serif", fontSize: "0.88rem", outline: "none", boxSizing: "border-box" }}
                                onFocus={e => (e.target.style.borderColor = "var(--blinkit-green)")}
                                onBlur={e => (e.target.style.borderColor = "var(--blinkit-border)")}
                            />
                        </div>
                    ))}
                    <button type="submit" style={{ padding: "13px", background: "var(--blinkit-yellow)", border: "none", borderRadius: 10, fontWeight: 700, cursor: "pointer", fontFamily: "'Poppins', sans-serif", fontSize: "0.95rem" }}>
                        Login as Admin →
                    </button>
                </form>
                <Link href="/" style={{ display: "block", textAlign: "center", marginTop: 16, color: "var(--blinkit-green)", fontSize: "0.85rem", textDecoration: "none" }}>← Back to Store</Link>
            </div>
        </div>
    );

    return (
        <div style={{ minHeight: "100vh", background: "#f5f5f5" }}>
            {/* Admin Navbar */}
            <div style={{ background: "#1a1a1a", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 60 }}>
                <span style={{ fontWeight: 800, fontSize: "1.3rem", color: "var(--blinkit-yellow)", letterSpacing: "-1px" }}>Blink</span>
                <span style={{ color: "#888", fontSize: "0.85rem", marginLeft: 6 }}>Admin</span>
                <div style={{ display: "flex", gap: 8 }}>
                    {(["stats", "products", "orders"] as const).map((t) => (
                        <button key={t} onClick={() => setTab(t)} style={{
                            padding: "6px 16px", borderRadius: 8, border: "none", cursor: "pointer",
                            background: tab === t ? "var(--blinkit-yellow)" : "rgba(255,255,255,0.1)",
                            color: tab === t ? "#1a1a1a" : "#aaa",
                            fontWeight: 600, fontFamily: "'Poppins', sans-serif", fontSize: "0.82rem",
                            textTransform: "capitalize"
                        }}>{t}</button>
                    ))}
                    <Link href="/"><button style={{ padding: "6px 14px", background: "rgba(255,255,255,0.1)", border: "none", borderRadius: 8, color: "#aaa", cursor: "pointer", fontFamily: "'Poppins', sans-serif", fontSize: "0.82rem" }}>← Store</button></Link>
                </div>
            </div>

            <main style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 20px" }}>
                {/* Stats tab */}
                {tab === "stats" && (
                    <div>
                        <h2 style={{ fontWeight: 700, marginBottom: 20 }}>📊 Dashboard Overview</h2>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 28 }}>
                            {[
                                { label: "Total Revenue", val: `₹${stats?.totalRevenue || 0}`, color: "var(--blinkit-green)", emoji: "💰" },
                                { label: "Total Orders", val: stats?.orderCount || 0, color: "#1565c0", emoji: "📦" },
                                { label: "Products Listed", val: products.length, color: "#e65100", emoji: "🛍️" },
                            ].map(({ label, val, color, emoji }) => (
                                <div key={label} style={{ background: "#fff", borderRadius: 16, padding: "20px 24px", border: "1px solid var(--blinkit-border)" }}>
                                    <span style={{ fontSize: "2rem" }}>{emoji}</span>
                                    <p style={{ color: "#999", fontSize: "0.82rem", marginTop: 8 }}>{label}</p>
                                    <p style={{ fontWeight: 800, fontSize: "1.6rem", color }}>{val}</p>
                                </div>
                            ))}
                        </div>
                        <p style={{ color: "#999", fontSize: "0.85rem" }}>Use the tabs above to manage Products and Orders.</p>
                    </div>
                )}

                {/* Products tab */}
                {tab === "products" && (
                    <div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                            <h2 style={{ fontWeight: 700 }}>🛍️ Products ({products.length})</h2>
                            <button onClick={() => setShowAdd(!showAdd)} style={{
                                padding: "10px 20px", background: "var(--blinkit-green)", color: "#fff",
                                border: "none", borderRadius: 10, fontWeight: 700, cursor: "pointer",
                                fontFamily: "'Poppins', sans-serif"
                            }}>+ Add Product</button>
                        </div>

                        {showAdd && (
                            <div style={{ background: "#fff", borderRadius: 16, padding: "20px", marginBottom: 20, border: "1px solid var(--blinkit-border)" }}>
                                <h3 style={{ fontWeight: 700, marginBottom: 14 }}>Add New Product</h3>
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                                    {[
                                        { key: "title", ph: "Product Title *" }, { key: "price", ph: "Price (₹) *" },
                                        { key: "category", ph: "Category" }, { key: "stock", ph: "Stock quantity" },
                                        { key: "image", ph: "Image URL" },
                                    ].map(({ key, ph }) => (
                                        <input key={key} placeholder={ph} value={form[key as keyof typeof form]}
                                            onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                                            style={{ padding: "10px 12px", border: "1.5px solid var(--blinkit-border)", borderRadius: 8, fontFamily: "'Poppins', sans-serif", fontSize: "0.88rem", outline: "none" }}
                                        />
                                    ))}
                                </div>
                                <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
                                    <button onClick={handleAdd} style={{ padding: "10px 24px", background: "var(--blinkit-green)", color: "#fff", border: "none", borderRadius: 8, fontWeight: 600, cursor: "pointer", fontFamily: "'Poppins', sans-serif" }}>Add Product</button>
                                    <button onClick={() => setShowAdd(false)} style={{ padding: "10px 16px", border: "1px solid #eee", borderRadius: 8, background: "#fff", cursor: "pointer", fontFamily: "'Poppins', sans-serif" }}>Cancel</button>
                                </div>
                            </div>
                        )}

                        <div style={{ background: "#fff", borderRadius: 16, border: "1px solid var(--blinkit-border)", overflow: "hidden" }}>
                            <table style={{ width: "100%", borderCollapse: "collapse" }}>
                                <thead>
                                    <tr style={{ background: "#f9f9f9" }}>
                                        {["Product", "Category", "Price", "Stock", "Action"].map(h => (
                                            <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontWeight: 700, fontSize: "0.82rem", color: "#666", borderBottom: "1px solid var(--blinkit-border)" }}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {products.map((p) => (
                                        <tr key={p._id} style={{ borderBottom: "1px solid #f5f5f5" }}>
                                            <td style={{ padding: "12px 16px" }}>
                                                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                                    <div style={{ width: 40, height: 40, borderRadius: 8, overflow: "hidden", background: "var(--blinkit-green-light)", flexShrink: 0 }}>
                                                        {p.image ? <img src={p.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span style={{ fontSize: "1.2rem", display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}>🛒</span>}
                                                    </div>
                                                    <span style={{ fontWeight: 600, fontSize: "0.88rem" }}>{p.title}</span>
                                                </div>
                                            </td>
                                            <td style={{ padding: "12px 16px", fontSize: "0.85rem", color: "#666" }}>{p.category || "—"}</td>
                                            <td style={{ padding: "12px 16px", fontWeight: 700, color: "var(--blinkit-green)" }}>₹{p.price}</td>
                                            <td style={{ padding: "12px 16px", fontSize: "0.85rem" }}>
                                                <span style={{
                                                    background: p.stock > 10 ? "#e8f5e9" : p.stock > 0 ? "#fff3e0" : "#ffebee",
                                                    color: p.stock > 10 ? "#2e7d32" : p.stock > 0 ? "#e65100" : "#c62828",
                                                    padding: "3px 10px", borderRadius: 10, fontWeight: 700, fontSize: "0.78rem"
                                                }}>{p.stock > 0 ? p.stock : "Out"}</span>
                                            </td>
                                            <td style={{ padding: "12px 16px" }}>
                                                <button onClick={() => handleDelete(p._id)} style={{
                                                    padding: "5px 14px", background: "#ffebee", color: "#c62828",
                                                    border: "none", borderRadius: 6, cursor: "pointer",
                                                    fontWeight: 600, fontSize: "0.78rem", fontFamily: "'Poppins', sans-serif"
                                                }}>Delete</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Orders tab */}
                {tab === "orders" && (
                    <div>
                        <h2 style={{ fontWeight: 700, marginBottom: 20 }}>📦 All Orders ({orders.length})</h2>
                        <div style={{ background: "#fff", borderRadius: 16, border: "1px solid var(--blinkit-border)", overflow: "hidden" }}>
                            <table style={{ width: "100%", borderCollapse: "collapse" }}>
                                <thead>
                                    <tr style={{ background: "#f9f9f9" }}>
                                        {["Order ID", "Amount", "Payment", "Status", "Date", "Update"].map(h => (
                                            <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontWeight: 700, fontSize: "0.82rem", color: "#666", borderBottom: "1px solid var(--blinkit-border)" }}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {orders.map((o) => (
                                        <tr key={o._id} style={{ borderBottom: "1px solid #f5f5f5" }}>
                                            <td style={{ padding: "12px 16px", fontWeight: 600, fontSize: "0.85rem" }}>#{o._id.slice(-8).toUpperCase()}</td>
                                            <td style={{ padding: "12px 16px", fontWeight: 700, color: "var(--blinkit-green)" }}>₹{o.totalAmount}</td>
                                            <td style={{ padding: "12px 16px", fontSize: "0.82rem", color: "#666" }}>{o.paymentMethod || "COD"}</td>
                                            <td style={{ padding: "12px 16px" }}>
                                                <span style={{ background: "#f0f0f0", padding: "3px 10px", borderRadius: 10, fontSize: "0.75rem", fontWeight: 700 }}>
                                                    {(o.orderStatus || "pending").replace(/_/g, " ")}
                                                </span>
                                            </td>
                                            <td style={{ padding: "12px 16px", fontSize: "0.8rem", color: "#aaa" }}>
                                                {new Date(o.createdAt).toLocaleDateString()}
                                            </td>
                                            <td style={{ padding: "12px 16px" }}>
                                                <select
                                                    defaultValue={o.orderStatus || "pending"}
                                                    onChange={(e) => updateStatus(o._id, e.target.value)}
                                                    style={{ padding: "5px 8px", borderRadius: 6, border: "1px solid var(--blinkit-border)", fontFamily: "'Poppins', sans-serif", fontSize: "0.8rem", cursor: "pointer" }}
                                                >
                                                    {["pending", "confirmed", "packed", "out_for_delivery", "delivered"].map(s => (
                                                        <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
                                                    ))}
                                                </select>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {orders.length === 0 && <p style={{ textAlign: "center", padding: "40px", color: "#aaa" }}>No orders yet</p>}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
