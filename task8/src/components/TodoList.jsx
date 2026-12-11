import TodoItem from './TodoItem.jsx';

function TodoList({ items, onStatusChange, onRate, onEdit, onDelete }) {
  if (items.length === 0) {
    return <p className="empty">Здесь пока ничего нет</p>;
  }

  return (
    <ul className="list">
      {items.map((item) => (
        <TodoItem
          key={item.id}
          item={item}
          onStatusChange={onStatusChange}
          onRate={onRate}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}

export default TodoList;
