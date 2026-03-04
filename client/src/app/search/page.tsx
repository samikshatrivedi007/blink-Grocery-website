"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import ProductCard from "@/components/ProductCard";
import api from "@/lib/api";

export default function SearchPage() {
    const searchParams = useSearchParams();
    const q = searchParams.get("q") || "";
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        const url = q
            ? `/api/products?search=${encodeURIComponent(q)}`
            : "/api/products";
        api.get(url)
            .then((res) => { setProducts(Array.isArray(res.data) ? res.data : []); })
            .catch(() => { setProducts([]); })
            .finally(() => setLoading(false));
    }, [q]);

    return (
        <div style={{ minHeight: "100vh", background: "var(--blinkit-light)" }}>
            <Navbar />
            <CartDrawer />
            <main style={{ maxWidth: 1240, margin: "0 auto", padding: "32px 20px" }}>
                <h1 style={{ fontSize: "1.3rem", fontWeight: 700, marginBottom: 6 }}>
                    {q
                        ? <>Search results for &ldquo;<span style={{ color: "var(--blinkit-green)" }}>{q}</span>&rdquo;</>
                        : "🛒 All Products"}
                </h1>
                <p style={{ color: "#999", fontSize: "0.85rem", marginBottom: 24 }}>
                    {loading ? "Loading..." : `${products.length} products found`}
                </p>

                {/* Skeleton */}
                {loading && (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 14 }}>
                        {Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 260, borderRadius: 14 }} />)}
                    </div>
                )}

                {/* No results */}
                {!loading && products.length === 0 && (
                    <div style={{ textAlign: "center", padding: "60px 0" }}>
                        <div style={{ fontSize: "4rem", marginBottom: 12 }}>🔍</div>
                        <p style={{ fontWeight: 600, marginBottom: 6 }}>
                            {q ? `No results for "${q}"` : "No products available"}
                        </p>
                        <p style={{ color: "#aaa", fontSize: "0.88rem" }}>Try different keywords</p>
                        <Link href="/" style={{ textDecoration: "none" }}>
                            <button style={{ marginTop: 20, padding: "10px 24px", background: "var(--blinkit-green)", color: "#fff", border: "none", borderRadius: 10, cursor: "pointer", fontFamily: "'Poppins', sans-serif", fontWeight: 600 }}>
                                Browse All Products
                            </button>
                        </Link>
                    </div>
                )}

                {/* Products grid */}
                {!loading && products.length > 0 && (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 14 }}>
                        {products.map((p) => <ProductCard key={p._id} product={p} />)}
                    </div>
                )}
            </main>
        </div>
    );
}
