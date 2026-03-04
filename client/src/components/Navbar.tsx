"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { useCartStore } from "@/store/cartStore";

export default function Navbar() {
    const router = useRouter();
    const { user, isLoggedIn, logout } = useAuthStore();
    const { getCount, openCart } = useCartStore();
    const [search, setSearch] = useState("");
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [showCityMenu, setShowCityMenu] = useState(false);
    const [selectedCity, setSelectedCity] = useState({ name: "Mumbai", state: "Maharashtra" });
    const menuRef = useRef<HTMLDivElement>(null);
    const cityRef = useRef<HTMLDivElement>(null);
    const count = getCount();

    const CITIES = [
        { name: "Mumbai", state: "Maharashtra" },
        { name: "Delhi", state: "Delhi" },
        { name: "Bengaluru", state: "Karnataka" },
        { name: "Hyderabad", state: "Telangana" },
        { name: "Chennai", state: "Tamil Nadu" },
        { name: "Kolkata", state: "West Bengal" },
        { name: "Pune", state: "Maharashtra" },
        { name: "Ahmedabad", state: "Gujarat" },
        { name: "Jaipur", state: "Rajasthan" },
        { name: "Lucknow", state: "Uttar Pradesh" },
        { name: "Surat", state: "Gujarat" },
        { name: "Kochi", state: "Kerala" },
        { name: "Chandigarh", state: "Punjab" },
        { name: "Indore", state: "Madhya Pradesh" },
        { name: "Bhopal", state: "Madhya Pradesh" },
        { name: "Nagpur", state: "Maharashtra" },
        { name: "Noida", state: "Uttar Pradesh" },
        { name: "Gurugram", state: "Haryana" },
        { name: "Visakhapatnam", state: "Andhra Pradesh" },
        { name: "Patna", state: "Bihar" },
    ];

    // close dropdowns on outside click
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(e.target as Node))
                setShowUserMenu(false);
            if (cityRef.current && !cityRef.current.contains(e.target as Node))
                setShowCityMenu(false);
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (search.trim()) router.push(`/search?q=${encodeURIComponent(search.trim())}`);
    };

    return (
        <nav style={{
            position: "sticky", top: 0, zIndex: 100,
            background: "#fff",
            borderBottom: "1px solid var(--blinkit-border)",
            boxShadow: "0 2px 12px rgba(0,0,0,0.07)"
        }}>
            <div style={{
                maxWidth: 1240, margin: "0 auto",
                display: "flex", alignItems: "center", gap: 16,
                padding: "0 20px", height: 64
            }}>

                {/* Logo */}
                <Link href="/" style={{ textDecoration: "none", flexShrink: 0 }}>
                    <span style={{
                        fontWeight: 800, fontSize: "1.6rem", color: "var(--blinkit-yellow)",
                        letterSpacing: "-1px"
                    }}>Blink</span>
                </Link>

                {/* City Picker */}
                <div ref={cityRef} style={{ position: "relative", flexShrink: 0 }}>
                    <div
                        onClick={() => setShowCityMenu(p => !p)}
                        style={{
                            display: "flex", flexDirection: "column", lineHeight: 1.2,
                            paddingRight: 16, borderRight: "1px solid var(--blinkit-border)",
                            cursor: "pointer"
                        }}
                    >
                        <span style={{ fontWeight: 700, fontSize: "0.82rem", color: "var(--text-primary)" }}>
                            Delivery in 15 minutes
                        </span>
                        <span style={{ fontSize: "0.74rem", color: "var(--blinkit-green)", fontWeight: 600 }}>
                            📍 {selectedCity.name}, {selectedCity.state} ▾
                        </span>
                    </div>

                    {showCityMenu && (
                        <div style={{
                            position: "absolute", top: "calc(100% + 14px)", left: 0,
                            background: "#fff", borderRadius: 16,
                            boxShadow: "var(--shadow-lg)",
                            border: "1px solid var(--blinkit-border)",
                            minWidth: 300, zIndex: 300,
                            overflow: "hidden"
                        }}>
                            <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--blinkit-border)", background: "var(--blinkit-green-light)" }}>
                                <p style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--text-primary)", marginBottom: 2 }}>📍 Select your city</p>
                                <p style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>Delivery available in all listed cities</p>
                            </div>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2, padding: "8px" }}>
                                {CITIES.map((city) => (
                                    <div
                                        key={city.name}
                                        onClick={() => { setSelectedCity(city); setShowCityMenu(false); }}
                                        style={{
                                            padding: "9px 12px", borderRadius: 10, cursor: "pointer",
                                            background: selectedCity.name === city.name ? "var(--blinkit-green-light)" : "transparent",
                                            border: selectedCity.name === city.name ? "1.5px solid var(--blinkit-green)" : "1.5px solid transparent",
                                            transition: "all 0.15s"
                                        }}
                                        onMouseEnter={e => { if (selectedCity.name !== city.name) e.currentTarget.style.background = "#f5f5f5"; }}
                                        onMouseLeave={e => { if (selectedCity.name !== city.name) e.currentTarget.style.background = "transparent"; }}
                                    >
                                        <p style={{ fontWeight: 600, fontSize: "0.82rem", color: selectedCity.name === city.name ? "var(--blinkit-green)" : "var(--text-primary)" }}>
                                            {selectedCity.name === city.name ? "✓ " : ""}{city.name}
                                        </p>
                                        <p style={{ fontSize: "0.68rem", color: "var(--text-secondary)" }}>{city.state}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Search */}
                <form onSubmit={handleSearch} style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                        display: "flex", alignItems: "center",
                        background: "var(--blinkit-light)",
                        border: "1.5px solid var(--blinkit-border)",
                        borderRadius: 10, padding: "0 14px", gap: 10,
                        transition: "border-color 0.2s"
                    }}>
                        <svg width="18" height="18" fill="none" stroke="#999" strokeWidth="2" viewBox="0 0 24 24">
                            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
                        </svg>
                        <input
                            type="text"
                            placeholder='Search "curd"'
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={{
                                flex: 1, border: "none", background: "transparent",
                                fontSize: "0.9rem", padding: "10px 0", outline: "none",
                                fontFamily: "'Poppins', sans-serif", color: "var(--text-primary)"
                            }}
                        />
                    </div>
                </form>

                {/* Auth */}
                <div style={{ flexShrink: 0, position: "relative" }} ref={menuRef}>
                    {isLoggedIn && user ? (
                        <>
                            <button
                                onClick={() => setShowUserMenu((p) => !p)}
                                style={{
                                    display: "flex", alignItems: "center", gap: 8,
                                    background: "none", border: "none", cursor: "pointer",
                                    fontFamily: "'Poppins', sans-serif"
                                }}
                            >
                                <div style={{
                                    width: 36, height: 36, borderRadius: "50%",
                                    background: "var(--blinkit-yellow)",
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    fontWeight: 700, fontSize: "0.95rem", color: "#333"
                                }}>
                                    {user.name[0].toUpperCase()}
                                </div>
                                <span style={{ fontWeight: 600, fontSize: "0.85rem" }}>
                                    {user.name.split(" ")[0]}
                                </span>
                                <span style={{ fontSize: "0.7rem", color: "#999" }}>▾</span>
                            </button>
                            {showUserMenu && (
                                <div style={{
                                    position: "absolute", right: 0, top: "calc(100% + 10px)",
                                    background: "#fff", borderRadius: 12, padding: "8px 0",
                                    boxShadow: "var(--shadow-lg)", border: "1px solid var(--blinkit-border)",
                                    minWidth: 180, zIndex: 200
                                }}>
                                    {[
                                        { label: "👤  My Profile", href: "/profile" },
                                        { label: "📦  My Orders", href: "/orders" },
                                        { label: "🛠️  Admin", href: "/admin/dashboard" },
                                    ].map(({ label, href }) => (
                                        <Link key={href} href={href} style={{ display: "block", textDecoration: "none" }}
                                            onClick={() => setShowUserMenu(false)}>
                                            <div style={{
                                                padding: "10px 20px", fontSize: "0.88rem",
                                                fontWeight: 500, color: "var(--text-primary)",
                                                cursor: "pointer", transition: "background 0.15s"
                                            }}
                                                onMouseEnter={e => (e.currentTarget.style.background = "#f8f8f8")}
                                                onMouseLeave={e => (e.currentTarget.style.background = "")}
                                            >{label}</div>
                                        </Link>
                                    ))}
                                    <div style={{ borderTop: "1px solid var(--blinkit-border)", margin: "4px 0" }} />
                                    <div
                                        onClick={() => { logout(); setShowUserMenu(false); router.push("/"); }}
                                        style={{
                                            padding: "10px 20px", fontSize: "0.88rem", fontWeight: 600,
                                            color: "#e53935", cursor: "pointer", transition: "background 0.15s"
                                        }}
                                        onMouseEnter={e => (e.currentTarget.style.background = "#fff5f5")}
                                        onMouseLeave={e => (e.currentTarget.style.background = "")}
                                    >🚪  Logout</div>
                                </div>
                            )}
                        </>
                    ) : (
                        <Link href="/login" style={{ textDecoration: "none" }}>
                            <button style={{
                                padding: "9px 22px",
                                background: "var(--blinkit-yellow)",
                                border: "none", borderRadius: 10,
                                fontWeight: 700, fontSize: "0.88rem",
                                cursor: "pointer", fontFamily: "'Poppins', sans-serif",
                                color: "#1a1a1a", transition: "background 0.15s"
                            }}
                                onMouseEnter={e => (e.currentTarget.style.background = "var(--blinkit-yellow-dark)")}
                                onMouseLeave={e => (e.currentTarget.style.background = "var(--blinkit-yellow)")}
                            >Login</button>
                        </Link>
                    )}
                </div>

                {/* Cart */}
                <button
                    onClick={openCart}
                    style={{
                        display: "flex", alignItems: "center", gap: 10,
                        background: "var(--blinkit-green)", color: "#fff",
                        border: "none", borderRadius: 10, padding: "9px 18px",
                        cursor: "pointer", fontFamily: "'Poppins', sans-serif",
                        transition: "opacity 0.15s", flexShrink: 0, position: "relative"
                    }}
                >
                    <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                        <line x1="3" y1="6" x2="21" y2="6" />
                        <path d="M16 10a4 4 0 0 1-8 0" />
                    </svg>
                    <span style={{ fontWeight: 700, fontSize: "0.88rem" }}>My Cart</span>
                    {count > 0 && (
                        <span style={{
                            position: "absolute", top: -6, right: -6,
                            background: "var(--blinkit-yellow)", color: "#1a1a1a",
                            borderRadius: "50%", width: 20, height: 20,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontWeight: 800, fontSize: "0.7rem"
                        }}>{count}</span>
                    )}
                </button>
            </div>
        </nav>
    );
}
