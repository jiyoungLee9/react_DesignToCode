import { useId } from 'react';
import Chip from '../Chip/Chip.jsx';
import './SuggestedKeywords.scss';

// 추천 검색어. 누르면 바로 그 검색 결과로 이동하는 링크다. items는 [{ label, to }].
export default function SuggestedKeywords({
  title = '이런 검색어를 추천드려요',
  items,
  className,
  ...rest
}) {
  const id = useId();

  return (
    <div {...rest} className={['suggested-keywords', className].filter(Boolean).join(' ')}>
      <p id={id} className="suggested-keywords__title">
        {title}
      </p>
      <ul className="suggested-keywords__list" aria-labelledby={id}>
        {items.map(({ label, to }) => (
          <li key={label}>
            <Chip to={to} className="suggested-keywords__chip">
              {label}
            </Chip>
          </li>
        ))}
      </ul>
    </div>
  );
}
