const express = require('express');
const db = require('../db');
const { parseId, validateTransaction, buildTransactionFilters } = require('../validation');

const router = express.Router();

const SELECT_TRANSACTIONS = `
  SELECT t.id, t.amount, t.category_id, t.date, t.comment,
         c.name AS category_name, c.type AS type
  FROM transactions t
  JOIN categories c ON c.id = t.category_id`;

function findTransaction(id) {
  return db.prepare(`${SELECT_TRANSACTIONS} WHERE t.id = ?`).get(id);
}

router.get('/', (req, res) => {
  try {
    const filters = buildTransactionFilters(req.query);
    if (filters.error) return res.status(400).json({ error: filters.error });

    const whereSql = filters.where.length > 0 ? `WHERE ${filters.where.join(' AND ')}` : '';
    const rows = db
      .prepare(`${SELECT_TRANSACTIONS} ${whereSql} ORDER BY t.date DESC, t.id DESC`)
      .all(...filters.params);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Не удалось получить операции' });
  }
});

router.post('/', (req, res) => {
  try {
    const { error, value } = validateTransaction(req.body);
    if (error) return res.status(400).json({ error });

    const result = db
      .prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)')
      .run(value.amount, value.category_id, value.date, value.comment);
    res.status(201).json(findTransaction(Number(result.lastInsertRowid)));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Не удалось создать операцию' });
  }
});

router.put('/:id', (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'id должен быть целым числом больше 0' });
    if (!findTransaction(id)) return res.status(404).json({ error: 'Операция не найдена' });

    const { error, value } = validateTransaction(req.body);
    if (error) return res.status(400).json({ error });

    db.prepare('UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?')
      .run(value.amount, value.category_id, value.date, value.comment, id);
    res.json(findTransaction(id));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Не удалось обновить операцию' });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'id должен быть целым числом больше 0' });

    const result = db.prepare('DELETE FROM transactions WHERE id = ?').run(id);
    if (result.changes === 0) return res.status(404).json({ error: 'Операция не найдена' });
    res.json({ message: 'Операция удалена', id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Не удалось удалить операцию' });
  }
});

module.exports = router;
