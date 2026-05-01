const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
  items: [{
    pizza:    { type: mongoose.Schema.Types.ObjectId, ref: 'Pizza', required: true },
    quantity: { type: Number, default: 1 },
  }],
  totalPrice: { type: Number, required: true },
  status:          { type: String, enum: ['pending', 'preparing', 'delivered', 'cancelled', 'paid'], default: 'pending' },
  address:         { type: String, required: true },
  razorpayOrderId: { type: String },
}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema, "orders");
