import db from './db';

const TYPES = ['income', 'expense'];
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export function parseId(value) {
  if ((typeof value !== 'number' && typeof value !== 'string') || value === '') return null;
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function isValidDate(value) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function validateTransaction(body) {
  if (!body || typeof body !== 'object') {
    return { error: 'Тело запроса должно быть JSON-объектом' };
  }

  const amount = typeof body.amount === 'string' ? Number(body.amount.trim()) : body.amount;
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    return { error: 'Сумма должна быть числом больше 0' };
  }

  const categoryId = parseId(body.category_id);
  if (!categoryId) return { error: 'Укажите категорию' };
  if (!db.prepare('SELECT id FROM categories WHERE id = ?').get(categoryId)) {
    return { error: 'Такой категории не существует' };
  }

  if (!isValidDate(body.date)) return { error: 'Дата должна быть в формате ГГГГ-ММ-ДД' };

  const comment = body.comment ?? '';
  if (typeof comment !== 'string' || comment.length > 200) {
    return { error: 'Комментарий должен быть строкой не длиннее 200 символов' };
  }

  return { value: { amount, category_id: categoryId, date: body.date, comment: comment.trim() } };
}

export function validateCategory(body) {
  if (!body || typeof body !== 'object') {
    return { error: 'Тело запроса должно быть JSON-объектом' };
  }
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (name.length === 0 || name.length > 50) {
    return { error: 'Название категории — от 1 до 50 символов' };
  }
  if (!TYPES.includes(body.type)) {
    return { error: "Тип категории должен быть 'income' или 'expense'" };
  }
  return { value: { name, type: body.type } };
}

// Собирает условия WHERE для GET /api/transactions. Значения идут в params, а не в текст SQL.
export function buildTransactionFilters(query) {
  const where = [];
  const params = [];

  if (query.category_id !== undefined) {
    const id = parseId(query.category_id);
    if (!id) return { error: 'category_id должен быть целым числом больше 0' };
    where.push('t.category_id = ?');
    params.push(id);
  }
  if (query.type !== undefined) {
    if (!TYPES.includes(query.type)) return { error: "type должен быть 'income' или 'expense'" };
    where.push('c.type = ?');
    params.push(query.type);
  }
  if (query.from !== undefined) {
    if (!isValidDate(query.from)) return { error: 'from должен быть датой ГГГГ-ММ-ДД' };
    where.push('t.date >= ?');
    params.push(query.from);
  }
  if (query.to !== undefined) {
    if (!isValidDate(query.to)) return { error: 'to должен быть датой ГГГГ-ММ-ДД' };
    where.push('t.date <= ?');
    params.push(query.to);
  }

  return { where, params };
}
