export const STATUSES = [
  { id: 'planned', label: 'Хочу посмотреть' },
  { id: 'watching', label: 'Смотрю' },
  { id: 'watched', label: 'Посмотрел' },
];

export const FILTERS = [
  { id: 'all', label: 'Все', predicate: () => true },
  ...STATUSES.map((status) => ({
    id: status.id,
    label: status.label,
    predicate: (item) => item.status === status.id,
  })),
  { id: 'unrated', label: 'Без оценки', predicate: (item) => item.status === 'watched' && item.rating === 0 },
];

export const SAMPLE_ITEMS = [
  { id: 's1', title: 'Во все тяжкие', status: 'watched', rating: 5, createdAt: 1 },
  { id: 's2', title: 'Тьма', status: 'watching', rating: 0, createdAt: 2 },
  { id: 's3', title: 'Шерлок', status: 'planned', rating: 0, createdAt: 3 },
];

export function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
