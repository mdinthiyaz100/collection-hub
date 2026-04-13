// models/Order.js
const mongoose = require('mongoose');

// Each item the customer ordered
const OrderItemSchema = new mongoose.Schema({
  productId:   { type: String, default: '' },
  name:        { type: String, required: true },
  price:       { type: Number, required: true },
  qty:         { type: Number, required: true, min: 1 },
  size:        { type: String, default: '' },
  emoji:       { type: String, default: '🥻' }
}, { _id: false });

// Main order
const OrderSchema = new mongoose.Schema({
  orderId: {
    type:     String,
    unique:   true,
    required: true
  },
  customer: {
    name:    { type: String, required: [true, 'Customer name is required'] },
    phone:   { type: String, required: [true, 'Phone number is required'],
               match: [/^\d{10}$/, 'Phone must be 10 digits'] },
    address: { type: String, required: [true, 'Delivery address is required'] },
    pincode: { type: String, required: [true, 'Pincode is required'],
               match: [/^\d{6}$/, 'Pincode must be 6 digits'] }
  },
  items:   { type: [OrderItemSchema], required: true, validate: v => v.length > 0 },
  subtotal: { type: Number, required: true },
  shipping: { type: Number, default: 0 },
  total:    { type: Number, required: true },
  status: {
    type:    String,
    enum:    ['Placed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'],
    default: 'Placed'
  },
  paymentMethod: { type: String, default: 'COD' },
  notes: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Order', OrderSchema);
