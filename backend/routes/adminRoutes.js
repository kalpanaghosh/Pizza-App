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
    const order = await Order.findById(req.params.id).populate("user");
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    order.status = req.body.status || "delivered";
    await order.save();

    if (order.user && order.user.email) {
      await sendEmail(
        order.user.email,
        "Order Status Update - PizzaHub",
        `Your order (#${order._id.toString().slice(-6)}) status has been updated to: ${order.status}.`
      );
    }

    res.json(order);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
});

// Update Inventory Stock
router.put("/inventory/:category/:id", async (req, res) => {
  try {
    const Inventory = require("../models/Inventory");
    const item = await Inventory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }
    item.quantity = req.body.stock;
    await item.save();

    // Check low stock
    if (item.quantity <= item.minThreshold) {
      await sendEmail(
        "admin@pizzahub.com",
        "Low Stock Alert: " + item.ingredient,
        `Alert: The stock for ${item.ingredient} is running low (${item.quantity} left). Please restock.`
      );
    }
    res.json(item);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
