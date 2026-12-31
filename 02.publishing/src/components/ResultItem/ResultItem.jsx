import { Link } from 'react-router';
import Icon from '../Icon/Icon.jsx';
import './ResultItem.scss';

// 통합검색 결과 한 줄(li). 줄 전체가 링크의 클릭 영역이다.
export default function ResultItem({ title, description, to, className, ...rest }) {
  return (
    <li {...rest} className={['result-item', className].filter(Boolean).join(' ')}>
      <div className="result-item__text">
        <p className="result-item__title">
          <Link to={to} className="result-item__link">
            {title}
          </Link>
        </p>
        <p className="result-item__description">{description}</p>
      </div>
      <Icon name="chevron-right" size="m" className="result-item__icon" />
    </li>
  );
}
