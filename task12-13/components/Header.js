'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const THEME_KEY = 'zen-money-next:theme';
const THEMES = [
  { id: 'forest', title: 'Лес' },
  { id: 'ocean', title: 'Океан' },
  { id: 'wine', title: 'Вино' },
];
const LINKS = [
  { href: '/', label: 'Операции' },
  { href: '/add', label: 'Добавить' },
];

export default function Header() {
  const pathname = usePathname();
  const [theme, setTheme] = useState('forest');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (THEMES.some((item) => item.id === saved)) {
        setTheme(saved);
        document.documentElement.dataset.theme = saved;
      }
    } catch (error) {
      // нет доступа к хранилищу — остаётся тема по умолчанию
    }
  }, []);

  function chooseTheme(id) {
    setTheme(id);
    document.documentElement.dataset.theme = id;
    try {
      localStorage.setItem(THEME_KEY, id);
    } catch (error) {
      // без сохранения темы приложение продолжает работать
    }
  }

  return (
    <header className="topbar">
      <Link href="/" className="brand">
        <svg className="brand__logo" viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M9 21 C9 12 16 8 23 9 C23 17 19 23 11 23 M9 23 L17 15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span>Zen-Money</span>
      </Link>

      <nav className="nav">
        {LINKS.map((link) => (
          <Link key={link.href} href={link.href} className={pathname === link.href ? 'nav__link nav__link--active' : 'nav__link'}>
            {link.label}
          </Link>
        ))}
      </nav>

      <div className="themes" role="group" aria-label="Цветовая тема">
        {THEMES.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`swatch swatch--${item.id}`}
            title={item.title}
            aria-label={`Тема ${item.title}`}
            aria-pressed={theme === item.id}
            onClick={() => chooseTheme(item.id)}
          />
        ))}
      </div>
    </header>
  );
}
