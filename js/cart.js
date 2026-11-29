// Корзина: массив выбранных товаров { id, qty }, хранится в localStorage.
const CART_STORAGE_KEY = 'kr4-cart';

// Чтение корзины. При пустом или повреждённом значении возвращаем пустой массив.
function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const data = raw ? JSON.parse(raw) : [];

    if (!Array.isArray(data)) {
      return [];
    }

    return data.filter((item) => Number.isInteger(item.id) && Number.isInteger(item.qty) && item.qty > 0);
  } catch (error) {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
  } catch (error) {
    console.warn('Не удалось сохранить корзину в localStorage.');
  }
}

let cartItems = loadCart();

// Цена товара с учётом скидки (calculateFinalPrice объявлена в main.js).
function getProductFinalPrice(product) {
  return Math.round(calculateFinalPrice(product.price, product.discountPercent));
}

// Общая сумма корзины через reduce.
function calculateCartTotal(items) {
  return items.reduce((sum, item) => {
    const product = products.find((p) => p.id === item.id);

    if (!product) {
      return sum;
    }

    return sum + getProductFinalPrice(product) * item.qty;
  }, 0);
}

// Общее количество единиц товара в корзине.
function countCartItems(items) {
  return items.reduce((sum, item) => sum + item.qty, 0);
}

function addToCart(productId) {
  const existing = cartItems.find((item) => item.id === productId);

  if (existing) {
    existing.qty += 1;
  } else {
    cartItems.push({ id: productId, qty: 1 });
  }

  saveCart();
  updateCartCount();
}

function removeFromCart(productId) {
  cartItems = cartItems.filter((item) => item.id !== productId);
  saveCart();
  updateCartCount();
}

// Изменение количества; при нуле товар удаляется.
function changeQuantity(productId, delta) {
  const item = cartItems.find((i) => i.id === productId);

  if (!item) {
    return;
  }

  item.qty += delta;

  if (item.qty <= 0) {
    removeFromCart(productId);
    return;
  }

  saveCart();
  updateCartCount();
}

function clearCart() {
  cartItems = [];
  saveCart();
  updateCartCount();
}

// Счётчик в шапке сайта (есть на всех страницах).
function updateCartCount() {
  document.querySelectorAll('[data-cart-count]').forEach((element) => {
    element.textContent = String(countCartItems(cartItems));
  });
}

// --- Страница cart.html ---
const cartList = document.querySelector('[data-cart-list]');
const cartTotal = document.querySelector('[data-cart-total]');
const cartEmpty = document.querySelector('[data-cart-empty]');
const cartSummary = document.querySelector('[data-cart-summary]');
const cartClearButton = document.querySelector('[data-cart-clear]');

function createCartItem(item, product) {
  const row = document.createElement('article');
  row.classList.add('cart-item');

  const title = document.createElement('h3');
  title.classList.add('cart-item__title');
  title.textContent = product.title;

  const price = document.createElement('p');
  price.classList.add('cart-item__price');
  price.textContent = `Цена: ${formatPrice(getProductFinalPrice(product))}`;

  const quantity = document.createElement('div');
  quantity.classList.add('cart-item__quantity');

  const minus = document.createElement('button');
  minus.type = 'button';
  minus.textContent = '−';
  minus.setAttribute('aria-label', `Уменьшить количество: ${product.title}`);
  minus.dataset.action = 'decrease';
  minus.dataset.productId = String(product.id);

  const qty = document.createElement('span');
  qty.textContent = String(item.qty);

  const plus = document.createElement('button');
  plus.type = 'button';
  plus.textContent = '+';
  plus.setAttribute('aria-label', `Увеличить количество: ${product.title}`);
  plus.dataset.action = 'increase';
  plus.dataset.productId = String(product.id);

  quantity.append(minus, qty, plus);

  const subtotal = document.createElement('p');
  subtotal.classList.add('cart-item__subtotal');
  subtotal.textContent = `Сумма: ${formatPrice(getProductFinalPrice(product) * item.qty)}`;

  const remove = document.createElement('button');
  remove.type = 'button';
  remove.classList.add('cart-item__remove');
  remove.textContent = 'Удалить';
  remove.dataset.action = 'remove';
  remove.dataset.productId = String(product.id);

  row.append(title, price, quantity, subtotal, remove);

  return row;
}

function renderCart() {
  if (!cartList) {
    return;
  }

  cartList.textContent = '';

  cartItems.forEach((item) => {
    const product = products.find((p) => p.id === item.id);

    if (product) {
      cartList.append(createCartItem(item, product));
    }
  });

  const isEmpty = cartList.children.length === 0;

  if (cartEmpty) {
    cartEmpty.hidden = !isEmpty;
  }

  if (cartSummary) {
    cartSummary.hidden = isEmpty;
  }

  if (cartTotal) {
    cartTotal.textContent = `Итого: ${formatPrice(calculateCartTotal(cartItems))}`;
  }
}

if (cartList) {
  cartList.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');

    if (!button) {
      return;
    }

    const productId = Number(button.dataset.productId);

    if (button.dataset.action === 'increase') {
      changeQuantity(productId, 1);
    } else if (button.dataset.action === 'decrease') {
      changeQuantity(productId, -1);
    } else if (button.dataset.action === 'remove') {
      removeFromCart(productId);
    }

    renderCart();
  });
}

if (cartClearButton) {
  cartClearButton.addEventListener('click', () => {
    clearCart();
    renderCart();
  });
}

updateCartCount();
renderCart();
