import express from "express";
import Product from "../models/product.model";

const router = express.Router();

// Public: Get all products with optional search + category filter
router.get("/", async (req, res) => {
    try {
        const { search, category } = req.query;
        const filter: any = {};
        if (category) filter.category = { $regex: String(category), $options: "i" };
        if (search) {
            filter.$or = [
                { title: { $regex: String(search), $options: "i" } },
                { name: { $regex: String(search), $options: "i" } },
                { category: { $regex: String(search), $options: "i" } },
            ];
        }
        const products = await Product.find(filter).sort({ createdAt: -1 });
        res.json(products);
    } catch (err) {
        res.status(500).json({ message: "Error fetching products" });
    }
});

export default router;
