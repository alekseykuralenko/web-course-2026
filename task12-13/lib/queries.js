import db from './db';

export const SELECT_TRANSACTIONS = `
  SELECT t.id, t.amount, t.category_id, t.date, t.comment,
         c.name AS category_name, c.type AS type
  FROM transactions t
  JOIN categories c ON c.id = t.category_id`;

export function findTransaction(id) {
  return db.prepare(`${SELECT_TRANSACTIONS} WHERE t.id = ?`).get(id);
}
