const mongoose = require('mongoose');

const pizzaSchema = new mongoose.Schema({
  base:   { type: String, required: true },
  sauce:  { type: String, required: true },
  cheese: { type: String, required: true },
  veggies: [{ type: String }],
  price:  { type: Number, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Pizza', pizzaSchema);
