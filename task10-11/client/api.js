const API_URL = 'http://localhost:3001';

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch (error) {
    throw new Error('Нет связи с сервером. Запущен ли он на порту 3001?');
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Ошибка сервера (${response.status})`);
  }
  return data;
}

export function getCategories() {
  return request('/categories');
}

export function createCategory(category) {
  return request('/categories', { method: 'POST', body: JSON.stringify(category) });
}

// Фильтры уходят на сервер параметрами запроса: /transactions?type=expense&from=2026-01-01
export function getTransactions(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  const query = params.toString();
  return request(query ? `/transactions?${query}` : '/transactions');
}

export function createTransaction(transaction) {
  return request('/transactions', { method: 'POST', body: JSON.stringify(transaction) });
}

export function updateTransaction(id, transaction) {
  return request(`/transactions/${id}`, { method: 'PUT', body: JSON.stringify(transaction) });
}

export function deleteTransaction(id) {
  return request(`/transactions/${id}`, { method: 'DELETE' });
}
