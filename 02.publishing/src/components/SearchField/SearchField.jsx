import { useId } from 'react';
import IconButton from '../IconButton/IconButton.jsx';
import './SearchField.scss';

// 검색창. 돋보기는 제출 버튼이므로 화면에서 <form role="search">로 감싼다.
export default function SearchField({ id, label, buttonLabel = '검색', className, ...rest }) {
  const autoId = useId();
  if (!label) throw new Error('SearchField에 label이 없습니다');

  return (
    <div className={['search-field', className].filter(Boolean).join(' ')}>
      <label htmlFor={id ?? autoId} className="visually-hidden">
        {label}
      </label>
      <input
        placeholder=" "
        {...rest}
        id={id ?? autoId}
        type="search"
        className="search-field__input"
      />
      <IconButton
        type="submit"
        icon="search"
        label={buttonLabel}
        className="search-field__button"
      />
    </div>
  );
}
