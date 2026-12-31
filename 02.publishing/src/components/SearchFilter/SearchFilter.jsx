import { useState } from 'react';
import Button from '../Button/Button.jsx';
import Chip from '../Chip/Chip.jsx';
import SearchField from '../SearchField/SearchField.jsx';
import './SearchFilter.scss';

// 767 이하에서 일부만 보이는 칩은 브라우저가 스스로 옮기지 않으므로 전체가 보이게 옮긴다
const reveal = (chip) => chip.scrollIntoView({ block: 'nearest', inline: 'nearest' });

// 분류 칩과 검색창. 분류를 누르면 입력해 둔 검색어까지 함께 onSearch({ category, keyword })로 넘긴다.
export default function SearchFilter({
  label,
  categories,
  categoryLabel,
  category,
  fieldLabel,
  buttonLabel,
  placeholder,
  onSearch,
  className,
  ...rest
}) {
  const [text, setText] = useState('');
  const search = (next = category) => onSearch({ category: next, keyword: text.trim() });

  const chips = (
    <div role="group" aria-label={categoryLabel} className="search-filter__chips">
      {categories.map((name) => (
        <Chip
          key={name}
          selected={name === category}
          className="search-filter__chip"
          // 누르는 도중에 칩이 움직이지 않도록 마우스 초점은 onClick에서 처리한다
          onFocus={({ currentTarget }) =>
            currentTarget.matches(':focus-visible') && reveal(currentTarget)
          }
          onClick={(event) => {
            reveal(event.currentTarget);
            search(name);
          }}
        >
          {name}
        </Chip>
      ))}
    </div>
  );

  // 분류는 768 이상에서 검색창 앞, 767 이하에서 뒤에 있다.
  // CSS로 자리만 바꾸면 Tab 순서가 화면과 달라지므로 두 곳에 두고 하나만 보여 준다
  return (
    <form
      {...rest}
      role="search"
      aria-label={label}
      className={['search-filter', className].filter(Boolean).join(' ')}
      onSubmit={(event) => {
        event.preventDefault();
        search();
      }}
    >
      <div className="pc-only">{chips}</div>
      <div className="search-filter__search">
        <SearchField
          label={fieldLabel}
          buttonLabel={buttonLabel}
          placeholder={placeholder}
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="search-filter__field"
        />
        <div className="pc-only">
          <Button type="submit" size="m">
            검색
          </Button>
        </div>
      </div>
      <div className="mobile-only">{chips}</div>
    </form>
  );
}
