function Stats({ stats }) {
  const { total, planned, watching, watched } = stats;
  const percent = total === 0 ? 0 : Math.round((watched / total) * 100);

  return (
    <section className="panel stats">
      <div className="stats__numbers">
        <span>Всего: <strong>{total}</strong></span>
        <span>Хочу: <strong>{planned}</strong></span>
        <span>Смотрю: <strong>{watching}</strong></span>
        <span>Посмотрел: <strong>{watched}</strong></span>
      </div>
      <div className="progress" aria-label={`Просмотрено ${percent}%`}>
        <div className="progress__bar" style={{ width: `${percent}%` }} />
      </div>
    </section>
  );
}

export default Stats;
