import { Request, Response } from 'express';
import Order from '../models/order.model';
import Product from '../models/product.model';
import Cart from '../models/cart.model';
import { IUser } from '../models/user';

// Type guard
function isIUser(user: any): user is IUser {
    return user && 'email' in user;
}

export const trackOrderStatus = async (req: Request, res: Response) => {
    try {
        const orderId = req.params.id;
        if (!req.user || !isIUser(req.user)) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        const userId = req.user._id;

        const order = await Order.findOne({ _id: orderId, userId });
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        res.status(200).json({
            status: order.status,
            trackingStatus: order.trackingStatus,
            estimatedDeliveryTime: order.estimatedDeliveryTime,
            orderedAt: order.orderedAt,
            deliveredAt: order.deliveredAt || null,
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err });
    }
};

export const updateOrderStatus = async (req: Request, res: Response) => {
    try {
        const { status, trackingStatus, estimatedDeliveryTime } = req.body;
        const orderId = req.params.id;

        const order = await Order.findById(orderId);
        if (!order) return res.status(404).json({ message: 'Order not found' });

        if (status) order.status = status;
        if (trackingStatus) order.trackingStatus = trackingStatus;
        if (estimatedDeliveryTime) order.estimatedDeliveryTime = new Date(estimatedDeliveryTime);

        if (status === 'Delivered') {
            order.deliveredAt = new Date();
            order.trackingStatus = 'Order Delivered';
        }

        await order.save();

        res.status(200).json({ message: 'Order status updated', order });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err });
    }
};

export const placeOrder = async (req: Request, res: Response) => {
    if (!req.user || !isIUser(req.user)) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    const userId = req.user._id;
    const { address } = req.body;

    // Use 'user' field (matches cart schema)
    const cart = await Cart.findOne({ user: userId }).populate('items.product');
    if (!cart || cart.items.length === 0) {
        return res.status(400).json({ message: 'Cart is empty' });
    }

    const orderItems = cart.items.map(item => {
        const product = item.product as any;

        return {
            product: product._id,
            name: product.name || product.title,
            price: product.price,
            quantity: item.quantity,
            image: product.image,
        };
    });

    const totalAmount = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const newOrder = await Order.create({
        userId,
        items: orderItems,
        totalAmount,
        address,
    });

    await Cart.findOneAndDelete({ user: userId });

    res.status(201).json({ message: 'Order placed successfully', order: newOrder });
};

export const getAllOrders = async (req: Request, res: Response) => {
    if (!req.user || !isIUser(req.user)) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    const userId = req.user._id;
    const orders = await Order.find({ userId }).sort({ orderedAt: -1 });
    res.status(200).json(orders);
};

export const getOrderById = async (req: Request, res: Response) => {
    if (!req.user || !isIUser(req.user)) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    const orderId = req.params.id;
    const userId = req.user._id;

    const order = await Order.findOne({ _id: orderId, userId });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    res.status(200).json(order);
};

export const cancelOrder = async (req: Request, res: Response) => {
    if (!req.user || !isIUser(req.user)) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    const orderId = req.params.id;
    const userId = req.user._id;

    const order = await Order.findOne({ _id: orderId, userId });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (order.status !== 'Pending') {
        return res.status(400).json({ message: 'Only pending orders can be cancelled' });
    }

    order.status = 'Cancelled';
    await order.save();

    res.status(200).json({ message: 'Order cancelled', order });
};
