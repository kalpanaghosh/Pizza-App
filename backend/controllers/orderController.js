const Order = require('../models/Order');
const Pizza = require('../models/Pizza');

exports.placeOrder = async (req, res) => {
  try {
    const { items, address } = req.body;

    const pizzaIds = items.map((i) => i.pizza);
    const pizzas = await Pizza.find({ _id: { $in: pizzaIds } });
    const pizzaMap = Object.fromEntries(pizzas.map((p) => [p._id.toString(), p.price]));

    const totalPrice = items.reduce((sum, item) => {
      return sum + (pizzaMap[item.pizza] || 0) * item.quantity;
    }, 0);

    const order = await Order.create({ user: req.user.id, items, totalPrice, address });
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getOrders = async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { user: req.user.id };
    const orders = await Order.find(filter).populate('user', 'name email').populate('items.pizza', 'base sauce cheese veggies price');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
