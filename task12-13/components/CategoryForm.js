'use client';

import { useState } from 'react';
import { createCategory } from '@/lib/api';

export default function CategoryForm({ onCreated }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('expense');
  const [message, setMessage] = useState({ text: '', isError: false });

  async function handleSubmit(event) {
    event.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setMessage({ text: 'Введите название категории', isError: true });
      return;
    }

    try {
      await createCategory({ name: cleanName, type });
      setName('');
      setMessage({ text: `Категория «${cleanName}» создана`, isError: false });
      onCreated();
    } catch (error) {
      setMessage({ text: error.message, isError: true });
    }
  }

  return (
    <section className="panel">
      <h2>Новая категория</h2>
      <form className="form" onSubmit={handleSubmit} noValidate>
        <label className="field">
          Название
          <input value={name} onChange={(event) => setName(event.target.value)} maxLength={50} placeholder="Например, Кафе" />
        </label>
        <label className="field">
          Тип
          <select value={type} onChange={(event) => setType(event.target.value)}>
            <option value="expense">Расход</option>
            <option value="income">Доход</option>
          </select>
        </label>
        {message.text && <p className={message.isError ? 'message message--error' : 'message message--success'}>{message.text}</p>}
        <button type="submit" className="btn btn--ghost">
          Создать категорию
        </button>
      </form>
    </section>
  );
}
