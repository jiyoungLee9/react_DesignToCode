import { useId } from 'react';

// 결과가 있는 종류만 보여 준다. children은 li다.
export default function ResultSection({ title, count, children }) {
  const id = useId();
  if (count === 0) return null;

  return (
    <section aria-labelledby={id} className="search-result__section">
      <div className="search-result__bar">
        <h2 id={id} className="search-result__title">
          {title}
        </h2>
        <p className="search-result__count">총 {count}건</p>
      </div>
      <ul className="search-result__list">{children}</ul>
    </section>
  );
}
