// Запросы к собственному API проекта: пути относительные, отдельный сервер больше не нужен
async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(path, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch (error) {
    throw new Error('Не удалось связаться с сервером');
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Ошибка сервера (${response.status})`);
  }
  return data;
}

export function getCategories() {
  return request('/api/categories');
}

export function createCategory(category) {
  return request('/api/categories', { method: 'POST', body: JSON.stringify(category) });
}

// Фильтры уходят параметрами запроса, отбирает строки сам SQL на сервере
export function getTransactions(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  const query = params.toString();
  return request(query ? `/api/transactions?${query}` : '/api/transactions');
}

export function getTransaction(id) {
  return request(`/api/transactions/${id}`);
}

export function createTransaction(transaction) {
  return request('/api/transactions', { method: 'POST', body: JSON.stringify(transaction) });
}

export function updateTransaction(id, transaction) {
  return request(`/api/transactions/${id}`, { method: 'PUT', body: JSON.stringify(transaction) });
}

export function deleteTransaction(id) {
  return request(`/api/transactions/${id}`, { method: 'DELETE' });
}
