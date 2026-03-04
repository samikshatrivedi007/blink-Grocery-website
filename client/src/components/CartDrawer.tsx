"use client";
import Link from "next/link";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function CartDrawer() {
    const { items, isOpen, closeCart, removeItem, addItem, clearCart, getSubtotal, getDiscount, getDeliveryFee, getTotal } = useCartStore();
    const { isLoggedIn } = useAuthStore();
    const router = useRouter();

    // Prevent background scroll when open
    useEffect(() => {
        document.body.style.overflow = isOpen ? "hidden" : "";
        return () => { document.body.style.overflow = ""; };
    }, [isOpen]);

    if (!isOpen) return null;

    const subtotal = getSubtotal();
    const discount = getDiscount();
    const delivery = getDeliveryFee();
    const total = getTotal();
    const itemCount = items.reduce((s, i) => s + i.quantity, 0);

    const handleCheckout = () => {
        if (!isLoggedIn) {
            toast.error("Please login to checkout");
            closeCart();
            router.push("/login");
            return;
        }
        closeCart();
        router.push("/checkout");
    };

    return (
        <>
            {/* Backdrop */}
            <div
                onClick={closeCart}
                style={{
                    position: "fixed", inset: 0,
                    background: "rgba(0,0,0,0.45)",
                    zIndex: 998
                }}
                className="fade-in"
            />

            {/* Drawer */}
            <div style={{
                position: "fixed", top: 0, right: 0, bottom: 0,
                width: "min(420px, 100vw)",
                background: "#fff", zIndex: 999,
                display: "flex", flexDirection: "column",
                boxShadow: "-8px 0 32px rgba(0,0,0,0.15)"
            }} className="slide-in-right">

                {/* Header */}
                <div style={{
                    padding: "18px 20px",
                    borderBottom: "1px solid var(--blinkit-border)",
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    background: "var(--blinkit-green)"
                }}>
                    <div>
                        <h2 style={{ color: "#fff", fontWeight: 700, fontSize: "1.05rem", margin: 0 }}>
                            🛒 My Cart
                        </h2>
                        <p style={{ color: "rgba(255,255,255,0.8)", fontSize: "0.78rem", margin: 0 }}>
                            {itemCount} item{itemCount !== 1 ? "s" : ""}
                        </p>
                    </div>
                    <button
                        onClick={closeCart}
                        style={{
                            background: "rgba(255,255,255,0.2)", border: "none",
                            borderRadius: "50%", width: 34, height: 34,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            cursor: "pointer", color: "#fff", fontSize: "1.1rem", fontWeight: 700
                        }}
                    >✕</button>
                </div>

                {/* Delivery badges */}
                <div style={{
                    display: "flex", gap: 8, padding: "10px 20px",
                    background: "#f0fff4", borderBottom: "1px solid #c8e6c9"
                }}>
                    <span style={{
                        background: "var(--blinkit-green)", color: "#fff",
                        fontSize: "0.72rem", fontWeight: 700, padding: "3px 10px", borderRadius: 20
                    }}>⚡ 15 min delivery</span>
                    {delivery === 0 && (
                        <span style={{
                            background: "#fff3e0", color: "#e65100",
                            fontSize: "0.72rem", fontWeight: 700, padding: "3px 10px", borderRadius: 20
                        }}>🎉 Free Delivery</span>
                    )}
                </div>

                {/* Items */}
                <div style={{ flex: 1, overflowY: "auto", padding: "12px 20px" }}>
                    {items.length === 0 ? (
                        <div style={{
                            display: "flex", flexDirection: "column", alignItems: "center",
                            justifyContent: "center", height: "100%", gap: 20, paddingTop: 60
                        }}>
                            <span style={{ fontSize: "5rem" }}>🛒</span>
                            <p style={{ color: "#999", fontWeight: 500, fontSize: "1rem" }}>
                                Your cart is empty
                            </p>
                            <button
                                onClick={closeCart}
                                style={{
                                    padding: "12px 28px", background: "var(--blinkit-green)",
                                    color: "#fff", border: "none", borderRadius: 10,
                                    fontWeight: 600, cursor: "pointer", fontFamily: "'Poppins', sans-serif"
                                }}
                            >Start Shopping</button>
                        </div>
                    ) : (
                        <>
                            {items.map((item) => {
                                const mrp = item.mrp || item.price;
                                return (
                                    <div key={item.productId} style={{
                                        display: "flex", gap: 12, alignItems: "center",
                                        padding: "12px 0",
                                        borderBottom: "1px solid var(--blinkit-border)"
                                    }}>
                                        {/* Image */}
                                        <div style={{
                                            width: 64, height: 64, borderRadius: 10, overflow: "hidden",
                                            background: "var(--blinkit-green-light)", flexShrink: 0,
                                            display: "flex", alignItems: "center", justifyContent: "center"
                                        }}>
                                            {item.image ? (
                                                <img src={item.image} alt={item.name || item.title}
                                                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                                />
                                            ) : <span style={{ fontSize: "1.8rem" }}>🛒</span>}
                                        </div>

                                        {/* Info */}
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <p style={{
                                                fontWeight: 600, fontSize: "0.85rem",
                                                color: "var(--text-primary)", marginBottom: 2,
                                                whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis"
                                            }}>{item.name || item.title}</p>
                                            <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                                                ₹{item.price}
                                                {mrp > item.price && (
                                                    <span style={{ textDecoration: "line-through", marginLeft: 4, color: "#bbb" }}>₹{mrp}</span>
                                                )}
                                            </p>
                                        </div>

                                        {/* Stepper */}
                                        <div className="qty-stepper" style={{ flexShrink: 0 }}>
                                            <button onClick={() => removeItem(item.productId)}>−</button>
                                            <span>{item.quantity}</span>
                                            <button onClick={() => addItem({ ...item })}>+</button>
                                        </div>

                                        {/* Line total */}
                                        <p style={{
                                            fontWeight: 700, fontSize: "0.9rem",
                                            color: "var(--text-primary)", flexShrink: 0, minWidth: 48, textAlign: "right"
                                        }}>₹{item.price * item.quantity}</p>
                                    </div>
                                );
                            })}

                            {/* Clear cart */}
                            <button
                                onClick={() => { clearCart(); toast.success("Cart cleared"); }}
                                style={{
                                    marginTop: 12, background: "none", border: "1px solid #eee",
                                    borderRadius: 8, padding: "6px 14px", fontSize: "0.8rem",
                                    color: "#999", cursor: "pointer", fontFamily: "'Poppins', sans-serif"
                                }}
                            >Clear cart</button>
                        </>
                    )}
                </div>

                {/* Price Summary + CTA */}
                {items.length > 0 && (
                    <div style={{
                        borderTop: "1px solid var(--blinkit-border)",
                        padding: "16px 20px", background: "#fafafa"
                    }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 14 }}>
                            {[
                                { label: "MRP Total", val: `₹${subtotal}` },
                                { label: "Product Discount", val: `−₹${discount}`, color: "var(--blinkit-green)" },
                                { label: "Delivery Fee", val: delivery === 0 ? "FREE" : `₹${delivery}`, color: delivery === 0 ? "var(--blinkit-green)" : undefined },
                            ].map(({ label, val, color }) => (
                                <div key={label} style={{ display: "flex", justifyContent: "space-between" }}>
                                    <span style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>{label}</span>
                                    <span style={{ fontSize: "0.84rem", fontWeight: 600, color: color || "var(--text-primary)" }}>{val}</span>
                                </div>
                            ))}
                            <hr style={{ border: "none", borderTop: "1px solid #eee", margin: "4px 0" }} />
                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                                <span style={{ fontWeight: 700, fontSize: "0.95rem" }}>Total Payable</span>
                                <span style={{ fontWeight: 800, fontSize: "1.05rem", color: "var(--blinkit-green)" }}>₹{total}</span>
                            </div>
                        </div>

                        {delivery < 29 && subtotal > 0 && (
                            <p style={{
                                fontSize: "0.75rem", color: "var(--blinkit-green)",
                                marginBottom: 10, fontWeight: 500
                            }}>
                                🎉 Add items worth ₹{299 - (subtotal - discount)} more for free delivery!
                            </p>
                        )}

                        <button
                            onClick={handleCheckout}
                            style={{
                                width: "100%", padding: "14px",
                                background: "var(--blinkit-green)", color: "#fff",
                                border: "none", borderRadius: 12, fontWeight: 700, fontSize: "1rem",
                                cursor: "pointer", fontFamily: "'Poppins', sans-serif",
                                transition: "opacity 0.15s"
                            }}
                        >Proceed to Checkout →</button>
                    </div>
                )}
            </div>
        </>
    );
}
