"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";

interface OrderItem {
    product: string | { title?: string; name?: string; price: number };
    quantity: number;
    price: number;
}
interface Order {
    _id: string;
    items: OrderItem[];
    totalAmount: number;
    orderStatus: string;
    paymentMethod: string;
    createdAt: string;
    address?: { city?: string; pincode?: string };
}

const STATUS_COLORS: Record<string, { bg: string; color: string }> = {
    pending: { bg: "#fff3e0", color: "#e65100" },
    confirmed: { bg: "#e3f2fd", color: "#1565c0" },
    packed: { bg: "#ede7f6", color: "#4527a0" },
    out_for_delivery: { bg: "#e8f5e9", color: "#1b5e20" },
    delivered: { bg: "#f1f8e9", color: "#33691e" },
};

export default function OrdersPage() {
    const { isLoggedIn } = useAuthStore();
    const router = useRouter();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isLoggedIn) { router.push("/login"); return; }
        api.get("/api/orders")
            .then((res) => { setOrders(Array.isArray(res.data) ? res.data : []); setLoading(false); })
            .catch(() => setLoading(false));
    }, [isLoggedIn]);

    const STEPS = ["pending", "confirmed", "packed", "out_for_delivery", "delivered"];

    return (
        <div style={{ minHeight: "100vh", background: "var(--blinkit-light)" }}>
            <Navbar />
            <CartDrawer />
            <main style={{ maxWidth: 800, margin: "0 auto", padding: "32px 20px" }}>
                <h1 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: 24 }}>📦 My Orders</h1>

                {loading ? <p style={{ textAlign: "center", color: "#aaa" }}>Loading orders...</p> : null}

                {!loading && orders.length === 0 && (
                    <div style={{ textAlign: "center", padding: "80px 0" }}>
                        <div style={{ fontSize: "4rem", marginBottom: 16 }}>📦</div>
                        <h2 style={{ fontWeight: 700, marginBottom: 8 }}>No orders yet</h2>
                        <Link href="/" style={{ textDecoration: "none" }}>
                            <button style={{
                                marginTop: 12, padding: "12px 28px", background: "var(--blinkit-green)",
                                color: "#fff", border: "none", borderRadius: 12,
                                fontWeight: 600, cursor: "pointer", fontFamily: "'Poppins', sans-serif"
                            }}>Start Shopping</button>
                        </Link>
                    </div>
                )}

                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    {orders.map((order) => {
                        const status = order.orderStatus || "pending";
                        const sc = STATUS_COLORS[status] || STATUS_COLORS.pending;
                        const stepIdx = STEPS.indexOf(status);
                        return (
                            <div key={order._id} style={{
                                background: "#fff", borderRadius: 16,
                                border: "1px solid var(--blinkit-border)", overflow: "hidden"
                            }}>
                                {/* Header */}
                                <div style={{
                                    padding: "14px 20px", borderBottom: "1px solid var(--blinkit-border)",
                                    display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8
                                }}>
                                    <div>
                                        <p style={{ fontWeight: 700, fontSize: "0.9rem" }}>Order #{order._id.slice(-8).toUpperCase()}</p>
                                        <p style={{ color: "#999", fontSize: "0.78rem" }}>
                                            {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                            {order.address?.city && ` · ${order.address.city}`}
                                        </p>
                                    </div>
                                    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                                        <span style={{
                                            background: sc.bg, color: sc.color,
                                            fontSize: "0.75rem", fontWeight: 700,
                                            padding: "4px 12px", borderRadius: 20
                                        }}>{status.replace(/_/g, " ").toUpperCase()}</span>
                                        <span style={{ fontWeight: 800, color: "var(--blinkit-green)", fontSize: "1rem" }}>₹{order.totalAmount}</span>
                                    </div>
                                </div>

                                {/* Items */}
                                <div style={{ padding: "12px 20px" }}>
                                    {order.items.slice(0, 3).map((item, i) => {
                                        const productName =
                                            typeof item.product === "object"
                                                ? item.product.title || item.product.name || "Product"
                                                : "Product";
                                        return (
                                            <p key={i} style={{ fontSize: "0.84rem", color: "#666", marginBottom: 2 }}>
                                                {productName} × {item.quantity} — ₹{item.price * item.quantity}
                                            </p>
                                        );
                                    })}
                                    {order.items.length > 3 && (
                                        <p style={{ fontSize: "0.8rem", color: "#aaa" }}>+{order.items.length - 3} more items</p>
                                    )}
                                </div>

                                {/* Progress bar */}
                                <div style={{ padding: "0 20px 16px" }}>
                                    <div style={{ display: "flex", alignItems: "center" }}>
                                        {STEPS.map((step, i) => (
                                            <div key={step} style={{ display: "flex", alignItems: "center", flex: 1 }}>
                                                <div style={{
                                                    width: 24, height: 24, borderRadius: "50%", flexShrink: 0,
                                                    background: i <= stepIdx ? "var(--blinkit-green)" : "#e0e0e0",
                                                    display: "flex", alignItems: "center", justifyContent: "center",
                                                    color: "#fff", fontSize: "0.65rem", fontWeight: 700
                                                }}>{i <= stepIdx ? "✓" : i + 1}</div>
                                                {i < STEPS.length - 1 && (
                                                    <div style={{ flex: 1, height: 2, background: i < stepIdx ? "var(--blinkit-green)" : "#e0e0e0" }} />
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
                                        {["Pending", "Confirmed", "Packed", "Delivery", "Done"].map((l, i) => (
                                            <span key={l} style={{ fontSize: "0.6rem", color: i <= stepIdx ? "var(--blinkit-green)" : "#bbb", fontWeight: 600, flex: 1, textAlign: "center" }}>{l}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </main>
        </div>
    );
}
