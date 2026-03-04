"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
    productId: string;
    title: string;
    name?: string;
    price: number;
    mrp?: number;
    image?: string;
    category?: string;
    quantity: number;
    stock: number;
}

interface CartState {
    items: CartItem[];
    isOpen: boolean;
    addItem: (product: Omit<CartItem, "quantity">) => void;
    removeItem: (productId: string) => void;
    updateQty: (productId: string, qty: number) => void;
    clearCart: () => void;
    openCart: () => void;
    closeCart: () => void;
    getCount: () => number;
    getSubtotal: () => number;
    getDiscount: () => number;
    getDeliveryFee: () => number;
    getTotal: () => number;
}

export const useCartStore = create<CartState>()(
    persist(
        (set, get) => ({
            items: [],
            isOpen: false,

            addItem: (product) =>
                set((s) => {
                    const existing = s.items.find((i) => i.productId === product.productId);
                    if (existing) {
                        return {
                            items: s.items.map((i) =>
                                i.productId === product.productId
                                    ? { ...i, quantity: Math.min(i.quantity + 1, i.stock) }
                                    : i
                            ),
                        };
                    }
                    return { items: [...s.items, { ...product, quantity: 1 }] };
                }),

            removeItem: (productId) =>
                set((s) => {
                    const existing = s.items.find((i) => i.productId === productId);
                    if (existing && existing.quantity > 1) {
                        return {
                            items: s.items.map((i) =>
                                i.productId === productId ? { ...i, quantity: i.quantity - 1 } : i
                            ),
                        };
                    }
                    return { items: s.items.filter((i) => i.productId !== productId) };
                }),

            updateQty: (productId, qty) =>
                set((s) => ({
                    items:
                        qty <= 0
                            ? s.items.filter((i) => i.productId !== productId)
                            : s.items.map((i) =>
                                i.productId === productId
                                    ? { ...i, quantity: Math.min(qty, i.stock) }
                                    : i
                            ),
                })),

            clearCart: () => set({ items: [] }),
            openCart: () => set({ isOpen: true }),
            closeCart: () => set({ isOpen: false }),

            getCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

            getSubtotal: () =>
                get().items.reduce((sum, i) => sum + (i.mrp || i.price) * i.quantity, 0),

            getDiscount: () =>
                get().items.reduce(
                    (sum, i) => sum + ((i.mrp || i.price) - i.price) * i.quantity,
                    0
                ),

            getDeliveryFee: () => {
                const subtotal = get().getSubtotal() - get().getDiscount();
                return subtotal > 299 ? 0 : 29;
            },

            getTotal: () => {
                const s = get();
                return s.getSubtotal() - s.getDiscount() + s.getDeliveryFee();
            },
        }),
        {
            name: "blinkit_cart",
            partialize: (s) => ({ items: s.items }),
        }
    )
);
