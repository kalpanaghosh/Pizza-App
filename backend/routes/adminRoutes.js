const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const auth = require("../middleware/auth");
const admin = require("../middleware/adminMiddleware");
const sendEmail = require("../utils/sendEmail");

// all orders
router.get("/orders", async (req, res) => {
  const orders = await Order.find().populate("user");
  res.json(orders);
});

router.put("/order/:id", async (req, res) => {
  try {
    console.log("COLLECTION NAME:", Order.collection.name);
    console.log("ID FROM FRONTEND:", req.params.id);
    
    const allOrders = await Order.find();
    console.log("ALL ORDERS:", allOrders);

    const order = await Order.findById(req.params.id);
    console.log("FOUND ORDER:", order);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    order.status = req.body.status;
    await order.save();

    res.json(order);
  } catch (err) {
    console.log("ERROR:", err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

