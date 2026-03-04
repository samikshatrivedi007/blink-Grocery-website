import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "Blink — Delivery in 15 Minutes",
  description: "Fresh groceries delivered to your door in 15 minutes. Shop fruits, vegetables, dairy, snacks and more.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 2500,
            style: {
              fontFamily: "'Poppins', sans-serif",
              fontWeight: 500,
              fontSize: "0.9rem",
              borderRadius: "12px",
              padding: "12px 20px",
            },
            success: { iconTheme: { primary: "#0c831f", secondary: "#fff" } },
            error: { iconTheme: { primary: "#e53935", secondary: "#fff" } },
          }}
        />
      </body>
    </html>
  );
}
