import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "./models/product.model";

dotenv.config();

const products = [
    // Fruits & Vegetables
    { title: "Fresh Bananas", name: "Fresh Bananas", price: 49, stock: 100, category: "Fruits & Vegetables", image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400" },
    { title: "Red Apples", name: "Red Apples", price: 120, stock: 80, category: "Fruits & Vegetables", image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400" },
    { title: "Baby Spinach", name: "Baby Spinach", price: 35, stock: 60, category: "Fruits & Vegetables", image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400" },
    { title: "Tomatoes", name: "Tomatoes", price: 40, stock: 120, category: "Fruits & Vegetables", image: "https://images.unsplash.com/photo-1546470427-1ec6b777b6d9?w=400" },

    // Dairy & Eggs
    { title: "Full Cream Milk 1L", name: "Full Cream Milk 1L", price: 68, stock: 200, category: "Dairy & Eggs", image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400" },
    { title: "Farm Fresh Eggs (12 pcs)", name: "Farm Fresh Eggs", price: 85, stock: 150, category: "Dairy & Eggs", image: "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=400" },
    { title: "Amul Butter 500g", name: "Amul Butter 500g", price: 245, stock: 90, category: "Dairy & Eggs", image: "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400" },

    // Bakery
    { title: "Whole Wheat Bread", name: "Whole Wheat Bread", price: 45, stock: 70, category: "Bakery", image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=400" },
    { title: "Croissants (4 pcs)", name: "Croissants", price: 110, stock: 40, category: "Bakery", image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400" },

    // Snacks
    { title: "Lay's Classic Chips", name: "Lay's Classic Chips", price: 20, stock: 300, category: "Snacks", image: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400" },
    { title: "Mixed Nuts 200g", name: "Mixed Nuts 200g", price: 180, stock: 75, category: "Snacks", image: "https://images.unsplash.com/photo-1511690743698-d9d85f2fbf38?w=400" },

    // Beverages
    { title: "Orange Juice 1L", name: "Orange Juice 1L", price: 95, stock: 110, category: "Beverages", image: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400" },
];

async function seed() {
    try {
        await mongoose.connect(process.env.MONGO_URI as string);
        console.log("✅ Connected to MongoDB");

        const existing = await Product.countDocuments();
        if (existing > 0) {
            console.log(`⚠️  ${existing} products already exist. Skipping seed.`);
            process.exit(0);
        }

        await Product.insertMany(products);
        console.log(`🌱 Successfully seeded ${products.length} products!`);
        process.exit(0);
    } catch (err) {
        console.error("❌ Seed failed:", err);
        process.exit(1);
    }
}

seed();
