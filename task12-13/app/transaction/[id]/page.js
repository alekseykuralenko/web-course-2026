import TransactionDetails from '@/components/TransactionDetails';

export default async function TransactionPage({ params }) {
  const { id } = await params;
  return <TransactionDetails id={id} />;
}
