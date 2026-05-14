const express = require('express');
const router = express.Router();
const Inventory = require('../models/Inventory');

// GET /api/inventory
// Returns { bases: [], sauces: [], cheeses: [], veggies: [] }
router.get('/', async (req, res) => {
  try {
    const items = await Inventory.find();
    
    const formatItem = (item) => ({
      _id: item._id,
      name: item.ingredient,
      category: item.category + 's',
      stock: item.quantity,
      threshold: item.minThreshold
    });

    const inventory = {
      bases: items.filter(i => i.category === 'base').map(formatItem),
      sauces: items.filter(i => i.category === 'sauce').map(formatItem),
      cheeses: items.filter(i => i.category === 'cheese').map(formatItem),
      veggies: items.filter(i => i.category === 'veggies').map(formatItem)
    };

    res.json(inventory);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
