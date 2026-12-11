'use client';

import { useEffect, useState } from 'react';
import { deleteTransaction, getCategories, getTransactions } from '@/lib/api';
import Filters from './Filters';
import Summary from './Summary';
import TransactionCard from './TransactionCard';

const EMPTY_FILTERS = { category_id: '', type: '', from: '', to: '' };

export default function TransactionList() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    async function loadCategories() {
      try {
        setCategories(await getCategories());
      } catch (err) {
        setError(err.message);
      }
    }
    loadCategories();
  }, []);

  useEffect(() => {
    let isCancelled = false;

    async function loadTransactions() {
      try {
        const data = await getTransactions(filters);
        if (isCancelled) return;
        setTransactions(data);
        setError('');
      } catch (err) {
        if (!isCancelled) setError(err.message);
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    }

    loadTransactions();
    return () => {
      isCancelled = true;
    };
  }, [filters, reloadKey]);

  async function handleDelete(id) {
    if (!window.confirm('Удалить эту операцию?')) return;
    try {
      await deleteTransaction(id);
      setReloadKey((key) => key + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <Summary transactions={transactions} />
      <Filters filters={filters} categories={categories} onChange={setFilters} onReset={() => setFilters(EMPTY_FILTERS)} />

      {error && <p className="message message--error">{error}</p>}
      {isLoading && <p className="empty">Загрузка…</p>}
      {!isLoading && transactions.length === 0 && !error && <p className="empty">Операций не найдено</p>}

      <ul className="list">
        {transactions.map((transaction) => (
          <TransactionCard key={transaction.id} transaction={transaction} onDelete={handleDelete} />
        ))}
      </ul>
    </>
  );
}
