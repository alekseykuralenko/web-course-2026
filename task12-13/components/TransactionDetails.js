'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { deleteTransaction, getTransaction } from '@/lib/api';
import { formatDate, formatMoney } from '@/lib/format';

export default function TransactionDetails({ id }) {
  const router = useRouter();
  const [transaction, setTransaction] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadTransaction() {
      try {
        setTransaction(await getTransaction(id));
      } catch (err) {
        setError(err.message);
      }
    }
    loadTransaction();
  }, [id]);

  async function handleDelete() {
    if (!window.confirm('Удалить эту операцию?')) return;
    try {
      await deleteTransaction(id);
      router.push('/');
    } catch (err) {
      setError(err.message);
    }
  }

  if (error) {
    return (
      <section className="panel detail">
        <p className="message message--error">{error}</p>
        <Link href="/" className="btn btn--ghost">К списку операций</Link>
      </section>
    );
  }

  if (!transaction) return <p className="empty">Загрузка…</p>;

  const sign = transaction.type === 'income' ? '+' : '−';

  return (
    <section className={`panel detail detail--${transaction.type}`}>
      <p className="detail__label">{transaction.type === 'income' ? 'Доход' : 'Расход'} № {transaction.id}</p>
      <p className="detail__amount">{sign} {formatMoney(transaction.amount)}</p>
      <dl className="detail__list">
        <div><dt>Категория</dt><dd>{transaction.category_name}</dd></div>
        <div><dt>Дата</dt><dd>{formatDate(transaction.date)}</dd></div>
        <div><dt>Комментарий</dt><dd>{transaction.comment || '—'}</dd></div>
      </dl>
      <div className="row">
        <Link href={`/transaction/${transaction.id}/edit`} className="btn btn--primary">Изменить</Link>
        <button type="button" className="btn btn--ghost" onClick={handleDelete}>Удалить</button>
        <Link href="/" className="btn btn--ghost">Назад</Link>
      </div>
    </section>
  );
}
