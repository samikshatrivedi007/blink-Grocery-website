"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import ProductCard from "@/components/ProductCard";
import api from "@/lib/api";

export default function CategoryPage({ params }: { params: { slug: string } }) {
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const slug = decodeURIComponent(params.slug);

    useEffect(() => {
        api.get(`/api/products?category=${encodeURIComponent(slug)}`)
            .then((res) => { setProducts(Array.isArray(res.data) ? res.data : []); setLoading(false); })
            .catch(() => setLoading(false));
    }, [slug]);

    return (
        <div style={{ minHeight: "100vh", background: "var(--blinkit-light)" }}>
            <Navbar />
            <CartDrawer />
            <main style={{ maxWidth: 1240, margin: "0 auto", padding: "32px 20px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
                    <Link href="/" style={{ color: "var(--blinkit-green)", fontWeight: 600, textDecoration: "none", fontSize: "0.88rem" }}>← Home</Link>
                    <span style={{ color: "#ccc" }}>/</span>
                    <h1 style={{ fontSize: "1.3rem", fontWeight: 800 }}>{slug}</h1>
                </div>
                {loading ? (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 14 }}>
                        {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 260, borderRadius: 14 }} />)}
                    </div>
                ) : products.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "60px 0" }}>
                        <div style={{ fontSize: "4rem" }}>📦</div>
                        <p style={{ marginTop: 12, color: "#aaa" }}>No products in this category yet</p>
                    </div>
                ) : (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 14 }}>
                        {products.map((p) => <ProductCard key={p._id} product={p} />)}
                    </div>
                )}
            </main>
        </div>
    );
}
