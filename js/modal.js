// Модальное окно заявки на главной странице (<dialog>).
// orderDialog, getFields и clearError объявлены в main.js.
const orderButtons = document.querySelectorAll('.product-card__button[data-product]');
const closeDialogButton = document.getElementById('close-order-dialog');
const selectedProductInput = document.getElementById('selected-product');
const selectedProductName = document.getElementById('selected-product-name');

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
