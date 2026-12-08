const $ = (selector) => document.querySelector(selector);

const money = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB' });
let toastTimer = null;

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function formatDate(isoDate) {
  const [year, month, day] = isoDate.split('-');
  return `${day}.${month}.${year}`;
}

function todayIso() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function fillOptions(selectEl, options, selectedValue) {
  const optionEls = options.map(({ value, label }) => {
    const optionEl = createElement('option', '', label);
    optionEl.value = value;
    return optionEl;
  });
  selectEl.replaceChildren(...optionEls);
  if (selectedValue !== undefined && selectedValue !== null) selectEl.value = String(selectedValue);
}

export function showMessage(text, kind = 'info') {
  const toastEl = $('#toast');
  toastEl.textContent = text;
  toastEl.className = `toast toast--${kind} toast--visible`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('toast--visible'), 4000);
}

export function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelectorAll('[data-theme-btn]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.themeBtn === theme));
  });
}

// ---------- Сводка и список ----------

export function renderSummary(transactions) {
  const income = transactions.filter((tx) => tx.type === 'income').reduce((sum, tx) => sum + tx.amount, 0);
  const expense = transactions.filter((tx) => tx.type === 'expense').reduce((sum, tx) => sum + tx.amount, 0);
  const balance = income - expense;
  const share = income + expense === 0 ? 50 : (income / (income + expense)) * 100;

  $('#sum-income').textContent = money.format(income);
  $('#sum-expense').textContent = money.format(expense);
  $('#sum-balance').textContent = money.format(balance);
  $('.stat--balance').classList.toggle('stat--negative', balance < 0);
  $('#share-bar').style.width = `${share}%`;
}

function createCard(tx) {
  const sign = tx.type === 'income' ? '+' : '−';
  const cardEl = createElement('li', `card card--${tx.type}`);

  const mainEl = createElement('div', 'card__main');
  mainEl.append(createElement('strong', 'card__category', tx.category_name));
  if (tx.comment) mainEl.append(createElement('span', 'card__comment', tx.comment));
  mainEl.append(createElement('small', 'card__date', formatDate(tx.date)));

  const sideEl = createElement('div', 'card__side');
  sideEl.append(createElement('span', 'card__amount', `${sign} ${money.format(tx.amount)}`));

  const actionsEl = createElement('div', 'card__actions');
  const editBtn = createElement('button', 'link', 'Изменить');
  editBtn.dataset.action = 'edit';
  const deleteBtn = createElement('button', 'link link--danger', 'Удалить');
  deleteBtn.dataset.action = 'delete';
  [editBtn, deleteBtn].forEach((button) => {
    button.type = 'button';
    button.dataset.id = tx.id;
  });
  actionsEl.append(editBtn, deleteBtn);
  sideEl.append(actionsEl);

  cardEl.append(mainEl, sideEl);
  return cardEl;
}

export function renderTransactions(transactions) {
  $('#list').replaceChildren(...transactions.map(createCard));
  $('#empty').hidden = transactions.length > 0;
}

// ---------- Форма операции ----------

export function getFormType() {
  return document.querySelector('input[name="type"]:checked').value;
}

export function getFormData() {
  const categoryValue = $('#category').value;
  return {
    amount: Number($('#amount').value),
    category_id: categoryValue ? Number(categoryValue) : null,
    date: $('#date').value,
    comment: $('#comment').value.trim(),
  };
}

export function renderFormCategories(categories, type, selectedId) {
  const options = categories.filter((category) => category.type === type).map(({ id, name }) => ({ value: id, label: name }));
  fillOptions($('#category'), options, selectedId);
}

function setEditMode(isEditing) {
  $('#form-title').textContent = isEditing ? 'Редактирование операции' : 'Новая операция';
  $('#submit-btn').textContent = isEditing ? 'Сохранить' : 'Добавить';
  $('#cancel-btn').hidden = !isEditing;
}

export function fillForm(tx, categories) {
  document.querySelector(`input[name="type"][value="${tx.type}"]`).checked = true;
  renderFormCategories(categories, tx.type, tx.category_id);
  $('#amount').value = tx.amount;
  $('#date').value = tx.date;
  $('#comment').value = tx.comment ?? '';
  showFormError('');
  setEditMode(true);
  $('#tx-form').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

export function resetForm() {
  $('#amount').value = '';
  $('#comment').value = '';
  $('#date').value = todayIso();
  showFormError('');
  setEditMode(false);
}

export function showFormError(text) {
  $('#form-error').textContent = text;
}

// ---------- Категории и фильтры ----------

export function getCategoryFormData() {
  return { name: $('#cat-name').value.trim(), type: $('#cat-type').value };
}

export function clearCategoryForm() {
  $('#cat-name').value = '';
}

export function renderFilterCategories(categories, selectedId) {
  const options = [{ value: '', label: 'Все' }, ...categories.map(({ id, name, type }) => ({
    value: id,
    label: `${name} (${type === 'income' ? 'доход' : 'расход'})`,
  }))];
  fillOptions($('#f-category'), options, selectedId ?? '');
}

export function readFilters() {
  const filters = {
    category_id: $('#f-category').value,
    type: $('#f-type').value,
    from: $('#f-from').value,
    to: $('#f-to').value,
  };
  return Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
}

export function setFilters(filters) {
  $('#f-type').value = filters.type ?? '';
  $('#f-from').value = filters.from ?? '';
  $('#f-to').value = filters.to ?? '';
}
