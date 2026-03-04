import express from "express";
import {
    adminLogin,
    addProduct,
    updateProduct,
    deleteProduct,
    getAllOrders,
    getStats,
    getTopProducts,
    registerAdmin,
    getAllProducts
} from "../controllers/adminController";
import { adminAuth } from "../middleware/adminAuth";

const router = express.Router();

// 🔐 Admin Login
router.post("/login", adminLogin);

// 🛡️ Protected Admin Routes
router.get("/products", adminAuth, getAllProducts);
router.post("/products", adminAuth, addProduct);
router.put("/products/:id", adminAuth, updateProduct);
router.delete("/products/:id", adminAuth, deleteProduct);
router.get("/orders", adminAuth, getAllOrders);
router.get("/stats", adminAuth, getStats);
router.get("/analytics/top-products", adminAuth, getTopProducts);
router.post("/register", registerAdmin);


export default router;
