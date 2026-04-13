// routes/products.js
// PUBLIC:  GET  /api/products          → list all (with optional filters)
// PUBLIC:  GET  /api/products/:id      → single product
// ADMIN:   POST /api/products          → add product
// ADMIN:   PUT  /api/products/:id      → update product
// ADMIN:   DELETE /api/products/:id   → delete product

const express = require('express');
const Product = require('../models/Product');
const auth    = require('../middleware/auth');

const router = express.Router();

// ── GET /api/products ────────────────────────────────────────
// Query params: ?category=Cotton Sarees  ?search=silk  ?featured=true
router.get('/', async (req, res) => {
  try {
    const { category, search, featured } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }
    if (featured === 'true') {
      filter.featured = true;
    }
    if (search) {
      filter.$or = [
        { name:        { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { category:    { $regex: search, $options: 'i' } }
      ];
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: products.length, products });
  } catch (err) {
    console.error('GET /products error:', err.message);
    res.status(500).json({ error: 'Failed to fetch products.' });
  }
});

// ── GET /api/products/:id ────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found.' });
    res.json({ success: true, product });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch product.' });
  }
});

// ── POST /api/products (admin only) ─────────────────────────
router.post('/', auth, async (req, res) => {
  try {
    const { name, category, price, mrp, description, imageUrl, emoji, sizes, featured } = req.body;

    // Validate required fields
    if (!name || !category || !price || !description) {
      return res.status(400).json({ error: 'name, category, price, and description are required.' });
    }

    const product = await Product.create({
      name: name.trim(),
      category,
      price: parseFloat(price),
      mrp:   parseFloat(mrp) || 0,
      description: description.trim(),
      imageUrl: imageUrl?.trim() || '',
      emoji:    emoji || '🥻',
      sizes:    Array.isArray(sizes) ? sizes : [],
      featured: featured === true || featured === 'true'
    });

    res.status(201).json({ success: true, product, message: 'Product added successfully.' });
  } catch (err) {
    console.error('POST /products error:', err.message);
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ error: messages.join(', ') });
    }
    res.status(500).json({ error: 'Failed to create product.' });
  }
});

// ── PUT /api/products/:id (admin only) ──────────────────────
router.put('/:id', auth, async (req, res) => {
  try {
    const { name, category, price, mrp, description, imageUrl, emoji, sizes, featured, inStock } = req.body;

    const updateData = {};
    if (name)        updateData.name        = name.trim();
    if (category)    updateData.category    = category;
    if (price)       updateData.price       = parseFloat(price);
    if (mrp !== undefined) updateData.mrp   = parseFloat(mrp) || 0;
    if (description) updateData.description = description.trim();
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl.trim();
    if (emoji)       updateData.emoji       = emoji;
    if (sizes)       updateData.sizes       = Array.isArray(sizes) ? sizes : [];
    if (featured !== undefined) updateData.featured = featured === true || featured === 'true';
    if (inStock !== undefined)  updateData.inStock  = inStock === true || inStock === 'true';

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );
    if (!product) return res.status(404).json({ error: 'Product not found.' });

    res.json({ success: true, product, message: 'Product updated successfully.' });
  } catch (err) {
    console.error('PUT /products error:', err.message);
    res.status(500).json({ error: 'Failed to update product.' });
  }
});

// ── DELETE /api/products/:id (admin only) ───────────────────
router.delete('/:id', auth, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found.' });
    res.json({ success: true, message: `"${product.name}" deleted successfully.` });
  } catch (err) {
    console.error('DELETE /products error:', err.message);
    res.status(500).json({ error: 'Failed to delete product.' });
  }
});

module.exports = router;
