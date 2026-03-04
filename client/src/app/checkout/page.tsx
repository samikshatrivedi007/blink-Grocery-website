"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import api from "@/lib/api";
import toast from "react-hot-toast";

interface Address {
    _id?: string;
    label: string;
    flat: string;
    street: string;
    city: string;
    pincode: string;
    isDefault?: boolean;
}

const DELIVERY_STEPS = ["Pending", "Confirmed", "Packed", "Out for Delivery", "Delivered"];

export default function CheckoutPage() {
    const router = useRouter();
    const { isLoggedIn, user } = useAuthStore();
    const { items, clearCart, getTotal, getSubtotal, getDiscount, getDeliveryFee } = useCartStore();

    const [addresses, setAddresses] = useState<Address[]>([]);
    const [selectedAddr, setSelectedAddr] = useState<Address | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ label: "Home", flat: "", street: "", city: "", pincode: "" });
    const [payMethod, setPayMethod] = useState<"cod" | "razorpay">("cod");
    const [loading, setLoading] = useState(false);
    const [placed, setPlaced] = useState<string | null>(null);
    const [hydrated, setHydrated] = useState(false);  // ← wait for Zustand rehydration

    // Wait one tick for Zustand persist to rehydrate from localStorage BEFORE checking cart
    useEffect(() => { setHydrated(true); }, []);

    useEffect(() => {
        if (!hydrated) return;  // ← don't run until localStorage is loaded
        if (!isLoggedIn) { router.push("/login"); return; }
        if (items.length === 0 && !placed) { router.push("/"); return; }
        loadAddresses();
    }, [hydrated, isLoggedIn]);

    const loadAddresses = async () => {
        try {
            const res = await api.get("/api/user/addresses");
            setAddresses(res.data || []);
            const def = (res.data || []).find((a: Address) => a.isDefault);
            if (def) setSelectedAddr(def);
        } catch {
            // addresses api may not exist yet, use dummy
        }
    };

    const saveAddress = async () => {
        if (!form.flat || !form.street || !form.city || !form.pincode) { toast.error("Fill all address fields"); return; }
        try {
            const res = await api.post("/api/user/addresses", form);
            const newAddr = res.data.address || form;
            setAddresses((a) => [...a, newAddr]);
            setSelectedAddr(newAddr);
            setShowForm(false);
            toast.success("Address saved!");
        } catch {
            // fallback: just use locally
            const local = { ...form, _id: Date.now().toString() };
            setAddresses((a) => [...a, local]);
            setSelectedAddr(local);
            setShowForm(false);
        }
    };

    const placeOrder = async () => {
        if (!selectedAddr) { toast.error("Please select a delivery address"); return; }
        setLoading(true);
        try {
            const orderData = {
                items: items.map((i) => ({ product: i.productId, quantity: i.quantity, price: i.price })),
                address: selectedAddr,
                totalAmount: getTotal(),
                discount: getDiscount(),
                deliveryFee: getDeliveryFee(),
                paymentMethod: payMethod,
                paymentStatus: payMethod === "cod" ? "pending" : "paid",
            };
            const res = await api.post("/api/orders", orderData);
            setPlaced(res.data._id || res.data.order?._id || "ORD" + Date.now());
            clearCart();
            toast.success("🎉 Order placed successfully!");
        } catch (err: any) {
            toast.error(err.response?.data?.message || "Failed to place order");
        } finally {
            setLoading(false);
        }
    };

    // Order success screen
    if (placed) {
        return (
            <div style={{ minHeight: "100vh", background: "var(--blinkit-light)" }}>
                <Navbar />
                <div style={{ maxWidth: 520, margin: "60px auto", padding: "0 20px", textAlign: "center" }}>
                    <div style={{ fontSize: "5rem", marginBottom: 24 }}>🎉</div>
                    <h1 style={{ fontSize: "1.6rem", fontWeight: 800, color: "var(--blinkit-green)", marginBottom: 12 }}>
                        Order Placed Successfully!
                    </h1>
                    <p style={{ color: "#666", marginBottom: 8 }}>Order ID: <strong>#{placed.slice(-8).toUpperCase()}</strong></p>
                    <div style={{
                        background: "#f0fff4", border: "1px solid #c8e6c9",
                        borderRadius: 16, padding: "20px", margin: "24px 0"
                    }}>
                        <p style={{ fontWeight: 600, color: "var(--blinkit-green)", marginBottom: 4 }}>⚡ Estimated Delivery</p>
                        <p style={{ fontWeight: 800, fontSize: "1.4rem", color: "var(--text-primary)" }}>15 – 30 minutes</p>
                    </div>
                    {/* Progress tracker */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
                        {DELIVERY_STEPS.map((step, i) => (
                            <div key={step} style={{ display: "flex", alignItems: "center", flex: 1 }}>
                                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                                    <div style={{
                                        width: 32, height: 32, borderRadius: "50%",
                                        background: i === 0 ? "var(--blinkit-green)" : "#e0e0e0",
                                        color: i === 0 ? "#fff" : "#999",
                                        display: "flex", alignItems: "center", justifyContent: "center",
                                        fontWeight: 700, fontSize: "0.8rem"
                                    }}>{i === 0 ? "✓" : i + 1}</div>
                                    <span style={{ fontSize: "0.62rem", color: i === 0 ? "var(--blinkit-green)" : "#aaa", marginTop: 4, fontWeight: 600 }}>
                                        {step}
                                    </span>
                                </div>
                                {i < DELIVERY_STEPS.length - 1 && (
                                    <div style={{ flex: 1, height: 2, background: "#e0e0e0", margin: "0 4px", marginBottom: 18 }} />
                                )}
                            </div>
                        ))}
                    </div>
                    <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
                        <button onClick={() => router.push("/orders")} style={{
                            padding: "12px 24px", background: "var(--blinkit-green)",
                            color: "#fff", border: "none", borderRadius: 12,
                            fontWeight: 600, cursor: "pointer", fontFamily: "'Poppins', sans-serif"
                        }}>Track Order</button>
                        <button onClick={() => router.push("/")} style={{
                            padding: "12px 24px", background: "#fff",
                            color: "var(--text-primary)", border: "1px solid var(--blinkit-border)",
                            borderRadius: 12, fontWeight: 600, cursor: "pointer", fontFamily: "'Poppins', sans-serif"
                        }}>Continue Shopping</button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div style={{ minHeight: "100vh", background: "var(--blinkit-light)" }}>
            <Navbar />
            <CartDrawer />
            <main style={{ maxWidth: 1000, margin: "0 auto", padding: "32px 20px" }}>
                <h1 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: 28 }}>Checkout</h1>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 24, alignItems: "start" }}>
                    {/* Left */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        {/* Address */}
                        <div style={{ background: "#fff", borderRadius: 16, padding: "20px", border: "1px solid var(--blinkit-border)" }}>
                            <h2 style={{ fontWeight: 700, marginBottom: 16, fontSize: "1rem" }}>📍 Delivery Address</h2>
                            {addresses.map((addr, i) => (
                                <div key={addr._id || i}
                                    onClick={() => setSelectedAddr(addr)}
                                    style={{
                                        border: `2px solid ${selectedAddr?._id === addr._id || selectedAddr?.flat === addr.flat ? "var(--blinkit-green)" : "var(--blinkit-border)"}`,
                                        borderRadius: 10, padding: "12px 16px", marginBottom: 10, cursor: "pointer",
                                        transition: "border-color 0.2s",
                                        background: selectedAddr?.flat === addr.flat ? "var(--blinkit-green-light)" : "#fff"
                                    }}>
                                    <p style={{ fontWeight: 700, fontSize: "0.85rem" }}>{addr.label}</p>
                                    <p style={{ color: "#666", fontSize: "0.82rem" }}>{addr.flat}, {addr.street}, {addr.city} - {addr.pincode}</p>
                                </div>
                            ))}
                            {!showForm ? (
                                <button onClick={() => setShowForm(true)} style={{
                                    width: "100%", padding: "10px", border: "1.5px dashed var(--blinkit-green)",
                                    borderRadius: 10, background: "none", color: "var(--blinkit-green)",
                                    fontWeight: 600, cursor: "pointer", fontFamily: "'Poppins', sans-serif"
                                }}>+ Add New Address</button>
                            ) : (
                                <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
                                    <div style={{ display: "flex", gap: 8 }}>
                                        {["Home", "Work", "Other"].map((l) => (
                                            <button key={l} onClick={() => setForm(f => ({ ...f, label: l }))} style={{
                                                padding: "6px 14px", border: "1.5px solid",
                                                borderColor: form.label === l ? "var(--blinkit-green)" : "var(--blinkit-border)",
                                                borderRadius: 8, background: form.label === l ? "var(--blinkit-green-light)" : "#fff",
                                                color: form.label === l ? "var(--blinkit-green)" : "#666",
                                                cursor: "pointer", fontWeight: 600, fontFamily: "'Poppins', sans-serif", fontSize: "0.8rem"
                                            }}>{l}</button>
                                        ))}
                                    </div>
                                    {["flat", "street", "city", "pincode"].map((f) => (
                                        <input key={f} placeholder={f.charAt(0).toUpperCase() + f.slice(1)}
                                            value={form[f as keyof typeof form]}
                                            onChange={(e) => setForm(p => ({ ...p, [f]: e.target.value }))}
                                            style={{
                                                padding: "10px 12px", border: "1.5px solid var(--blinkit-border)",
                                                borderRadius: 8, fontFamily: "'Poppins', sans-serif", fontSize: "0.88rem",
                                                outline: "none"
                                            }} />
                                    ))}
                                    <div style={{ display: "flex", gap: 8 }}>
                                        <button onClick={saveAddress} style={{
                                            flex: 1, padding: "10px", background: "var(--blinkit-green)",
                                            color: "#fff", border: "none", borderRadius: 8,
                                            fontWeight: 600, cursor: "pointer", fontFamily: "'Poppins', sans-serif"
                                        }}>Save Address</button>
                                        <button onClick={() => setShowForm(false)} style={{
                                            padding: "10px 16px", border: "1px solid #eee",
                                            borderRadius: 8, background: "#fff", cursor: "pointer", fontFamily: "'Poppins', sans-serif"
                                        }}>Cancel</button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Payment */}
                        <div style={{ background: "#fff", borderRadius: 16, padding: "20px", border: "1px solid var(--blinkit-border)" }}>
                            <h2 style={{ fontWeight: 700, marginBottom: 16, fontSize: "1rem" }}>💳 Payment Method</h2>
                            {[
                                { id: "cod", label: "💵 Cash on Delivery", sub: "Pay when your order arrives" },
                                { id: "razorpay", label: "💳 Pay Online (Razorpay)", sub: "Credit/Debit card, UPI, Netbanking" },
                            ].map(({ id, label, sub }) => (
                                <div key={id} onClick={() => setPayMethod(id as any)} style={{
                                    border: `2px solid ${payMethod === id ? "var(--blinkit-green)" : "var(--blinkit-border)"}`,
                                    borderRadius: 10, padding: "14px 16px", marginBottom: 10, cursor: "pointer",
                                    background: payMethod === id ? "var(--blinkit-green-light)" : "#fff",
                                    transition: "all 0.2s"
                                }}>
                                    <p style={{ fontWeight: 700, fontSize: "0.9rem" }}>{label}</p>
                                    <p style={{ color: "#888", fontSize: "0.78rem" }}>{sub}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right - Order summary */}
                    <div style={{ background: "#fff", borderRadius: 16, padding: "20px", border: "1px solid var(--blinkit-border)", position: "sticky", top: 80 }}>
                        <h3 style={{ fontWeight: 700, marginBottom: 14 }}>Order Summary</h3>
                        <div style={{ maxHeight: 200, overflowY: "auto", marginBottom: 16 }}>
                            {items.map((item) => (
                                <div key={item.productId} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: "0.84rem" }}>
                                    <span>{item.name || item.title} × {item.quantity}</span>
                                    <span style={{ fontWeight: 600 }}>₹{item.price * item.quantity}</span>
                                </div>
                            ))}
                        </div>
                        <hr style={{ border: "none", borderTop: "1px solid #eee", marginBottom: 12 }} />
                        {[
                            { l: "Subtotal", v: `₹${getSubtotal()}` },
                            { l: "Discount", v: `-₹${getDiscount()}`, color: "var(--blinkit-green)" },
                            { l: "Delivery", v: getDeliveryFee() === 0 ? "FREE" : `₹${getDeliveryFee()}`, color: getDeliveryFee() === 0 ? "var(--blinkit-green)" : undefined },
                        ].map(({ l, v, color }) => (
                            <div key={l} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                                <span style={{ fontSize: "0.85rem", color: "#666" }}>{l}</span>
                                <span style={{ fontSize: "0.85rem", fontWeight: 600, color: color || "var(--text-primary)" }}>{v}</span>
                            </div>
                        ))}
                        <hr style={{ border: "none", borderTop: "1px solid #eee", margin: "10px 0" }} />
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
                            <span style={{ fontWeight: 700 }}>Total</span>
                            <span style={{ fontWeight: 800, fontSize: "1.1rem", color: "var(--blinkit-green)" }}>₹{getTotal()}</span>
                        </div>
                        <button onClick={placeOrder} disabled={loading || !selectedAddr} style={{
                            width: "100%", padding: "14px",
                            background: loading || !selectedAddr ? "#ccc" : "var(--blinkit-green)",
                            color: "#fff", border: "none", borderRadius: 12,
                            fontWeight: 700, cursor: loading || !selectedAddr ? "not-allowed" : "pointer",
                            fontFamily: "'Poppins', sans-serif", fontSize: "0.95rem"
                        }}>{loading ? "Placing Order..." : "Place Order →"}</button>
                        {!selectedAddr && <p style={{ fontSize: "0.75rem", color: "#e53935", textAlign: "center", marginTop: 8 }}>Select a delivery address first</p>}
                    </div>
                </div>
            </main>
        </div>
    );
}
