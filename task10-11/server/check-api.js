// Проверка всех роутов: сначала запусти сервер (npm start), потом в другом терминале: node check-api.js
const BASE_URL = 'http://localhost:3001';

async function call(method, path, body) {
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json();
  console.log(`${method} ${path} -> ${response.status}`);
  console.log(JSON.stringify(data));
  console.log('');
  return data;
}

async function main() {
  const categories = await call('GET', '/categories');
  const expenseCategory = categories.find((category) => category.type === 'expense');

  await call('POST', '/categories', { name: `Тест ${Date.now()}`, type: 'expense' });

  const created = await call('POST', '/transactions', {
    amount: 250.5,
    category_id: expenseCategory.id,
    date: '2026-12-08',
    comment: 'Проверка API',
  });
  await call('GET', '/transactions?type=expense&from=2026-12-01&to=2026-12-31');
  await call('PUT', `/transactions/${created.id}`, {
    amount: 300,
    category_id: expenseCategory.id,
    date: '2026-12-09',
    comment: 'Изменено',
  });
  await call('DELETE', `/transactions/${created.id}`);

  console.log('--- проверка ошибок ---');
  await call('POST', '/transactions', { amount: -5, category_id: expenseCategory.id, date: '2026-12-08' });
  await call('POST', '/transactions', { amount: 10, category_id: 9999, date: '2026-12-08' });
  await call('DELETE', '/transactions/999999');
  await call('GET', '/transactions?type=wrong');
}

main().catch((error) => {
  console.error('Не удалось выполнить запрос. Сервер запущен?', error.message);
});
