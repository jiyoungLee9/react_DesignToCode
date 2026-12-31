import { useState } from 'react';
import Button from '../../components/Button/Button.jsx';
import Chip from '../../components/Chip/Chip.jsx';
import SearchField from '../../components/SearchField/SearchField.jsx';
import { categories } from './search.js';
import './ProductFilter.scss';

// 분류와 상품명 검색. 분류를 누르면 입력해 둔 검색어까지 함께 onSearch({ category, keyword })로 넘긴다.
export default function ProductFilter({ category, onSearch }) {
  const [text, setText] = useState('');
  const search = (next = category) => onSearch({ category: next, keyword: text.trim() });

  const chips = (
    <div role="group" aria-label="상품 분류" className="product-filter__chips">
      {categories.map((name) => (
        <Chip
          key={name}
          selected={name === category}
          className="product-filter__chip"
          onClick={() => search(name)}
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
      role="search"
      aria-label="상품 검색"
      className="product-filter"
      onSubmit={(event) => {
        event.preventDefault();
        search();
      }}
    >
      <div className="pc-only">{chips}</div>
      <SearchField
        label="상품명"
        buttonLabel="상품 검색"
        placeholder="상품명을 입력하세요"
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="product-filter__field"
      />
      <div className="pc-only">
        <Button type="submit" size="m">
          검색
        </Button>
      </div>
      <div className="mobile-only">{chips}</div>
    </form>
  );
}
