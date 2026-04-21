const menuData = [
  {
    category: 'Soups',
    items: [
      { id: 's1', name: 'Tomato Soup', price: 120, icon: '🍅' },
      { id: 's2', name: 'Hot and Sour Soup', price: 130, icon: '🥣' },
      { id: 's3', name: 'Manchow Soup', price: 140, icon: '🍜' }
    ]
  },
  {
    category: 'Starters',
    items: [
      { id: 'st1', name: 'Veg Manchurian', price: 290, icon: '🥢' },
      { id: 'st2', name: 'Gobi Manchurian', price: 240, icon: '🥦' },
      { id: 'st3', name: 'Paneer Chilli', price: 230, icon: '🧀' },
      { id: 'st4', name: 'Mushroom Chilli', price: 250, icon: '🍄' }
    ]
  },
  {
    category: 'Main Course - Breads',
    items: [
      { id: 'b1', name: 'Butter Naan', price: 60, icon: '🫓' },
      { id: 'b2', name: 'Naan', price: 50, icon: '🫓' },
      { id: 'b3', name: 'Kulcha', price: 60, icon: '🫓' },
      { id: 'b4', name: 'Phulka', price: 40, icon: '🫓' }
    ]
  },
  {
    category: 'Main Course - Indian Curries',
    items: [
      { id: 'c1', name: 'Veg Curry', price: 230, icon: '🍛' },
      { id: 'c2', name: 'Veg Kolhapuri', price: 280, icon: '🍲' },
      { id: 'c3', name: 'Paneer Butter Masala', price: 300, icon: '🧈' }
    ]
  },
  {
    category: 'Main Course - Biryanis',
    items: [
      { id: 'bi1', name: 'Paneer Biryani', price: 340, icon: '🥘' },
      { id: 'bi2', name: 'Mushroom Biryani', price: 440, icon: '🥘' }
    ]
  }
];

let cart = {};

// Flatten menu for quick lookup
const itemsMap = {};
menuData.forEach(cat => {
  cat.items.forEach(item => {
    itemsMap[item.id] = item;
  });
});

// Init
document.addEventListener('DOMContentLoaded', () => {
  renderMenu();
  setupEventListeners();
});

function renderMenu() {
  const container = document.getElementById('menu-container');
  container.innerHTML = '';

  menuData.forEach(cat => {
    const section = document.createElement('section');
    section.className = 'menu-section';

    const title = document.createElement('h2');
    title.className = 'section-title';
    title.textContent = cat.category;
    section.appendChild(title);

    const grid = document.createElement('div');
    grid.className = 'menu-grid';

    cat.items.forEach(item => {
      const gty = cart[item.id] || 0;

      const card = document.createElement('div');
      card.className = 'menu-card';
      card.innerHTML = `
        <div class="item-header">
          <div class="item-icon">${item.icon}</div>
        </div>
        <div class="item-info">
          <h3>${item.name}</h3>
          <p class="item-price">₹${item.price}</p>
        </div>
        <div class="item-actions">
          <button class="qty-btn minus" data-id="${item.id}">
            <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20 12H4"></path></svg>
          </button>
          <span class="qty-display" id="qty-${item.id}">${gty}</span>
          <button class="qty-btn plus" data-id="${item.id}">
            <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"></path></svg>
          </button>
        </div>
      `;
      grid.appendChild(card);
    });

    section.appendChild(grid);
    container.appendChild(section);
  });
}

function setupEventListeners() {
  document.getElementById('menu-container').addEventListener('click', (e) => {
    const btn = e.target.closest('.qty-btn');
    if (!btn) return;

    const id = btn.getAttribute('data-id');
    if (btn.classList.contains('plus')) {
      updateCart(id, 1);
    } else if (btn.classList.contains('minus')) {
      updateCart(id, -1);
    }
  });

  document.getElementById('floating-cart').addEventListener('click', () => {
    openModal();
  });

  document.getElementById('close-modal').addEventListener('click', () => {
    closeModal();
  });

  document.getElementById('cart-modal').addEventListener('click', (e) => {
    if (e.target.id === 'cart-modal') closeModal();
  });

  // Also handle minus/plus inside cart
  document.getElementById('cart-items').addEventListener('click', (e) => {
    const btn = e.target.closest('.qty-btn');
    if (!btn) return;
    const id = btn.getAttribute('data-id');
    if (btn.classList.contains('plus')) {
      updateCart(id, 1);
    } else if (btn.classList.contains('minus')) {
      updateCart(id, -1);
    }
  });

  document.getElementById('order-form').addEventListener('submit', placeOrder);
}

function updateCart(id, change) {
  if (!cart[id]) cart[id] = 0;
  cart[id] += change;
  if (cart[id] < 0) cart[id] = 0;

  // Update UI on menu
  const qtyDisplay = document.getElementById(`qty-${id}`);
  if (qtyDisplay) qtyDisplay.textContent = cart[id];

  // If modal is open, re-render cart elements
  if (!document.getElementById('cart-modal').classList.contains('hidden')) {
    renderCartItems();
  }

  updateCartFloat();
}

function updateCartFloat() {
  let totalQty = 0;
  let totalPrice = 0;

  Object.entries(cart).forEach(([id, qty]) => {
    if (qty > 0) {
      totalQty += qty;
      totalPrice += itemsMap[id].price * qty;
    }
  });

  const floatBtn = document.getElementById('floating-cart');
  const badge = document.getElementById('cart-badge');
  const floatTotal = document.getElementById('cart-float-total');

  if (totalQty > 0) {
    floatBtn.classList.remove('hidden');
    badge.textContent = totalQty;
    floatTotal.textContent = `₹${totalPrice}`;
  } else {
    floatBtn.classList.add('hidden');
  }
}

function openModal() {
  renderCartItems();
  document.getElementById('cart-modal').classList.remove('hidden');
}

function closeModal() {
  document.getElementById('cart-modal').classList.add('hidden');
}

function renderCartItems() {
  const container = document.getElementById('cart-items');
  const summaryBox = document.getElementById('cart-summary');
  const emptyMsg = document.getElementById('empty-cart-msg');
  const orderForm = document.getElementById('order-form');
  const totalPriceEl = document.getElementById('cart-total-price');

  container.innerHTML = '';

  let totalQty = 0;
  let totalPrice = 0;

  Object.entries(cart).forEach(([id, qty]) => {
    if (qty > 0) {
      const item = itemsMap[id];
      totalQty += qty;
      const subtotal = item.price * qty;
      totalPrice += subtotal;

      const div = document.createElement('div');
      div.className = 'cart-item';
      div.innerHTML = `
        <div class="cart-item-info">
          <div class="cart-item-name">${item.icon} ${item.name}</div>
          <div class="cart-item-price">₹${item.price} x ${qty} = ₹${subtotal}</div>
        </div>
        <div class="item-actions" style="margin-top: 0;">
          <button class="qty-btn minus" data-id="${id}">
            <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20 12H4"></path></svg>
          </button>
          <span class="qty-display">${qty}</span>
          <button class="qty-btn plus" data-id="${id}">
            <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"></path></svg>
          </button>
        </div>
      `;
      container.appendChild(div);
    }
  });

  const submitBtn = orderForm.querySelector('button[type="submit"]');

  if (totalQty > 0) {
    emptyMsg.style.display = 'none';
    summaryBox.classList.remove('hidden');
    orderForm.classList.remove('hidden');
    totalPriceEl.textContent = `₹${totalPrice}`;
    if (submitBtn) submitBtn.disabled = false;
  } else {
    emptyMsg.style.display = 'block';
    summaryBox.classList.add('hidden');
    orderForm.classList.add('hidden');
    if (submitBtn) submitBtn.disabled = true;
  }
}

function placeOrder(e) {
  e.preventDefault();
  const name = document.getElementById('customerName').value.trim();
  const mobile = document.getElementById('mobileNumber').value.trim();

  if (!name || !mobile) return;

  // Check if cart is empty
  let totalQty = 0;
  Object.values(cart).forEach(qty => totalQty += qty);
  if (totalQty === 0) return;

  let msg = `Order Details:\n`;
  msg += `Name: ${name}\n`;
  msg += `Mobile: ${mobile}\n\n`;
  msg += `Items:\n`;

  let total = 0;
  Object.keys(cart).forEach(id => {
    if (cart[id] > 0) {
      const item = itemsMap[id];
      total += item.price * cart[id];
      msg += `${item.name} x ${cart[id]}\n`;
    }
  });

  msg += `\nTotal: ₹${total}`;

  // Default demo restaurant number
  const restaurantNumber = "9391068655";

  const encodedMsg = encodeURIComponent(msg);
  const waUrl = `https://wa.me/${restaurantNumber}?text=${encodedMsg}`;

  window.open(waUrl, '_blank');
}
