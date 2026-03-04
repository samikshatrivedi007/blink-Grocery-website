// components/Checkout.tsx
"use client";

import React from "react";

type CheckoutProps = {
    orderId: string;
    amount: number;
    userToken: string;
    user: {
        name: string;
        email: string;
        phone: string;
    };
};

const Checkout: React.FC<CheckoutProps> = ({ orderId, amount, userToken, user }) => {
    const createRazorpayOrder = async () => {
        const res = await fetch("http://localhost:5000/api/payment/create-order", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${userToken}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                amount: amount, // in rupees
                orderId: orderId, // MongoDB order ID
            }),
        });

        const data = await res.json(); // Razorpay order response
        openRazorpayPopup(data);
    };

    const openRazorpayPopup = (data: any) => {
        const options = {
            key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
            amount: data.amount,
            currency: "INR",
            name: "Blink Grocery",
            description: "Payment for your order",
            order_id: data.id,
            handler: async (response: any) => {
                const verifyRes = await fetch("http://localhost:5000/api/payment/verify", {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${userToken}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_signature: response.razorpay_signature,
                        orderId: orderId,
                    }),
                });

                const verifyData = await verifyRes.json();
                alert("✅ Payment Successful! Invoice sent.");
            },
            prefill: {
                name: user.name,
                email: user.email,
                contact: user.phone,
            },
            theme: {
                color: "#F37254",
            },
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
    };

    return (
        <div className="p-4 text-center">
            <h2 className="text-xl font-semibold mb-4">Pay for your order</h2>
            <button
                onClick={createRazorpayOrder}
                className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
            >
                Pay ₹{amount}
            </button>
        </div>
    );
};

export default Checkout;
