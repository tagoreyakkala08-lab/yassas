async function fetchProducts() {
  const res = await fetch('/api/products');
  return res.json();
}

async function fetchCart() {
  const res = await fetch('/api/cart');
  return res.json();
}

function formatPrice(n) {
  return '$' + n.toFixed(2);
}

async function renderProducts() {
  const products = await fetchProducts();
  const container = document.getElementById('products');
  container.innerHTML = '';
  products.forEach(p => {
    const card = document.createElement('div');
    card.className = 'product';
    card.innerHTML = `
      <h3>${p.name}</h3>
      <p>${p.description}</p>
      <div class="price">${formatPrice(p.price)}</div>
      <button data-id="${p.id}">Add to cart</button>
    `;
    card.querySelector('button').addEventListener('click', () => addToCart(p.id));
    container.appendChild(card);
  });
}

async function renderCart() {
  const cart = await fetchCart();
  const summary = document.getElementById('cart-count');
  const cartNode = document.getElementById('cart');
  const totalItems = cart.reduce((s, i) => s + i.qty, 0);
  summary.textContent = totalItems;
  if (cart.length === 0) {
    cartNode.innerHTML = '<h2>Cart</h2><p>Empty</p>';
    return;
  }
  cartNode.innerHTML = '<h2>Cart</h2>' + cart.map(i => `
    <div class="cart-item">
      <strong>${i.product.name}</strong>
      <div>${i.qty} × ${formatPrice(i.product.price)}</div>
      <button data-id="${i.product.id}" class="remove">Remove</button>
    </div>
  `).join('') + '<button id="checkout">Checkout</button>';
  cartNode.querySelectorAll('.remove').forEach(btn => {
    btn.addEventListener('click', () => removeFromCart(Number(btn.dataset.id)));
  });
  document.getElementById('checkout').addEventListener('click', checkout);
}

async function addToCart(productId) {
  await fetch('/api/cart', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ productId, qty: 1 }) });
  renderCart();
}

async function removeFromCart(productId) {
  await fetch(`/api/cart/${productId}`, { method: 'DELETE' });
  renderCart();
}

async function checkout() {
  const res = await fetch('/api/checkout', { method: 'POST' });
  const data = await res.json();
  alert(data.message || 'Checked out');
  renderCart();
}

async function init() {
  await renderProducts();
  await renderCart();
}

window.addEventListener('DOMContentLoaded', init);
