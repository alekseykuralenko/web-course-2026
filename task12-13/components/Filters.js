export default function Filters({ filters, categories, onChange, onReset }) {
  function handleChange(event) {
    onChange({ ...filters, [event.target.name]: event.target.value });
  }

  return (
    <section className="panel filters">
      <label className="field">
        Категория
        <select name="category_id" value={filters.category_id} onChange={handleChange}>
          <option value="">Все</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name} ({category.type === 'income' ? 'доход' : 'расход'})
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Тип
        <select name="type" value={filters.type} onChange={handleChange}>
          <option value="">Все</option>
          <option value="income">Доходы</option>
          <option value="expense">Расходы</option>
        </select>
      </label>
      <label className="field">
        С
        <input type="date" name="from" value={filters.from} onChange={handleChange} />
      </label>
      <label className="field">
        По
        <input type="date" name="to" value={filters.to} onChange={handleChange} />
      </label>
      <button type="button" className="btn btn--ghost" onClick={onReset}>
        Сбросить
      </button>
    </section>
  );
}
