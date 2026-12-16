import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TodoItem from './TodoItem.jsx';

const todo = { id: 't1', text: 'Сделать лабу', completed: false, createdAt: 1 };

// <li> должен лежать внутри <ul>, иначе React ругается на вложенность
function renderItem(props = {}) {
  const handlers = { onToggle: vi.fn(), onEdit: vi.fn(), onDelete: vi.fn() };
  render(
    <ul>
      <TodoItem todo={todo} {...handlers} {...props} />
    </ul>
  );
  return handlers;
}

describe('TodoItem', () => {
  it('показывает текст задачи', () => {
    renderItem();
    expect(screen.getByText('Сделать лабу')).toBeInTheDocument();
  });

  it('по клику на «Удалить» вызывает onDelete с id задачи', async () => {
    const user = userEvent.setup();
    const { onDelete } = renderItem();

    await user.click(screen.getByRole('button', { name: 'Удалить' }));

    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledWith('t1');
  });

  it('по клику на чекбокс вызывает onToggle с id задачи', async () => {
    const user = userEvent.setup();
    const { onToggle } = renderItem();

    await user.click(screen.getByRole('checkbox', { name: 'Выполнено' }));

    expect(onToggle).toHaveBeenCalledWith('t1');
  });

  it('выполненная задача получает класс todo--done и отмеченный чекбокс', () => {
    renderItem({ todo: { ...todo, completed: true } });

    expect(screen.getByRole('listitem')).toHaveClass('todo--done');
    expect(screen.getByRole('checkbox', { name: 'Выполнено' })).toBeChecked();
  });

  it('редактирование: «Изменить» → новый текст → «Сохранить» вызывает onEdit', async () => {
    const user = userEvent.setup();
    const { onEdit } = renderItem();

    await user.click(screen.getByRole('button', { name: 'Изменить' }));
    const input = screen.getByRole('textbox', { name: 'Новый текст задачи' });
    await user.clear(input);
    await user.type(input, 'Новый текст');
    await user.click(screen.getByRole('button', { name: 'Сохранить' }));

    expect(onEdit).toHaveBeenCalledWith('t1', 'Новый текст');
  });

  it('редактирование: пустой текст не сохраняется', async () => {
    const user = userEvent.setup();
    const { onEdit } = renderItem();

    await user.click(screen.getByRole('button', { name: 'Изменить' }));
    await user.clear(screen.getByRole('textbox', { name: 'Новый текст задачи' }));
    await user.click(screen.getByRole('button', { name: 'Сохранить' }));

    expect(onEdit).not.toHaveBeenCalled();
  });

  it('Escape отменяет редактирование без вызова onEdit', async () => {
    const user = userEvent.setup();
    const { onEdit } = renderItem();

    await user.click(screen.getByRole('button', { name: 'Изменить' }));
    await user.type(screen.getByRole('textbox', { name: 'Новый текст задачи' }), 'abc{Escape}');

    expect(onEdit).not.toHaveBeenCalled();
    expect(screen.queryByRole('textbox', { name: 'Новый текст задачи' })).not.toBeInTheDocument();
    expect(screen.getByText('Сделать лабу')).toBeInTheDocument();
  });
});
