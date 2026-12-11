import Link from 'next/link';
import { formatDate, formatMoney } from '@/lib/format';

export default function TransactionCard({ transaction, onDelete }) {
  const sign = transaction.type === 'income' ? '+' : '−';

  return (
    <li className={`card card--${transaction.type}`}>
      <div className="card__main">
        <Link href={`/transaction/${transaction.id}`} className="card__category">
          {transaction.category_name}
        </Link>
        {transaction.comment && <span className="card__comment">{transaction.comment}</span>}
        <small className="card__date">{formatDate(transaction.date)}</small>
      </div>
      <div className="card__side">
        <span className="card__amount">
          {sign} {formatMoney(transaction.amount)}
        </span>
        <div className="card__actions">
          <Link href={`/transaction/${transaction.id}/edit`} className="link">
            Изменить
          </Link>
          <button type="button" className="link link--danger" onClick={() => onDelete(transaction.id)}>
            Удалить
          </button>
        </div>
      </div>
    </li>
  );
}
