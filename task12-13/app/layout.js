import './globals.css';
import Header from '@/components/Header';

export const metadata = {
  title: 'Zen-Money',
  description: 'Учёт доходов и расходов на Next.js',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru" data-theme="forest">
      <body>
        <Header />
        <main className="page">{children}</main>
      </body>
    </html>
  );
}
