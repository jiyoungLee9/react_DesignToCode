import IconButton from '../IconButton/IconButton.jsx';
import './Pagination.scss';

const visibleCount = 5;

// 페이지 이동. 현재 페이지가 가운데 오도록 최대 5개를 보여 준다.
export default function Pagination({
  page,
  total,
  onChange,
  label = '페이지 이동',
  className,
  ...rest
}) {
  const first = Math.max(1, Math.min(page - 2, total - visibleCount + 1));
  const pages = Array.from({ length: Math.min(visibleCount, total) }, (_, i) => first + i);

  const move = (next) => {
    if (next !== page && next >= 1 && next <= total) onChange(next);
  };

  // 끝 페이지에서도 disabled 대신 aria-disabled를 쓴다. disabled로 바뀌면 누르던 버튼이 초점을 잃는다
  const arrow = (icon, name, next) => (
    <li>
      <IconButton
        icon={icon}
        label={name}
        className="pagination__arrow"
        aria-disabled={next < 1 || next > total || undefined}
        onClick={() => move(next)}
      />
    </li>
  );

  return (
    <nav
      {...rest}
      aria-label={label}
      className={['pagination', className].filter(Boolean).join(' ')}
    >
      <ul className="pagination__list">
        {arrow('chevron-left', '이전 페이지', page - 1)}
        {pages.map((number) => (
          <li key={number}>
            <button
              type="button"
              className="pagination__item"
              aria-current={number === page ? 'page' : undefined}
              onClick={() => move(number)}
            >
              {number}
              <span className="visually-hidden"> 페이지</span>
            </button>
          </li>
        ))}
        {arrow('chevron-right', '다음 페이지', page + 1)}
      </ul>
    </nav>
  );
}
