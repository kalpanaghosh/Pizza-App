const router = require('express').Router();
const Pizza = require("../models/Pizza");
const { createPizza, getPizzas } = require('../controllers/pizzaController');
const auth = require('../middleware/auth');

router.get("/", async (req, res) => {
  const pizzas = await Pizza.find();
  res.json(pizzas);
});
router.post('/', auth, createPizza);

module.exports = router;
