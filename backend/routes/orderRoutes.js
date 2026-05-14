const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const Pizza = require("../models/Pizza");
const Inventory = require("../models/Inventory");
const sendEmail = require("../utils/sendEmail");
const auth = require("../middleware/auth");
const User = require("../models/User");

router.post("/", auth, async (req, res) => {
  try {
    const { items, totalPrice, address, phone } = req.body;
    
    // Fetch user for email
    const user = await User.findById(req.user.id);

    const order = new Order({
      user: req.user.id,
      items,
      totalPrice,
      address,
      phone: phone || user?.phone || "0000000000"
    });

    const savedOrder = await order.save();

    // Reduce inventory
    for (const item of items) {
      let base, sauce, cheese, veggies = [];
      if (item.isCustom && item.customDetails) {
        base = item.customDetails.base;
        sauce = item.customDetails.sauce;
        cheese = item.customDetails.cheese;
        veggies = item.customDetails.veggies || [];
      } else if (item.pizza) {
        const pizza = await Pizza.findById(item.pizza);
        if (pizza) {
          base = pizza.base;
          sauce = pizza.sauce;
          cheese = pizza.cheese;
          veggies = pizza.veggies || [];
        }
      }

      const ingredients = [base, sauce, cheese, ...veggies].filter(Boolean);
      for (const ingredient of ingredients) {
        const invItem = await Inventory.findOne({ ingredient });
        if (invItem) {
          invItem.quantity = Math.max(0, invItem.quantity - item.quantity);
          await invItem.save();
          if (invItem.quantity <= invItem.minThreshold) {
            try {
              await sendEmail(
                "admin@pizzahub.com",
                "Low Stock Alert: " + invItem.ingredient,
                `Alert: The stock for ${invItem.ingredient} is running low (${invItem.quantity} left). Please restock.`
              );
            } catch (emailErr) {
              console.error("Email error:", emailErr);
            }
          }
        }
      }
    }

    if (user && user.email) {
      try {
        await sendEmail(
          user.email,
          "Order Confirmed - PizzaHub",
          `Your pizza order (#${savedOrder._id.toString().slice(-6)}) has been placed successfully! Total: ₹${totalPrice}.`
        );
      } catch (emailErr) {
        console.error("Email error:", emailErr);
      }
    }

    res.status(201).json(savedOrder);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/", auth, async (req, res) => {
  try {
    let filter = { user: req.user.id };
    if (req.user.role === 'admin') {
      filter = {};
    }
    const orders = await Order.find(filter).populate('user').sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/:id", auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('user');
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (req.user.role !== 'admin' && order.user._id.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;