// models/Product.js
const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Cotton Sarees', 'Fancy Sarees', 'Ethnic Wears', 'Low Cost Sarees', 'Ready Made Blouses']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [1, 'Price must be at least ₹1']
  },
  mrp: {
    type: Number,
    default: 0
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true
  },
  imageUrl: {
    type: String,
    default: ''
  },
  emoji: {
    type: String,
    default: '🥻'
  },
  sizes: {
    type: [String],
    default: []
  },
  featured: {
    type: Boolean,
    default: false
  },
  inStock: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Product', ProductSchema);
