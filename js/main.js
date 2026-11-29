// Элементы страницы. Модальное окно есть только на главной.
const orderDialog = document.getElementById('order-dialog');
const orderButtons = document.querySelectorAll('.product-card__button[data-product]');
const closeDialogButton = document.getElementById('close-order-dialog');
const selectedProductInput = document.getElementById('selected-product');
const selectedProductName = document.getElementById('selected-product-name');
const successMessage = document.getElementById('success-message');

let successTimer;

// Русский текст ошибки в зависимости от того, какое правило нарушено.
function getErrorMessage(field) {
  const state = field.validity;

  if (state.valueMissing) {
    if (field.type === 'checkbox') return 'Необходимо согласие на обработку данных.';
    if (field.tagName === 'SELECT') return 'Выберите тему заявки.';
    return 'Заполните это поле.';
  }
  if (state.typeMismatch) return 'Введите корректный e-mail, например example@mail.ru.';
  if (state.tooShort) return `Минимум символов: ${field.minLength}.`;
  if (state.patternMismatch) return 'Введите телефон в формате +7 (900) 000-00-00.';
  return 'Проверьте значение поля.';
}

// Показываем ошибку: рамка (aria-invalid) и текст под полем.
function showError(field) {
  const errorId = `${field.id}-error`;
  let error = document.getElementById(errorId);

  if (!error) {
    error = document.createElement('small');
    error.id = errorId;
    error.className = 'order-form__error';
    error.setAttribute('role', 'alert');
    field.closest('.order-form__field').append(error);
  }

  error.textContent = getErrorMessage(field);
  field.setAttribute('aria-invalid', 'true');
  // Подсказку формата (если есть) оставляем в описании вместе с ошибкой.
  const base = field.dataset.baseDescribedby;
  field.setAttribute('aria-describedby', base ? `${base} ${errorId}` : errorId);
}

// Убираем ошибку у поля.
function clearError(field) {
  field.removeAttribute('aria-invalid');
  if (field.dataset.baseDescribedby) {
    field.setAttribute('aria-describedby', field.dataset.baseDescribedby);
  } else {
    field.removeAttribute('aria-describedby');
  }
  const error = document.getElementById(`${field.id}-error`);
  if (error) error.remove();
}

// Поля формы, которые проверяются браузером.
function getFields(form) {
  const fields = Array.from(form.querySelectorAll('input, select, textarea')).filter((field) => field.willValidate);
  // Запоминаем исходный aria-describedby (подсказка формата телефона).
  fields.forEach((field) => {
    if (field.dataset.baseDescribedby === undefined && field.hasAttribute('aria-describedby')) {
      field.dataset.baseDescribedby = field.getAttribute('aria-describedby');
    }
  });
  return fields;
}

// Уведомление об успехе: показываем и скрываем через 5 секунд.
function showSuccess() {
  if (!successMessage) return;
  successMessage.hidden = false;
  clearTimeout(successTimer);
  successTimer = setTimeout(() => {
    successMessage.hidden = true;
  }, 5000);
}

if (orderDialog) {
  orderButtons.forEach((button) => {
    button.addEventListener('click', () => {
      // Записываем товар в скрытое поле и показываем его в заголовке окна.
      selectedProductInput.value = button.dataset.product;
      selectedProductName.textContent = button.dataset.product;
      document.getElementById('dialog-topic').value = 'product';
      orderDialog.showModal();
    });
  });

  closeDialogButton.addEventListener('click', () => orderDialog.close());

  // Клик по затемнённому фону (за пределами окна) закрывает окно.
  orderDialog.addEventListener('click', (event) => {
    const rect = orderDialog.getBoundingClientRect();
    const inside = event.clientX >= rect.left && event.clientX <= rect.right
      && event.clientY >= rect.top && event.clientY <= rect.bottom;
    if (event.target === orderDialog && !inside) orderDialog.close();
  });

  orderDialog.addEventListener('close', () => {
    getFields(orderDialog.querySelector('.order-form')).forEach(clearError);
  });
}

document.querySelectorAll('.order-form:not(#order-form)').forEach((form) => {
  const fields = getFields(form);

  fields.forEach((field) => {
    const eventName = field.type === 'checkbox' || field.tagName === 'SELECT' ? 'change' : 'input';
    field.addEventListener(eventName, () => {
      if (!field.hasAttribute('aria-invalid')) return;
      if (field.checkValidity()) {
        clearError(field);
      } else {
        showError(field);
      }
    });
  });

  form.addEventListener('reset', () => fields.forEach(clearError));

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    fields.forEach(clearError);
    const invalidFields = fields.filter((field) => !field.checkValidity());

    if (invalidFields.length > 0) {
      invalidFields.forEach(showError);
      invalidFields[0].focus();
      return;
    }

    form.reset();
    if (orderDialog && orderDialog.contains(form)) {
      orderDialog.close();
    }

    showSuccess();
  });
});
const navToggle = document.querySelector('.nav-toggle');
const siteNav = document.getElementById('site-nav');

if (navToggle && siteNav) {
  const desktopQuery = window.matchMedia('(min-width: 768px)');

  function setNavOpen(open) {
    siteNav.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
  }

  navToggle.addEventListener('click', () => {
    setNavOpen(navToggle.getAttribute('aria-expanded') !== 'true');
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
      setNavOpen(false);
      navToggle.focus();
    }
  });

  siteNav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setNavOpen(false);
  });

  document.addEventListener('click', (event) => {
    if (!event.target.closest('.site-header')) setNavOpen(false);
  });

  desktopQuery.addEventListener('change', () => setNavOpen(false));
}









console.log('Файл main.js подключён');
console.table(products);

// ===============================
// ПР №15: форматирование и расчёт цены (работают с одним товаром)
// ===============================

function formatPrice(price) {
  return `${price} руб.`;
}

function calculateDiscount(price, discountPercent) {
  return price * discountPercent / 100;
}

function calculateFinalPrice(price, discountPercent) {
  const discountValue = calculateDiscount(price, discountPercent);
  return price - discountValue;
}

function getProductStatus(product) {
  if (product.isAvailable) {
    return 'В наличии';
  }

  return 'Нет в наличии';
}

function createProductSummary(product) {
  const finalPrice = calculateFinalPrice(product.price, product.discountPercent);
  const status = getProductStatus(product);

  return `${product.title}: ${formatPrice(finalPrice)}, статус: ${status}.`;
}









// Названия всех товаров (map).
function getProductTitles(products) {
  return products.map((product) => product.title);
}

// Только товары в наличии (filter).
function getAvailableProducts(products) {
  return products.filter((product) => product.isAvailable);
}

// Поиск по названию без учёта регистра.
function searchProducts(products, query) {
  const normalizedQuery = query.trim().toLowerCase();

  if (normalizedQuery === '') {
    return products;
  }

  return products.filter((product) => {
    return product.title.toLowerCase().includes(normalizedQuery);
  });
}

// Фильтр по категории ('all' — без фильтра).
function filterProductsByCategory(products, category) {
  if (category === 'all') {
    return products;
  }

  return products.filter((product) => {
    return product.category === category;
  });
}

// Сортировка по цене. Работаем с копией, исходный массив не меняется.
function sortProductsByPrice(products, direction = 'asc') {
  const productsCopy = [...products];

  if (direction === 'desc') {
    return productsCopy.sort((a, b) => b.price - a.price);
  }

  return productsCopy.sort((a, b) => a.price - b.price);
}

// Поиск товара по id (find). Если не найден, вернётся undefined.
function findProductById(products, id) {
  return products.find((product) => product.id === id);
}

// Общая стоимость (reduce).
function calculateTotalPrice(products) {
  return products.reduce((sum, product) => {
    return sum + product.price;
  }, 0);
}

// Количество товаров в наличии.
function countAvailableProducts(products) {
  return products.filter((product) => product.isAvailable).length;
}

// Средняя цена (с защитой от пустого массива).
function calculateAveragePrice(products) {
  if (products.length === 0) {
    return 0;
  }

  const totalPrice = calculateTotalPrice(products);
  return Math.round(totalPrice / products.length);
}

// Поиск + фильтр + сортировка вместе: основа будущего каталога.
function getPreparedProducts(products, query, category, sortDirection) {
  let result = [...products];

  result = searchProducts(result, query);
  result = filterProductsByCategory(result, category);
  result = sortProductsByPrice(result, sortDirection);

  return result;
}

// Проверка функций в консоли.
console.log(createProductSummary(products[0]));
console.log(getProductTitles(products));
console.table(getAvailableProducts(products));
console.table(searchProducts(products, 'игров'));
console.table(filterProductsByCategory(products, 'keyboards'));
console.table(sortProductsByPrice(products, 'asc'));
console.table(sortProductsByPrice(products, 'desc'));

const selectedProduct = findProductById(products, 3);
if (selectedProduct) {
  console.log(`Найден товар: ${selectedProduct.title}`);
} else {
  console.log('Товар не найден');
}

console.log('Общая стоимость:', calculateTotalPrice(products));
console.log('В наличии:', countAvailableProducts(products));
console.log('Средняя цена:', calculateAveragePrice(products));
console.table(getPreparedProducts(products, 'игров', 'mice', 'asc'));

// Вывод краткой статистики на страницу через textContent.
const messageElement = document.querySelector('.js-message');
const productOutputElement = document.querySelector('.product-output');

if (messageElement) {
  messageElement.textContent = 'Массив товаров и функции обработки данных подключены.';
}

if (productOutputElement) {
  productOutputElement.textContent = [
    `Всего товаров: ${products.length}`,
    `Товаров в наличии: ${countAvailableProducts(products)}`,
    `Общая стоимость: ${formatPrice(calculateTotalPrice(products))}`,
    `Средняя цена: ${formatPrice(calculateAveragePrice(products))}`,
    `Результатов поиска "игров": ${searchProducts(products, 'игров').length}`
  ].join('\n');
}