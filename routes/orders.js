// routes/orders.js
// PUBLIC:  POST  /api/orders              → place a new order (COD)
// PUBLIC:  GET   /api/orders/track/:query → track by orderId or phone
// ADMIN:   GET   /api/orders              → all orders
// ADMIN:   GET   /api/orders/stats        → dashboard statistics
// ADMIN:   PATCH /api/orders/:id/status   → update order status
// ADMIN:   GET   /api/orders/:id          → single order details

const express = require('express');
const Order   = require('../models/Order');
const Product = require('../models/Product');
const auth    = require('../middleware/auth');

const router = express.Router();

// Helper: generate unique Order ID like CH-847291
async function generateOrderId() {
  let orderId, exists;
  do {
    orderId = 'CH-' + Math.floor(100000 + Math.random() * 900000);
    exists  = await Order.findOne({ orderId });
  } while (exists);
  return orderId;
}

// ── POST /api/orders ─────────────────────────────────────────
// Places a new COD order. Saves full order to MongoDB.
router.post('/', async (req, res) => {
  try {
    const { customer, items, notes } = req.body;

    // ── Validate customer ──
    if (!customer)             return res.status(400).json({ error: 'Customer details are required.' });
    if (!customer.name?.trim()) return res.status(400).json({ error: 'Customer name is required.' });
    if (!/^\d{10}$/.test(customer.phone)) return res.status(400).json({ error: 'Phone must be exactly 10 digits.' });
    if (!customer.address?.trim()) return res.status(400).json({ error: 'Delivery address is required.' });
    if (!/^\d{6}$/.test(customer.pincode)) return res.status(400).json({ error: 'Pincode must be exactly 6 digits.' });

    // ── Validate items ──
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Order must have at least one item.' });
    }
    for (const item of items) {
      if (!item.name || !item.price || !item.qty) {
        return res.status(400).json({ error: 'Each item must have name, price, and qty.' });
      }
    }

    // ── Calculate totals ──
    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const shipping = subtotal >= 999 ? 0 : 60;
    const total    = subtotal + shipping;

    const orderId = await generateOrderId();

    const order = await Order.create({
      orderId,
      customer: {
        name:    customer.name.trim(),
        phone:   customer.phone,
        address: customer.address.trim(),
        pincode: customer.pincode
      },
      items: items.map(i => ({
        productId: i.productId || '',
        name:      i.name,
        price:     i.price,
        qty:       i.qty,
        size:      i.size || '',
        emoji:     i.emoji || '🥻'
      })),
      subtotal,
      shipping,
      total,
      notes:         notes || '',
      paymentMethod: 'COD',
      status:        'Placed'
    });

    res.status(201).json({
      success: true,
      orderId: order.orderId,
      total:   order.total,
      message: 'Order placed successfully! We will call you to confirm.'
    });
  } catch (err) {
    console.error('POST /orders error:', err.message);
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ error: messages.join(', ') });
    }
    res.status(500).json({ error: 'Failed to place order. Please try again.' });
  }
});

// ── GET /api/orders/track/:query ─────────────────────────────
// Public — customer can track by Order ID (CH-XXXXXX) or phone number
router.get('/track/:query', async (req, res) => {
  try {
    const q = req.params.query.trim();
    const order = await Order.findOne({
      $or: [
        { orderId:          q },
        { 'customer.phone': q }
      ]
    });

    if (!order) {
      return res.status(404).json({
        error: 'No order found with that Order ID or phone number.'
      });
    }

    // Return a safe subset (don't expose internal IDs etc.)
    res.json({
      success: true,
      order: {
        orderId:  order.orderId,
        status:   order.status,
        total:    order.total,
        shipping: order.shipping,
        items:    order.items,
        customer: {
          name:  order.customer.name,
          phone: order.customer.phone
        },
        createdAt: order.createdAt
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to track order.' });
  }
});

// ── GET /api/orders/stats (admin only) ───────────────────────
// Dashboard stats — must come BEFORE /:id route
router.get('/stats', auth, async (req, res) => {
  try {
    const [totalOrders, totalProducts, recentOrders, revenueData] = await Promise.all([
      Order.countDocuments(),
      Product.countDocuments(),
      Order.find().sort({ createdAt: -1 }).limit(10),
      Order.aggregate([
        { $match: { status: { $ne: 'Cancelled' } } },
        { $group: { _id: null, revenue: { $sum: '$total' } } }
      ])
    ]);

    const pending   = await Order.countDocuments({ status: 'Placed' });
    const revenue   = revenueData[0]?.revenue || 0;

    res.json({
      success: true,
      stats: { totalOrders, totalProducts, revenue, pending },
      recentOrders
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load stats.' });
  }
});

// ── GET /api/orders (admin only) ─────────────────────────────
// All orders, newest first. Optional ?status=Placed filter.
router.get('/', auth, async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;

    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, orders });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch orders.' });
  }
});

// ── GET /api/orders/:id (admin only) ─────────────────────────
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found.' });
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch order.' });
  }
});

// ── PATCH /api/orders/:id/status (admin only) ────────────────
router.patch('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    const valid = ['Placed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];
    if (!valid.includes(status)) {
      return res.status(400).json({ error: `Status must be one of: ${valid.join(', ')}` });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!order) return res.status(404).json({ error: 'Order not found.' });

    res.json({ success: true, order, message: `Order status updated to "${status}".` });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update order status.' });
  }
});

module.exports = router;
