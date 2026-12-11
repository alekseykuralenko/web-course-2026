import { useState } from 'react';
import { STATUSES } from '../constants.js';

const MAX_TITLE_LENGTH = 80;

function TodoForm({ onAdd }) {
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState('planned');
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError('Введи название сериала');
      return;
    }
    if (cleanTitle.length > MAX_TITLE_LENGTH) {
      setError(`Не длиннее ${MAX_TITLE_LENGTH} символов`);
      return;
    }
    onAdd(cleanTitle, status);
    setTitle('');
    setError('');
  }

  return (
    <form className="panel form" onSubmit={handleSubmit}>
      <input
        className="form__title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Название сериала"
        aria-label="Название сериала"
      />
      <select value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Статус">
        {STATUSES.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
      <button className="btn btn--primary" type="submit">
        Добавить
      </button>
      {error && <p className="form__error">{error}</p>}
    </form>
  );
}

export default TodoForm;
