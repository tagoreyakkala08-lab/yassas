const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory products and cart
const products = [
  { id: 1, name: 'T-Shirt', price: 19.99, description: 'Comfortable cotton tee' },
  { id: 2, name: 'Mug', price: 9.99, description: 'Ceramic coffee mug' },
  { id: 3, name: 'Sticker Pack', price: 4.99, description: 'Set of 5 stickers' }
];

let cart = [];

app.get('/api/products', (req, res) => {
  res.json(products);
});

app.get('/api/cart', (req, res) => {
  res.json(cart);
});

app.post('/api/cart', (req, res) => {
  const { productId, qty } = req.body;
  if (!productId) return res.status(400).json({ error: 'productId required' });
  const product = products.find(p => p.id === productId);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  const existing = cart.find(item => item.product.id === productId);
  if (existing) {
    existing.qty = (existing.qty || 0) + (qty || 1);
  } else {
    cart.push({ product, qty: qty || 1 });
  }
  res.json(cart);
});

app.delete('/api/cart/:productId', (req, res) => {
  const id = Number(req.params.productId);
  cart = cart.filter(item => item.product.id !== id);
  res.json(cart);
});

app.post('/api/checkout', (req, res) => {
  // Dummy checkout: clear cart
  cart = [];
  res.json({ success: true, message: 'Checkout complete (demo)' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
