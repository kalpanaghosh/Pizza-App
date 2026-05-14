const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  ingredient: { type: String, required: true, unique: true },
  quantity:   { type: Number, required: true, default: 0 },
  unit:       { type: String, required: true },
  minThreshold: { type: Number, default: 10 },
  maxCapacity: { type: Number, default: 100 },
  pricePerUnit: { type: Number, default: 0 },
  category: { type: String, enum: ['base', 'sauce', 'cheese', 'veggies', 'other'], default: 'other' },
  isLowStock: { type: Boolean, default: false },
  lastRestocked: { type: Date },
  supplier: { type: String },
}, { timestamps: true });

// Check low stock before saving
inventorySchema.pre('save', function(next) {
  this.isLowStock = this.quantity <= this.minThreshold;
  next();
});

module.exports = mongoose.model('Inventory', inventorySchema);
