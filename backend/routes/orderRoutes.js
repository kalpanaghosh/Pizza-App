const express = require("express");
const router = express.Router();
const Order = require("../models/Order");

router.post("/", async (req, res) => {
  try {
    console.log("🔥 BODY:", req.body); // 👈 ADD

    const order = new Order({
      user: req.body.user, // 👈 important
      items: req.body.items,
      totalPrice: req.body.totalPrice,
      address: req.body.address,
    });

    console.log("🔥 ORDER BEFORE SAVE:", order); // 👈 ADD

    const savedOrder = await order.save();

    console.log("✅ ORDER SAVED:", savedOrder); // 👈 ADD

    res.json(savedOrder);
  } catch (err) {
    console.log("❌ ERROR:", err.message); // 👈 ADD
    res.status(500).json({ message: err.message });
  }
});
// ✅ GET ALL ORDERS
router.get("/", async (req, res) => {
  try {
    const orders = await Order.find();
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;