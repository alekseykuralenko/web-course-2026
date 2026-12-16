import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TodoForm from './TodoForm.jsx';

describe('TodoForm', () => {
  it('рендерит поле ввода, выбор типа и кнопку «Добавить»', () => {
    render(<TodoForm onAdd={vi.fn()} />);

    expect(screen.getByRole('textbox', { name: 'Текст задачи' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Тип задачи' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Добавить' })).toBeInTheDocument();
  });

  it('по клику на «Добавить» вызывает onAdd с текстом и очищает поле', async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<TodoForm onAdd={onAdd} />);

    const input = screen.getByRole('textbox', { name: 'Текст задачи' });
    await user.type(input, 'Купить хлеб');
    await user.click(screen.getByRole('button', { name: 'Добавить' }));

    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd).toHaveBeenCalledWith('Купить хлеб', false);
    expect(input).toHaveValue('');
  });

  it('если выбрана «Выполненная», передаёт completed = true', async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<TodoForm onAdd={onAdd} />);

    await user.type(screen.getByRole('textbox', { name: 'Текст задачи' }), 'Уже сделано');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Тип задачи' }), 'done');
    await user.click(screen.getByRole('button', { name: 'Добавить' }));

    expect(onAdd).toHaveBeenCalledWith('Уже сделано', true);
  });

  it('обрезает пробелы по краям текста', async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<TodoForm onAdd={onAdd} />);

    await user.type(screen.getByRole('textbox', { name: 'Текст задачи' }), '   задача   ');
    await user.click(screen.getByRole('button', { name: 'Добавить' }));

    expect(onAdd).toHaveBeenCalledWith('задача', false);
  });

  it('пустой ввод (одни пробелы): показывает ошибку и не вызывает onAdd', async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<TodoForm onAdd={onAdd} />);

    await user.type(screen.getByRole('textbox', { name: 'Текст задачи' }), '   ');
    await user.click(screen.getByRole('button', { name: 'Добавить' }));

    expect(screen.getByText('Введи текст задачи')).toBeInTheDocument();
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('текст длиннее 100 символов: показывает ошибку и не вызывает onAdd', async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    render(<TodoForm onAdd={onAdd} />);

    await user.type(screen.getByRole('textbox', { name: 'Текст задачи' }), 'а'.repeat(101));
    await user.click(screen.getByRole('button', { name: 'Добавить' }));

    expect(screen.getByText('Не длиннее 100 символов')).toBeInTheDocument();
    expect(onAdd).not.toHaveBeenCalled();
  });
});
