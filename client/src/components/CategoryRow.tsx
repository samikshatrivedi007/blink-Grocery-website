"use client";
import Link from "next/link";

const CATEGORIES = [
    { emoji: "🥦", label: "Vegetables", slug: "Fruits & Vegetables" },
    { emoji: "🍎", label: "Fruits", slug: "Fruits & Vegetables" },
    { emoji: "🥛", label: "Dairy & Eggs", slug: "Dairy & Eggs" },
    { emoji: "🍞", label: "Bakery", slug: "Bakery" },
    { emoji: "🍿", label: "Snacks", slug: "Snacks" },
    { emoji: "🥤", label: "Beverages", slug: "Beverages" },
    { emoji: "🧴", label: "Personal Care", slug: "Personal Care" },
    { emoji: "🏠", label: "Household", slug: "Household" },
    { emoji: "🍗", label: "Meat & Fish", slug: "Meat & Fish" },
    { emoji: "🧊", label: "Frozen", slug: "Frozen" },
    { emoji: "☕", label: "Tea & Coffee", slug: "Tea & Coffee" },
    { emoji: "💊", label: "Pharmacy", slug: "Pharmacy" },
];

export default function CategoryRow() {
    return (
        <div>
            <h2 style={{
                fontSize: "1.15rem", fontWeight: 700,
                color: "var(--text-primary)", marginBottom: 16
            }}>Shop by category</h2>
            <div style={{
                display: "flex", gap: 12, overflowX: "auto",
                paddingBottom: 8
            }} className="scrollbar-hide">
                {CATEGORIES.map((cat) => (
                    <Link
                        key={cat.label}
                        href={`/category/${encodeURIComponent(cat.slug)}`}
                        style={{ textDecoration: "none", flexShrink: 0 }}
                    >
                        <div style={{
                            width: 90, textAlign: "center", cursor: "pointer",
                            transition: "transform 0.18s"
                        }}
                            onMouseEnter={e => (e.currentTarget.style.transform = "translateY(-3px)")}
                            onMouseLeave={e => (e.currentTarget.style.transform = "")}
                        >
                            <div style={{
                                width: 72, height: 72, borderRadius: 16,
                                background: "#fff",
                                border: "2px solid var(--blinkit-border)",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                fontSize: "2rem", margin: "0 auto 8px",
                                boxShadow: "var(--shadow-sm)",
                                transition: "border-color 0.18s, box-shadow 0.18s"
                            }}
                                onMouseEnter={e => {
                                    e.currentTarget.style.borderColor = "var(--blinkit-green)";
                                    e.currentTarget.style.boxShadow = "0 4px 12px rgba(12,131,31,0.15)";
                                }}
                                onMouseLeave={e => {
                                    e.currentTarget.style.borderColor = "var(--blinkit-border)";
                                    e.currentTarget.style.boxShadow = "var(--shadow-sm)";
                                }}
                            >{cat.emoji}</div>
                            <span style={{
                                fontSize: "0.75rem", fontWeight: 600,
                                color: "var(--text-primary)", lineHeight: 1.3
                            }}>{cat.label}</span>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
