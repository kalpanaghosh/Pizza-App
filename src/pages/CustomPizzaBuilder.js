import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useCart } from '../App';

const OPTIONS = {
  bases: [
    { name: 'Thin Crust', price: 100 },
    { name: 'Pan Pizza', price: 120 },
    { name: 'Cheese Burst', price: 150 },
    { name: 'Wheat Thin', price: 110 },
    { name: 'Stuffed Crust', price: 180 }
  ],
  sauces: [
    { name: 'Classic Tomato', price: 0 },
    { name: 'Spicy Marinara', price: 20 },
    { name: 'Pesto', price: 40 },
    { name: 'BBQ', price: 30 },
    { name: 'White Garlic', price: 35 }
  ],
  cheeses: ['Mozzarella', 'Cheddar', 'Vegan Cheese'],
  veggies: [
    { name: 'Mushrooms', price: 40 },
    { name: 'Olives', price: 40 },
    { name: 'Onions', price: 20 },
    { name: 'Bell Peppers', price: 30 },
    { name: 'Paneer', price: 60 }
  ]
};

export default function CustomPizzaBuilder() {
  const { addToCart } = useCart();
  const [selection, setSelection] = useState({
    base: OPTIONS.bases[1], // Pan Pizza default
    sauce: OPTIONS.sauces[0],
    cheese: OPTIONS.cheeses[0],
    veggies: []
  });

  const toggleVeggie = (veg) => {
    setSelection(prev => ({
      ...prev,
      veggies: prev.veggies.find(v => v.name === veg.name)
        ? prev.veggies.filter(v => v.name !== veg.name)
        : [...prev.veggies, veg]
    }));
  };

  const totalPrice = selection.base.price + selection.sauce.price + selection.veggies.reduce((sum, v) => sum + v.price, 0);

  const handleAdd = () => {
    const customPizza = {
      _id: `custom-${Date.now()}`,
      name: 'Custom Masterpiece',
      base: selection.base.name,
      sauce: selection.sauce.name,
      cheese: selection.cheese,
      veggies: selection.veggies.map(v => v.name),
      price: totalPrice,
      isCustom: true
    };
    addToCart(customPizza);
  };

  return (
    <div className="builder-container" style={{ padding: '80px 5%', background: 'var(--bg-color)', maxWidth: '1400px', margin: '0 auto', width: '100%' }}>
      <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Build Your Own Pizza</motion.h1>
      
      <div className="builder-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '40px' }}>
        <div className="options-side">
          <section>
            <h3>1. Choose Base</h3>
            <div className="option-group">
              {OPTIONS.bases.map(b => (
                <button key={b.name} className={`choice-btn ${selection.base.name === b.name ? 'active' : ''}`}
                  onClick={() => setSelection({ ...selection, base: b })}>
                  {b.name} (+₹{b.price})
                </button>
              ))}
            </div>
          </section>

          <section style={{ marginTop: '20px' }}>
            <h3>2. Select Sauce</h3>
            <div className="option-group">
              {OPTIONS.sauces.map(s => (
                <button key={s.name} className={`choice-btn ${selection.sauce.name === s.name ? 'active' : ''}`}
                  onClick={() => setSelection({ ...selection, sauce: s })}>{s.name} (+₹{s.price})</button>
              ))}
            </div>
          </section>

          <section style={{ marginTop: '20px' }}>
            <h3>3. Add Veggies</h3>
            <div className="option-group">
              {OPTIONS.veggies.map(v => (
                <button key={v.name} className={`choice-btn ${selection.veggies.find(sv => sv.name === v.name) ? 'active' : ''}`}
                  onClick={() => toggleVeggie(v)}>{v.name} (+₹{v.price})</button>
              ))}
            </div>
          </section>
        </div>

        <div className="summary-side" style={{ background: '#fff', padding: '20px', borderRadius: '15px', boxShadow: 'var(--shadow-md)' }}>
          <h3>Order Summary</h3>
          <div className="summary-item">Base: {selection.base.name}</div>
          <div className="summary-item">Sauce: {selection.sauce.name}</div>
          <div className="summary-item">Cheese: {selection.cheese}</div>
          <div className="summary-item">Veggies: {selection.veggies.map(v => v.name).join(', ') || 'None'}</div>
          <hr />
          <div className="total-row" style={{ fontSize: '24px', fontWeight: 'bold' }}>Total: ₹{totalPrice}</div>
          <button className="btn-primary" onClick={handleAdd} style={{ width: '100%', marginTop: '20px' }}>Add to Cart</button>
        </div>
      </div>
      <style>{`
        .choice-btn { padding: 10px 20px; margin: 5px; border: 1px solid #ddd; border-radius: 20px; cursor: pointer; background: #fff; }
        .choice-btn.active { background: var(--orange); color: white; border-color: var(--orange); }
        @media (max-width: 768px) {
          .builder-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}