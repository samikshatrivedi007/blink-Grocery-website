"use client";
import { useState, useEffect } from "react";

const BANNERS = [
    {
        id: 1,
        title: "Stock up on daily essentials",
        subtitle: "Get farm-fresh goodness & a range of exotic fruits, vegetables, eggs & more",
        cta: "Shop Now",
        bg: "linear-gradient(135deg, #0c831f 0%, #186a3b 100%)",
        emoji: "🥦🍅🥕🧅",
        badge: "Delivery in 15 min",
    },
    {
        id: 2,
        title: "Pharmacy at your doorstep!",
        subtitle: "Medicines, health & wellness products delivered in minutes",
        cta: "Order Now",
        bg: "linear-gradient(135deg, #0077b6 0%, #03045e 100%)",
        emoji: "💊💉🩺🧴",
        badge: "Available 24/7",
    },
    {
        id: 3,
        title: "Snacks & Beverages Sale",
        subtitle: "Up to 40% off on your favourite chips, drinks, biscuits & more",
        cta: "Grab Deals",
        bg: "linear-gradient(135deg, #f77f00 0%, #d62828 100%)",
        emoji: "🍕🥤🍿🧃",
        badge: "40% OFF",
    },
];

export default function HeroBanner() {
    const [current, setCurrent] = useState(0);

    useEffect(() => {
        const t = setInterval(() => setCurrent((c) => (c + 1) % BANNERS.length), 4000);
        return () => clearInterval(t);
    }, []);

    const b = BANNERS[current];

    return (
        <div style={{
            borderRadius: 20, overflow: "hidden",
            background: b.bg,
            padding: "40px 48px",
            display: "flex", alignItems: "center", justifyContent: "space-between",
            minHeight: 220, position: "relative",
            transition: "background 0.6s ease"
        }}>
            {/* Left */}
            <div style={{ flex: 1, zIndex: 1 }}>
                <span style={{
                    display: "inline-block", background: "rgba(255,255,255,0.25)",
                    color: "#fff", fontSize: "0.75rem", fontWeight: 700,
                    padding: "4px 12px", borderRadius: 20, marginBottom: 12,
                    backdropFilter: "blur(4px)"
                }}>{b.badge}</span>
                <h2 style={{
                    fontSize: "clamp(1.4rem,3vw,2rem)", fontWeight: 800,
                    color: "#fff", lineHeight: 1.25, marginBottom: 10
                }}>{b.title}</h2>
                <p style={{
                    color: "rgba(255,255,255,0.85)", fontSize: "0.95rem", marginBottom: 24,
                    maxWidth: 420, lineHeight: 1.6
                }}>{b.subtitle}</p>
                <button style={{
                    background: "#fff", color: "#1a1a1a",
                    fontWeight: 700, fontSize: "0.9rem",
                    padding: "12px 28px", borderRadius: 10,
                    border: "none", cursor: "pointer",
                    fontFamily: "'Poppins', sans-serif",
                    boxShadow: "0 4px 14px rgba(0,0,0,0.18)"
                }}>{b.cta} →</button>
            </div>

            {/* Emoji display */}
            <div style={{
                fontSize: "clamp(3rem,7vw,5.5rem)",
                letterSpacing: 8, userSelect: "none",
                opacity: 0.9, flexShrink: 0
            }}>{b.emoji}</div>

            {/* Dots */}
            <div style={{
                position: "absolute", bottom: 16, left: "50%",
                transform: "translateX(-50%)",
                display: "flex", gap: 8
            }}>
                {BANNERS.map((_, i) => (
                    <div
                        key={i}
                        onClick={() => setCurrent(i)}
                        style={{
                            width: i === current ? 24 : 8, height: 8,
                            borderRadius: 4, background: "rgba(255,255,255,0.7)",
                            cursor: "pointer", transition: "width 0.3s, background 0.3s",
                            ...(i === current ? { background: "#fff" } : {})
                        }}
                    />
                ))}
            </div>
        </div>
    );
}
