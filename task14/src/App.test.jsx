import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';

describe('App (интеграция)', () => {
  beforeEach(() => {
    localStorage.clear(); // чтобы каждый тест начинался с SAMPLE_TODOS
  });

  it('при первом запуске показывает 3 стартовые задачи', () => {
    render(<App />);
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  it('новая задача появляется в списке', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('textbox', { name: 'Текст задачи' }), 'Написать тесты');
    await user.click(screen.getByRole('button', { name: 'Добавить' }));

    expect(screen.getByText('Написать тесты')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
  });

  it('фильтр «Завершённые» оставляет только выполненные задачи', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Завершённые' }));

    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByText('Прочитать условия лабы')).toBeInTheDocument();
  });

  it('удаление убирает задачу из списка', async () => {
    const user = userEvent.setup();
    render(<App />);

    const first = screen.getAllByRole('button', { name: 'Удалить' })[0];
    await user.click(first);

    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });
});
