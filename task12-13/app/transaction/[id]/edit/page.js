import TransactionForm from '@/components/TransactionForm';

export default async function EditTransactionPage({ params }) {
  const { id } = await params;
  return <TransactionForm editId={id} />;
}
