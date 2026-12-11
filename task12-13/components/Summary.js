import { formatMoney } from '@/lib/format';

export default function Summary({ transactions }) {
  const income = transactions.filter((tx) => tx.type === 'income').reduce((sum, tx) => sum + tx.amount, 0);
  const expense = transactions.filter((tx) => tx.type === 'expense').reduce((sum, tx) => sum + tx.amount, 0);
  const balance = income - expense;
  const share = income + expense === 0 ? 50 : (income / (income + expense)) * 100;

  return (
    <section className="summary" aria-label="Сводка">
      <article className="stat stat--income">
        <span>Доходы</span>
        <strong>{formatMoney(income)}</strong>
      </article>
      <article className="stat stat--expense">
        <span>Расходы</span>
        <strong>{formatMoney(expense)}</strong>
      </article>
      <article className={balance < 0 ? 'stat stat--balance stat--negative' : 'stat stat--balance'}>
        <span>Баланс</span>
        <strong>{formatMoney(balance)}</strong>
      </article>
      <div className="share" aria-hidden="true">
        <div className="share__bar" style={{ width: `${share}%` }} />
      </div>
    </section>
  );
}
