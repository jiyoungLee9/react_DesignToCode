import { Link } from 'react-router';
import Icon from '../Icon/Icon.jsx';
import './Breadcrumb.scss';

// 현재 화면의 위치. 자기 화면이 없는 상위 메뉴는 to를 빼면 글자로 보인다.
// 767 이하에서는 보이지 않는다 (Figma 모바일 화면에 없음).
export default function Breadcrumb({ current, items = [], homeTo = '/', className, ...rest }) {
  return (
    <nav
      aria-label="현재 위치"
      {...rest}
      className={['breadcrumb', className].filter(Boolean).join(' ')}
    >
      <ol className="breadcrumb__list">
        <li className="breadcrumb__item">
          <Link to={homeTo} className="breadcrumb__link breadcrumb__link--home" aria-label="홈">
            <Icon name="home" size="s" />
          </Link>
        </li>
        {items.map(({ label, to }) => (
          <li key={label} className="breadcrumb__item">
            <Icon name="chevron-right" size="s" className="breadcrumb__separator" />
            {to ? (
              <Link to={to} className="breadcrumb__link">
                {label}
              </Link>
            ) : (
              <span className="breadcrumb__text">{label}</span>
            )}
          </li>
        ))}
        <li className="breadcrumb__item">
          <Icon name="chevron-right" size="s" className="breadcrumb__separator" />
          <span className="breadcrumb__current" aria-current="page">
            {current}
          </span>
        </li>
      </ol>
    </nav>
  );
}
