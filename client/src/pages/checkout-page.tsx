// pages/checkout-page.tsx
import Checkout from "@/components/Checkout";

export default function CheckoutPage() {
    const dummyOrderId = "64e9023f3f1b1234abcd5678";
    const dummyAmount = 599;
    const dummyToken = "YOUR_USER_JWT_TOKEN";
    const dummyUser = {
        name: "Samiksha Trivedi",
        email: "samiksha@example.com",
        phone: "9876543210",
    };

    return (
        <div className="mt-20">
            <Checkout
                orderId={dummyOrderId}
                amount={dummyAmount}
                userToken={dummyToken}
                user={dummyUser}
            />
        </div>
    );
}
