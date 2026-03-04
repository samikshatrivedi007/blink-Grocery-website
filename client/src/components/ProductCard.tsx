"use client";
import { useCartStore, CartItem } from "@/store/cartStore";
import toast from "react-hot-toast";

interface Product {
    _id: string;
    title: string;
    name?: string;
    price: number;
    mrp?: number;
    image?: string;
    category?: string;
    stock: number;
}

export default function ProductCard({ product }: { product: Product }) {
    const { items, addItem, removeItem, updateQty } = useCartStore();
    const cartItem = items.find((i) => i.productId === product._id);
    const qty = cartItem?.quantity ?? 0;

    const displayName = product.name || product.title;
    const mrp = product.mrp || Math.round(product.price * 1.2);
    const discountPct = Math.round(((mrp - product.price) / mrp) * 100);

    const handleAdd = () => {
        if (product.stock === 0) return;
        addItem({
            productId: product._id,
            title: product.title,
            name: product.name,
            price: product.price,
            mrp,
            image: product.image,
            category: product.category,
            stock: product.stock,
        });
        toast.success(`${displayName} added to cart`, { id: product._id });
    };

    const handleInc = () => {
        if (qty >= product.stock) { toast.error("Max stock reached"); return; }
        addItem({
            productId: product._id,
            title: product.title,
            name: product.name,
            price: product.price,
            mrp,
            image: product.image,
            category: product.category,
            stock: product.stock,
        });
    };

    const handleDec = () => removeItem(product._id);

    return (
        <div style={{
            background: "#fff", borderRadius: 16, overflow: "hidden",
            border: "1.5px solid var(--blinkit-border)",
            boxShadow: "var(--shadow-sm)",
            transition: "box-shadow 0.2s, transform 0.2s",
            display: "flex", flexDirection: "column",
            padding: 12, position: "relative"
        }}
            onMouseEnter={e => {
                e.currentTarget.style.boxShadow = "var(--shadow-md)";
                e.currentTarget.style.transform = "translateY(-2px)";
            }}
            onMouseLeave={e => {
                e.currentTarget.style.boxShadow = "var(--shadow-sm)";
                e.currentTarget.style.transform = "";
            }}
        >
            {/* Discount badge */}
            {discountPct > 0 && (
                <div style={{
                    position: "absolute", top: 10, left: 10,
                    background: "var(--blinkit-yellow)", color: "#1a1a1a",
                    fontSize: "0.65rem", fontWeight: 800,
                    padding: "2px 7px", borderRadius: 6
                }}>{discountPct}% OFF</div>
            )}

            {/* Stock badge */}
            {product.stock > 0 && product.stock <= 5 && (
                <div style={{
                    position: "absolute", top: 10, right: 10,
                    background: "#fff3e0", color: "#e65100",
                    fontSize: "0.65rem", fontWeight: 700,
                    padding: "2px 7px", borderRadius: 6
                }}>Only {product.stock} left</div>
            )}

            {/* Image */}
            <div style={{
                width: "100%", height: 140, borderRadius: 10, overflow: "hidden",
                background: "var(--blinkit-green-light)",
                display: "flex", alignItems: "center", justifyContent: "center",
                marginBottom: 10
            }}>
                {product.image ? (
                    <img
                        src={product.image}
                        alt={displayName}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        onError={(e) => { e.currentTarget.style.display = "none"; }}
                    />
                ) : (
                    <span style={{ fontSize: "3rem" }}>🛒</span>
                )}
            </div>

            {/* Category */}
            {product.category && (
                <span style={{
                    fontSize: "0.7rem", fontWeight: 600, color: "var(--blinkit-green)",
                    marginBottom: 3
                }}>{product.category}</span>
            )}

            {/* Name */}
            <h3 style={{
                fontSize: "0.88rem", fontWeight: 600,
                color: "var(--text-primary)", marginBottom: 4,
                lineHeight: 1.35, flex: 1
            }}>{displayName}</h3>

            {/* Stock status */}
            {product.stock === 0 && (
                <span style={{
                    fontSize: "0.72rem", color: "#999", fontWeight: 500, marginBottom: 4
                }}>Out of stock</span>
            )}

            {/* Price row */}
            <div style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                marginTop: "auto", paddingTop: 8, flexWrap: "wrap", gap: 8
            }}>
                <div>
                    <span style={{ fontWeight: 800, fontSize: "1rem", color: "var(--text-primary)" }}>
                        ₹{product.price}
                    </span>
                    {mrp > product.price && (
                        <span style={{
                            fontSize: "0.75rem", color: "#bbb", textDecoration: "line-through",
                            marginLeft: 5, fontWeight: 400
                        }}>₹{mrp}</span>
                    )}
                </div>

                {/* Add / Stepper */}
                {product.stock === 0 ? (
                    <button disabled style={{
                        padding: "6px 14px", border: "2px solid #ddd",
                        borderRadius: 8, color: "#bbb", fontWeight: 600, fontSize: "0.8rem",
                        background: "#fff", cursor: "not-allowed",
                        fontFamily: "'Poppins', sans-serif"
                    }}>Out</button>
                ) : qty === 0 ? (
                    <button className="add-btn" onClick={handleAdd}>Add</button>
                ) : (
                    <div className="qty-stepper">
                        <button onClick={handleDec}>−</button>
                        <span>{qty}</span>
                        <button onClick={handleInc}>+</button>
                    </div>
                )}
            </div>
        </div>
    );
}
