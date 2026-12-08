const express = require('express');
const db = require('../db');
const { validateCategory } = require('../validation');

const router = express.Router();

router.get('/', (req, res) => {
  try {
    const categories = db.prepare('SELECT id, name, type FROM categories ORDER BY id').all();
    res.json(categories);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Не удалось получить категории' });
  }
});

router.post('/', (req, res) => {
  try {
    const { error, value } = validateCategory(req.body);
    if (error) return res.status(400).json({ error });

    const sameType = db.prepare('SELECT name FROM categories WHERE type = ?').all(value.type);
    const isDuplicate = sameType.some((category) => category.name.toLowerCase() === value.name.toLowerCase());
    if (isDuplicate) return res.status(400).json({ error: 'Такая категория уже есть' });

    const result = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)').run(value.name, value.type);
    res.status(201).json({ id: Number(result.lastInsertRowid), ...value });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Не удалось создать категорию' });
  }
});

module.exports = router;
