import { useState } from 'react';
import Chip from '../../components/Chip/Chip.jsx';
import Pagination from '../../components/Pagination/Pagination.jsx';
import ProductCard from '../../components/ProductCard/ProductCard.jsx';
import Select from '../../components/Select/Select.jsx';
import TableState from '../../components/TableState/TableState.jsx';
import { pageSizes, sorts } from './search.js';
import './ProductResult.scss';

const sortOptions = sorts.map((name) => ({ value: name, label: name }));
const sizeOptions = pageSizes.map((size) => ({ value: size, label: `${size}개씩 보기` }));

// 정렬은 768 이상에서 칩, 767 이하에서 Select다. 개수 선택은 768 이상에만 있다.
function ProductListBar({ category, count, sort, pageSize, onChange }) {
  const title = `${category} 상품`;
  const total = `총 ${count}건`;

  return (
    <>
      <div className="pc-only">
        <div className="product-result__bar">
          <h2 className="product-result__title">{title}</h2>
          <p className="product-result__count">{total}</p>
          <div role="group" aria-label="정렬" className="product-result__sorts">
            {sorts.map((name) => (
              <Chip
                key={name}
                size="s"
                selected={name === sort}
                onClick={() => onChange({ sort: name })}
              >
                {name}
              </Chip>
            ))}
          </div>
          <Select
            label="한 쪽에 볼 개수"
            hideLabel
            options={sizeOptions}
            value={pageSize}
            onChange={(event) => onChange({ pageSize: Number(event.target.value) })}
            className="product-result__size"
          />
        </div>
      </div>
      <div className="mobile-only">
        <div className="product-result__bar">
          <h2 className="visually-hidden">{title}</h2>
          <p className="product-result__count">{total}</p>
          <Select
            label="정렬"
            hideLabel
            options={sortOptions}
            value={sort}
            onChange={(event) => onChange({ sort: event.target.value })}
            className="product-result__sort"
          />
        </div>
      </div>
    </>
  );
}

// condition은 인쇄에만 나오는 정렬과 검색어다
function ProductCards({ products, condition, pageSize, favorites, onFavoriteChange }) {
  const [page, setPage] = useState(1);
  const total = Math.ceil(products.length / pageSize);

  if (products.length === 0) {
    // 결과 수는 화면의 status가 알리므로 여기서는 다시 알리지 않는다
    return (
      <>
        <p className="product-result__condition print-only">{condition}</p>
        <TableState role={undefined} message="조건에 맞는 상품이 없습니다." />
      </>
    );
  }

  return (
    <div className="product-result__body">
      <p className="product-result__condition print-only">
        {condition} (총 {products.length}건 중 {page}/{total}쪽)
      </p>
      <ul className="product-result__cards">
        {products
          .slice((page - 1) * pageSize, page * pageSize)
          .map(({ id, title, description, channels, maxRate, minRate, term }) => (
            <ProductCard
              key={id}
              {...{ title, description, channels, maxRate, minRate, term }}
              to={`/products/${id}`}
              favorite={favorites.includes(id)}
              onFavoriteChange={(favorite) => onFavoriteChange(id, favorite)}
            />
          ))}
      </ul>
      <Pagination page={page} total={total} onChange={setPage} />
    </div>
  );
}

// 검색 결과. 정렬과 개수는 onChange({ sort }), onChange({ pageSize })로 알린다.
// 조건이 바뀌면 changeCount가 바뀌어 쪽이 처음으로 돌아간다.
export default function ProductResult({
  products,
  conditions,
  changeCount,
  favorites,
  onChange,
  onFavoriteChange,
}) {
  const { category, keyword, sort, pageSize } = conditions;
  const condition = keyword ? `검색어 '${keyword}' · ${sort}` : sort;

  return (
    <div className="product-result">
      <ProductListBar {...{ category, sort, pageSize, onChange }} count={products.length} />
      <ProductCards
        key={changeCount}
        {...{ products, condition, pageSize, favorites, onFavoriteChange }}
      />
    </div>
  );
}
