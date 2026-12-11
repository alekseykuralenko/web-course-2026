import { useState } from 'react';
import { STATUSES } from '../constants.js';

const STARS = [1, 2, 3, 4, 5];

function TodoItem({ item, onStatusChange, onRate, onEdit, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(item.title);
  const [hoverStar, setHoverStar] = useState(0);

  const isWatched = item.status === 'watched';
  const shownRating = hoverStar || item.rating;

  function startEdit() {
    setDraft(item.title);
    setIsEditing(true);
  }

  function saveEdit() {
    const cleanTitle = draft.trim();
    if (!cleanTitle) return;
    onEdit(item.id, cleanTitle);
    setIsEditing(false);
  }

  function handleEditKeyDown(event) {
    if (event.key === 'Enter') saveEdit();
    if (event.key === 'Escape') setIsEditing(false);
  }

  function handleStarClick(star) {
    onRate(item.id, star === item.rating ? 0 : star);
  }

  return (
    <li className={`item item--${item.status}`}>
      <div className="item__main">
        {isEditing ? (
          <input
            className="item__edit"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleEditKeyDown}
            aria-label="Новое название"
            autoFocus
          />
        ) : (
          <h3 className="item__title">{item.title}</h3>
        )}
        <div className="stars">
          {STARS.map((star) => (
            <button
              key={star}
              type="button"
              className={star <= shownRating ? 'star star--on' : 'star'}
              disabled={!isWatched}
              onClick={() => handleStarClick(star)}
              onMouseEnter={() => setHoverStar(star)}
              onMouseLeave={() => setHoverStar(0)}
              aria-label={`Оценка ${star}`}
            >
              ★
            </button>
          ))}
          <span className="stars__text">
            {isWatched ? (item.rating ? `${item.rating} из 5` : 'не оценён') : 'оценка после просмотра'}
          </span>
        </div>
      </div>

      <div className="item__controls">
        <div className="segmented" role="group" aria-label="Статус">
          {STATUSES.map((status) => (
            <button
              key={status.id}
              type="button"
              className={status.id === item.status ? 'segmented__btn segmented__btn--active' : 'segmented__btn'}
              onClick={() => onStatusChange(item.id, status.id)}
            >
              {status.label}
            </button>
          ))}
        </div>
        <div className="item__actions">
          {isEditing ? (
            <button type="button" className="link" onClick={saveEdit}>Сохранить</button>
          ) : (
            <button type="button" className="link" onClick={startEdit}>Изменить</button>
          )}
          <button type="button" className="link link--danger" onClick={() => onDelete(item.id)}>Удалить</button>
        </div>
      </div>
    </li>
  );
}

export default TodoItem;
