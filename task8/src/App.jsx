import { useState } from 'react';
import TodoForm from './components/TodoForm.jsx';
import Filters from './components/Filters.jsx';
import Stats from './components/Stats.jsx';
import TodoList from './components/TodoList.jsx';
import { FILTERS, SAMPLE_ITEMS, createId } from './constants.js';

/** @typedef {{ id: string, title: string, status: 'planned'|'watching'|'watched', rating: number, createdAt: number }} Series */

function App() {
  const [items, setItems] = useState(SAMPLE_ITEMS);
  const [filterId, setFilterId] = useState('all');

  function addItem(title, status) {
    const newItem = { id: createId(), title, status, rating: 0, createdAt: Date.now() };
    setItems([...items, newItem]);
  }

  function changeStatus(id, status) {
    setItems(items.map((item) => (item.id === id ? { ...item, status, rating: status === 'watched' ? item.rating : 0 } : item)));
  }

  function rateItem(id, rating) {
    setItems(items.map((item) => (item.id === id ? { ...item, rating } : item)));
  }

  function editItem(id, title) {
    setItems(items.map((item) => (item.id === id ? { ...item, title } : item)));
  }

  function deleteItem(id) {
    setItems(items.filter((item) => item.id !== id));
  }

  const activeFilter = FILTERS.find((filter) => filter.id === filterId);
  const visibleItems = items.filter(activeFilter.predicate);
  const stats = {
    total: items.length,
    planned: items.filter((item) => item.status === 'planned').length,
    watching: items.filter((item) => item.status === 'watching').length,
    watched: items.filter((item) => item.status === 'watched').length,
  };

  return (
    <div className="app">
      <header className="app__header">
        <h1>Мои сериалы</h1>
        <p>Что смотрю, что посмотрел и что оценил</p>
      </header>
      <TodoForm onAdd={addItem} />
      <Stats stats={stats} />
      <Filters filters={FILTERS} activeId={filterId} onChange={setFilterId} />
      <TodoList
        items={visibleItems}
        onStatusChange={changeStatus}
        onRate={rateItem}
        onEdit={editItem}
        onDelete={deleteItem}
      />
    </div>
  );
}

export default App;
