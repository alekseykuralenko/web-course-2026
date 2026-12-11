'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createTransaction, getCategories, getTransaction, updateTransaction } from '@/lib/api';
import { todayIso } from '@/lib/format';
import CategoryForm from './CategoryForm';

export default function TransactionForm({ editId }) {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const options = categories.filter((category) => category.type === type);
  const selectedId = options.some((category) => String(category.id) === categoryId) ? categoryId : String(options[0]?.id ?? '');

  async function loadCategories() {
    try {
      setCategories(await getCategories());
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    if (!editId) {
      setDate(todayIso());
      return;
    }

    async function loadTransaction() {
      try {
        const transaction = await getTransaction(editId);
        setType(transaction.type);
        setAmount(String(transaction.amount));
        setCategoryId(String(transaction.category_id));
        setDate(transaction.date);
        setComment(transaction.comment ?? '');
      } catch (err) {
        setError(err.message);
      }
    }
    loadTransaction();
  }, [editId]);

  async function handleSubmit(event) {
    event.preventDefault();
    const data = {
      amount: Number(amount),
      category_id: selectedId ? Number(selectedId) : null,
      date,
      comment: comment.trim(),
    };

    if (!(data.amount > 0)) {
      setError('Введите сумму больше 0');
      return;
    }
    if (!data.category_id) {
      setError('Выберите категорию');
      return;
    }
    if (!data.date) {
      setError('Укажите дату');
      return;
    }

    setIsSaving(true);
    try {
      if (editId) {
        await updateTransaction(editId, data);
      } else {
        await createTransaction(data);
      }
      router.push('/');
    } catch (err) {
      setError(err.message);
      setIsSaving(false);
    }
  }

  return (
    <div className="two-cols">
      <section className="panel">
        <h2>{editId ? 'Редактирование операции' : 'Новая операция'}</h2>
        <form className="form" onSubmit={handleSubmit} noValidate>
          <div className="type-switch" role="radiogroup" aria-label="Тип операции">
            {[['expense', 'Расход'], ['income', 'Доход']].map(([value, label]) => (
              <label key={value}>
                <input type="radio" name="type" value={value} checked={type === value} onChange={() => setType(value)} />
                <span>{label}</span>
              </label>
            ))}
          </div>
          <label className="field">
            Сумма
            <input type="number" min="0" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0.00" />
          </label>
          <label className="field">
            Категория
            <select value={selectedId} onChange={(event) => setCategoryId(event.target.value)}>
              {options.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Дата
            <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </label>
          <label className="field">
            Комментарий
            <input value={comment} onChange={(event) => setComment(event.target.value)} maxLength={200} placeholder="Необязательно" />
          </label>
          <p className="message message--error" role="alert">{error}</p>
          <button type="submit" className="btn btn--primary" disabled={isSaving}>
            {editId ? 'Сохранить' : 'Добавить'}
          </button>
        </form>
      </section>

      {!editId && <CategoryForm onCreated={loadCategories} />}
    </div>
  );
}
