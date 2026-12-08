import * as api from './api.js';
import * as ui from './ui.js';

const SETTINGS_KEY = 'zen-money:settings';

const state = { categories: [], transactions: [], filters: {}, theme: 'forest', editingId: null };

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY));
    if (saved && typeof saved === 'object') {
      state.filters = saved.filters ?? {};
      state.theme = saved.theme ?? 'forest';
    }
  } catch (error) {
    // нет доступа к хранилищу или данные повреждены — остаются настройки по умолчанию
  }
}

function saveSettings() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ filters: state.filters, theme: state.theme }));
  } catch (error) {
    // без сохранения настроек приложение продолжает работать
  }
}

async function refreshCategories() {
  try {
    state.categories = await api.getCategories();
    ui.renderFormCategories(state.categories, ui.getFormType());
    ui.renderFilterCategories(state.categories, state.filters.category_id);
  } catch (error) {
    ui.showMessage(error.message, 'error');
  }
}

async function refreshTransactions() {
  try {
    state.transactions = await api.getTransactions(state.filters);
    ui.renderTransactions(state.transactions);
    ui.renderSummary(state.transactions);
  } catch (error) {
    ui.showMessage(error.message, 'error');
  }
}

function validateTransactionForm(data) {
  if (!(data.amount > 0)) return 'Введите сумму больше 0';
  if (!data.category_id) return 'Выберите категорию';
  if (!data.date) return 'Укажите дату';
  return '';
}

async function handleTransactionSubmit(event) {
  event.preventDefault();
  const data = ui.getFormData();
  const validationError = validateTransactionForm(data);
  if (validationError) {
    ui.showFormError(validationError);
    return;
  }

  try {
    if (state.editingId) {
      await api.updateTransaction(state.editingId, data);
      ui.showMessage('Операция обновлена', 'success');
    } else {
      await api.createTransaction(data);
      ui.showMessage('Операция добавлена', 'success');
    }
    state.editingId = null;
    ui.resetForm();
    await refreshTransactions();
  } catch (error) {
    ui.showFormError(error.message);
  }
}

async function handleListClick(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const id = Number(button.dataset.id);

  if (button.dataset.action === 'edit') {
    const transaction = state.transactions.find((tx) => tx.id === id);
    if (!transaction) return;
    state.editingId = id;
    ui.fillForm(transaction, state.categories);
    return;
  }

  if (!window.confirm('Удалить эту операцию?')) return;
  try {
    await api.deleteTransaction(id);
    if (state.editingId === id) {
      state.editingId = null;
      ui.resetForm();
    }
    ui.showMessage('Операция удалена', 'success');
    await refreshTransactions();
  } catch (error) {
    ui.showMessage(error.message, 'error');
  }
}

async function handleCategorySubmit(event) {
  event.preventDefault();
  const category = ui.getCategoryFormData();
  if (!category.name) {
    ui.showMessage('Введите название категории', 'error');
    return;
  }

  try {
    await api.createCategory(category);
    ui.clearCategoryForm();
    ui.showMessage(`Категория «${category.name}» создана`, 'success');
    await refreshCategories();
  } catch (error) {
    ui.showMessage(error.message, 'error');
  }
}

function handleFiltersChange() {
  state.filters = ui.readFilters();
  saveSettings();
  refreshTransactions();
}

function handleFiltersReset() {
  state.filters = {};
  ui.setFilters(state.filters);
  ui.renderFilterCategories(state.categories);
  saveSettings();
  refreshTransactions();
}

function handleThemeClick(event) {
  const button = event.target.closest('[data-theme-btn]');
  if (!button) return;
  state.theme = button.dataset.themeBtn;
  ui.applyTheme(state.theme);
  saveSettings();
}

function cancelEditing() {
  state.editingId = null;
  ui.resetForm();
}

async function init() {
  loadSettings();
  ui.applyTheme(state.theme);
  ui.setFilters(state.filters);
  ui.resetForm();

  document.querySelector('#tx-form').addEventListener('submit', handleTransactionSubmit);
  document.querySelector('#cat-form').addEventListener('submit', handleCategorySubmit);
  document.querySelector('#list').addEventListener('click', handleListClick);
  document.querySelector('#filters').addEventListener('change', handleFiltersChange);
  document.querySelector('#f-reset').addEventListener('click', handleFiltersReset);
  document.querySelector('#cancel-btn').addEventListener('click', cancelEditing);
  document.querySelector('.themes').addEventListener('click', handleThemeClick);
  document.querySelectorAll('input[name="type"]').forEach((radio) => {
    radio.addEventListener('change', () => ui.renderFormCategories(state.categories, ui.getFormType()));
  });

  await refreshCategories();
  await refreshTransactions();
}

init();
