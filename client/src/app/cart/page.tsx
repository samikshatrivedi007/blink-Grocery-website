"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import toast from "react-hot-toast";

export default function CartPage() {
    const { items, removeItem, addItem, clearCart, getSubtotal, getDiscount, getDeliveryFee, getTotal } = useCartStore();
    const { isLoggedIn } = useAuthStore();
    const router = useRouter();

    const subtotal = getSubtotal();
    const discount = getDiscount();
    const delivery = getDeliveryFee();
    const total = getTotal();

    const handleCheckout = () => {
        if (!isLoggedIn) { toast.error("Please login to checkout"); router.push("/login"); return; }
        router.push("/checkout");
    };

    return (
        <div style={{ minHeight: "100vh", background: "var(--blinkit-light)" }}>
            <Navbar />
            <CartDrawer />
            <main style={{ maxWidth: 1000, margin: "0 auto", padding: "32px 20px" }}>
                <h1 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: 24 }}>🛒 My Cart</h1>

                {items.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "80px 0" }}>
                        <div style={{ fontSize: "5rem", marginBottom: 20 }}>🛒</div>
                        <h2 style={{ fontWeight: 700, marginBottom: 8, color: "var(--text-primary)" }}>Your cart is empty</h2>
                        <p style={{ color: "#999", marginBottom: 24 }}>Add items to get started</p>
                        <Link href="/" style={{ textDecoration: "none" }}>
                            <button style={{
                                padding: "12px 28px", background: "var(--blinkit-green)",
                                color: "#fff", border: "none", borderRadius: 12,
                                fontWeight: 600, cursor: "pointer", fontFamily: "'Poppins', sans-serif",
                                fontSize: "0.95rem"
                            }}>Browse Products</button>
                        </Link>
                    </div>
                ) : (
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24, alignItems: "start" }}>
                        {/* Items */}
                        <div style={{ background: "#fff", borderRadius: 16, border: "1px solid var(--blinkit-border)", overflow: "hidden" }}>
                            <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--blinkit-border)", display: "flex", justifyContent: "space-between" }}>
                                <h2 style={{ fontWeight: 700, fontSize: "1rem" }}>
                                    {items.reduce((s, i) => s + i.quantity, 0)} items in cart
                                </h2>
                                <button onClick={() => { clearCart(); toast.success("Cart cleared"); }}
                                    style={{ background: "none", border: "1px solid #eee", borderRadius: 8, padding: "4px 12px", color: "#999", cursor: "pointer", fontSize: "0.8rem", fontFamily: "'Poppins', sans-serif" }}>
                                    Clear all
                                </button>
                            </div>
                            {items.map((item) => {
                                const mrp = item.mrp || item.price;
                                return (
                                    <div key={item.productId} style={{
                                        display: "flex", gap: 16, alignItems: "center",
                                        padding: "16px 20px", borderBottom: "1px solid #f5f5f5"
                                    }}>
                                        <div style={{ width: 72, height: 72, borderRadius: 10, overflow: "hidden", background: "var(--blinkit-green-light)", flexShrink: 0 }}>
                                            {item.image
                                                ? <img src={item.image} alt={item.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                                                : <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem" }}>🛒</div>
                                            }
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <p style={{ fontWeight: 600, marginBottom: 4 }}>{item.name || item.title}</p>
                                            <p style={{ fontSize: "0.82rem", color: "#999" }}>
                                                ₹{item.price}
                                                {mrp > item.price && <span style={{ textDecoration: "line-through", marginLeft: 4 }}>₹{mrp}</span>}
                                            </p>
                                        </div>
                                        <div className="qty-stepper">
                                            <button onClick={() => removeItem(item.productId)}>−</button>
                                            <span>{item.quantity}</span>
                                            <button onClick={() => addItem({ ...item })}>+</button>
                                        </div>
                                        <p style={{ fontWeight: 700, minWidth: 60, textAlign: "right" }}>₹{item.price * item.quantity}</p>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Summary */}
                        <div style={{ background: "#fff", borderRadius: 16, border: "1px solid var(--blinkit-border)", padding: "20px", position: "sticky", top: 80 }}>
                            <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: "1rem" }}>Price Details</h3>
                            {[
                                { l: "MRP Total", v: `₹${subtotal}` },
                                { l: "Discount", v: `-₹${discount}`, color: "var(--blinkit-green)" },
                                { l: "Delivery Fee", v: delivery === 0 ? "FREE" : `₹${delivery}`, color: delivery === 0 ? "var(--blinkit-green)" : undefined },
                            ].map(({ l, v, color }) => (
                                <div key={l} style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                                    <span style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}>{l}</span>
                                    <span style={{ fontSize: "0.88rem", fontWeight: 600, color: color || "var(--text-primary)" }}>{v}</span>
                                </div>
                            ))}
                            <hr style={{ border: "none", borderTop: "1px solid #eee", margin: "12px 0" }} />
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
                                <span style={{ fontWeight: 700 }}>Total Payable</span>
                                <span style={{ fontWeight: 800, fontSize: "1.1rem", color: "var(--blinkit-green)" }}>₹{total}</span>
                            </div>
                            {delivery > 0 && (
                                <p style={{ fontSize: "0.75rem", color: "var(--blinkit-green)", marginBottom: 14 }}>
                                    Add ₹{299 - (subtotal - discount)} more for free delivery!
                                </p>
                            )}
                            <button onClick={handleCheckout} style={{
                                width: "100%", padding: "14px",
                                background: "var(--blinkit-green)", color: "#fff",
                                border: "none", borderRadius: 12,
                                fontWeight: 700, fontSize: "0.95rem",
                                cursor: "pointer", fontFamily: "'Poppins', sans-serif"
                            }}>Proceed to Checkout →</button>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
