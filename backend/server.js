require('dotenv').config();
const express = require('express');
const cors = require("cors");
const connectDB = require('./config/db');
const adminRoutes = require("./routes/adminRoutes");

const app = express();
connectDB();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("API working");
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/pizzas', require('./routes/pizzaRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/payment', require('./routes/paymentRoutes'));
app.use('/api/inventory', require('./routes/inventoryRoutes'));
app.use("/api/admin", adminRoutes);

app.use((err, req, res, next) => {
  res.status(500).json({ message: err.message });
});
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
