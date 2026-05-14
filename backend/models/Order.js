const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    pizza:    { type: mongoose.Schema.Types.ObjectId, ref: 'Pizza' },
    name:     { type: String },
    price:    { type: Number },
    quantity: { type: Number, default: 1 },
    isCustom: { type: Boolean, default: false },
    customDetails: {
      base: String,
      sauce: String,
      cheese: String,
      veggies: [String]
    }
  }],
  totalPrice: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['received', 'preparing', 'in_kitchen', 'out_for_delivery', 'delivered', 'cancelled'], 
    default: 'received' 
  },
  address:         { type: String, required: true },
  phone:           { type: String, required: true },
  paymentMethod:   { type: String, enum: ['razorpay', 'cod'], default: 'razorpay' },
  paymentStatus:   { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
  razorpayOrderId: { type: String },
  razorpayPaymentId: { type: String },
  statusHistory: [{
    status: String,
    timestamp: { type: Date, default: Date.now },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  }],
  estimatedDeliveryTime: { type: Number, default: 30 },
  notes: { type: String }
}, { timestamps: true });

// Add status to history before saving
orderSchema.pre('save', function(next) {
  if (this.isModified('status')) {
    this.statusHistory.push({
      status: this.status,
      timestamp: new Date()
    });
  }
  next();
});

module.exports = mongoose.model("Order", orderSchema, "orders");
