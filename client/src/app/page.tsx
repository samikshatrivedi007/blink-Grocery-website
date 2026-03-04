"use client";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import HeroBanner from "@/components/HeroBanner";
import CategoryRow from "@/components/CategoryRow";
import ProductCard from "@/components/ProductCard";
import CartDrawer from "@/components/CartDrawer";
import api from "@/lib/api";
import Link from "next/link";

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

interface GroupedProducts {
  [category: string]: Product[];
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    api.get("/api/products")
      .then((res) => {
        setProducts(Array.isArray(res.data) ? res.data : []);
        setLoading(false);
      })
      .catch(() => {
        setError("Could not load products. Make sure the backend is running.");
        setLoading(false);
      });
  }, []);

  const categories = ["All", ...Array.from(new Set(products.map((p) => p.category || "Other")))];
  const filtered = filter === "All" ? products : products.filter(p => p.category === filter);

  // Group products by category
  const grouped: GroupedProducts = {};
  if (filter === "All") {
    products.forEach((p) => {
      const cat = p.category || "Other";
      if (!grouped[cat]) grouped[cat] = [];
      grouped[cat].push(p);
    });
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--blinkit-light)" }}>
      <Navbar />
      <CartDrawer />

      <main style={{ maxWidth: 1240, margin: "0 auto", padding: "24px 20px", display: "flex", flexDirection: "column", gap: 32 }}>
        {/* Hero Banner */}
        <HeroBanner />

        {/* Category Row */}
        <CategoryRow />

        {/* Promo tiles */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
          {[
            { emoji: "💊", title: "Pharmacy at your doorstep!", sub: "Cough syrups, pain relief & more", bg: "#e0f7fa", color: "#006064", href: "/category/Pharmacy" },
            { emoji: "🐾", title: "Pet care supplies at your door", sub: "Food, treats, toys & more", bg: "#fff9c4", color: "#f57f17", href: "/search?q=pet" },
            { emoji: "👶", title: "No time for a diaper run?", sub: "Get baby care essentials", bg: "#fce4ec", color: "#880e4f", href: "/search?q=baby" },
          ].map((tile) => (
            <Link key={tile.title} href={tile.href} style={{ textDecoration: "none" }}>
              <div style={{
                background: tile.bg, borderRadius: 16, padding: "20px 24px",
                display: "flex", alignItems: "center", gap: 16,
                cursor: "pointer", transition: "transform 0.18s, box-shadow 0.18s",
                boxShadow: "var(--shadow-sm)"
              }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = "translateY(-3px)";
                  e.currentTarget.style.boxShadow = "var(--shadow-md)";
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = "";
                  e.currentTarget.style.boxShadow = "var(--shadow-sm)";
                }}
              >
                <span style={{ fontSize: "2.5rem" }}>{tile.emoji}</span>
                <div>
                  <p style={{ fontWeight: 700, fontSize: "0.95rem", color: tile.color, marginBottom: 4 }}>{tile.title}</p>
                  <p style={{ fontSize: "0.8rem", color: "#666" }}>{tile.sub}</p>
                  <button style={{
                    marginTop: 8, background: tile.color, color: "#fff",
                    border: "none", borderRadius: 8, padding: "6px 16px",
                    fontSize: "0.78rem", fontWeight: 600, cursor: "pointer",
                    fontFamily: "'Poppins', sans-serif"
                  }}>Order Now</button>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Products Section */}
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <h2 style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--text-primary)" }}>
              {filter === "All" ? "🛒 All Products" : `${filter}`}
            </h2>
            {/* Category filter pills */}
            <div style={{ display: "flex", gap: 8, overflowX: "auto" }} className="scrollbar-hide">
              {categories.slice(0, 7).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  style={{
                    padding: "6px 14px", borderRadius: 20, border: "1.5px solid",
                    borderColor: filter === cat ? "var(--blinkit-green)" : "var(--blinkit-border)",
                    background: filter === cat ? "var(--blinkit-green)" : "#fff",
                    color: filter === cat ? "#fff" : "var(--text-secondary)",
                    fontWeight: 600, fontSize: "0.78rem", cursor: "pointer",
                    fontFamily: "'Poppins', sans-serif", whiteSpace: "nowrap",
                    transition: "all 0.15s", flexShrink: 0
                  }}
                >{cat}</button>
              ))}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div style={{
              background: "#fff5f5", border: "1px solid #ffcdd2",
              borderRadius: 12, padding: "16px 24px",
              color: "#c62828", fontWeight: 500, textAlign: "center"
            }}>{error}</div>
          )}

          {/* Loading skeletons */}
          {loading && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 16 }}>
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} style={{ borderRadius: 16, overflow: "hidden", border: "1.5px solid var(--blinkit-border)", padding: 12 }}>
                  <div className="skeleton" style={{ height: 140, marginBottom: 10 }} />
                  <div className="skeleton" style={{ height: 12, width: "60%", marginBottom: 8 }} />
                  <div className="skeleton" style={{ height: 16, marginBottom: 8 }} />
                  <div className="skeleton" style={{ height: 12, width: "40%" }} />
                </div>
              ))}
            </div>
          )}

          {/* Grouped by category (All view) */}
          {!loading && !error && filter === "All" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
              {Object.entries(grouped).map(([cat, prods]) => (
                <div key={cat}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                    <h3 style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--text-primary)" }}>{cat}</h3>
                    <Link href={`/category/${encodeURIComponent(cat)}`}
                      style={{ fontSize: "0.82rem", color: "var(--blinkit-green)", fontWeight: 600, textDecoration: "none" }}>
                      See all →
                    </Link>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 14 }}>
                    {prods.map((p) => <ProductCard key={p._id} product={p} />)}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Filtered view */}
          {!loading && !error && filter !== "All" && (
            <>
              {filtered.length === 0 ? (
                <div style={{ textAlign: "center", padding: "60px 0", color: "#999" }}>
                  <div style={{ fontSize: "4rem", marginBottom: 16 }}>🔍</div>
                  <p style={{ fontWeight: 500 }}>No products found in this category</p>
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 14 }}>
                  {filtered.map((p) => <ProductCard key={p._id} product={p} />)}
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer style={{
        background: "#1a1a1a", color: "#aaa",
        padding: "32px 20px", marginTop: 48, textAlign: "center"
      }}>
        <div style={{ maxWidth: 1240, margin: "0 auto" }}>
          <span style={{ fontWeight: 800, fontSize: "1.5rem", color: "var(--blinkit-yellow)", letterSpacing: "-1px" }}>Blink</span>
          <p style={{ fontSize: "0.85rem", marginTop: 8 }}>© {new Date().getFullYear()} Blink. All rights reserved.</p>
          <p style={{ fontSize: "0.82rem", color: "#888", marginTop: 6 }}>
            Made with ❤️ by{" "}
            <a
              href="https://www.linkedin.com/in/samiksha-trivedi-149a02263/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--blinkit-yellow)", fontWeight: 700, textDecoration: "none" }}
            >Samiksha Trivedi</a>
          </p>
          <div style={{ display: "flex", gap: 24, justifyContent: "center", marginTop: 14 }}>
            <a href="#" style={{ color: "#777", fontSize: "0.8rem", textDecoration: "none" }}>Privacy Policy</a>
            <a href="#" style={{ color: "#777", fontSize: "0.8rem", textDecoration: "none" }}>Terms of Use</a>
            <a
              href="https://www.linkedin.com/in/samiksha-trivedi-149a02263/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "#0a66c2", fontSize: "0.8rem", textDecoration: "none", fontWeight: 600 }}
            >🔗 Contact Me (LinkedIn)</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
