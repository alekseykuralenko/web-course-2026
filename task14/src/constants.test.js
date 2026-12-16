import { describe, it, expect } from 'vitest';
import { FILTERS, SORTS, createId } from './constants.js';

const todos = [
  { id: 'a', text: 'Банан', completed: false, createdAt: 2 },
  { id: 'b', text: 'Арбуз', completed: true, createdAt: 3 },
  { id: 'c', text: 'Вишня', completed: false, createdAt: 1 },
];

// так же, как в App.jsx: сначала сортировка, потом фильтр
function apply(filterId, sortId) {
  const filter = FILTERS.find((f) => f.id === filterId);
  const sort = SORTS.find((s) => s.id === sortId);
  return [...todos].sort(sort.compare).filter(filter.predicate).map((t) => t.id);
}

describe('фильтры', () => {
  it('«Все» оставляет все задачи', () => {
    expect(apply('all', 'new')).toHaveLength(3);
  });

  it('«Активные» оставляет только невыполненные', () => {
    expect(apply('active', 'new')).toEqual(['a', 'c']);
  });

  it('«Завершённые» оставляет только выполненные', () => {
    expect(apply('completed', 'new')).toEqual(['b']);
  });

  it('фильтр на пустом списке даёт пустой результат', () => {
    const completed = FILTERS.find((f) => f.id === 'completed');
    expect([].filter(completed.predicate)).toEqual([]);
  });
});

describe('сортировки', () => {
  it('«Сначала новые» — по убыванию createdAt', () => {
    expect(apply('all', 'new')).toEqual(['b', 'a', 'c']);
  });

  it('«Сначала старые» — по возрастанию createdAt', () => {
    expect(apply('all', 'old')).toEqual(['c', 'a', 'b']);
  });

  it('«А → Я» сортирует по русскому алфавиту', () => {
    expect(apply('all', 'az')).toEqual(['b', 'a', 'c']); // Арбуз, Банан, Вишня
  });

  it('«Я → А» — обратный алфавитный порядок', () => {
    expect(apply('all', 'za')).toEqual(['c', 'a', 'b']); // Вишня, Банан, Арбуз
  });

  it('сортировка не меняет исходный массив', () => {
    const copy = JSON.parse(JSON.stringify(todos));
    apply('all', 'az');
    expect(todos).toEqual(copy);
  });
});

describe('createId', () => {
  it('возвращает непустую строку и разные значения при разных вызовах', () => {
    const first = createId();
    const second = createId();
    expect(typeof first).toBe('string');
    expect(first.length).toBeGreaterThan(0);
    expect(first).not.toBe(second);
  });
});
