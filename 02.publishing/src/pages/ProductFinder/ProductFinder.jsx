import { useState } from 'react';
import SearchFilter from '../../components/SearchFilter/SearchFilter.jsx';
import usePageTitle from '../../hooks/usePageTitle.js';
import PageHeader from '../../layouts/PageHeader/PageHeader.jsx';
import { products } from '../../mock/products.js';
import ProductResult from './ProductResult.jsx';
import { categories, describe, initialConditions, search } from './search.js';
import './ProductFinder.scss';

export default function ProductFinder() {
  usePageTitle('상품 찾기');
  const [conditions, setConditions] = useState(initialConditions);
  const [changeCount, setChangeCount] = useState(0);
  const [favorites, setFavorites] = useState([]);

  const result = search(products, conditions);

  const change = (changes) => {
    setConditions({ ...conditions, ...changes });
    setChangeCount(changeCount + 1);
  };

  const changeFavorite = (id, favorite) =>
    setFavorites(favorite ? [...favorites, id] : favorites.filter((item) => item !== id));

  return (
    <div className="product-finder">
      <PageHeader title="상품 찾기" parents={[{ label: '상품' }]} />
      <SearchFilter
        label="상품 검색"
        categories={categories}
        categoryLabel="상품 분류"
        category={conditions.category}
        fieldLabel="상품명"
        buttonLabel="상품 검색"
        placeholder="상품명을 입력하세요"
        onSearch={change}
      />
      <section aria-label="검색 결과">
        <p role="status" className="visually-hidden">
          {changeCount > 0 && describe(conditions, result.length)}
        </p>
        <ProductResult
          products={result}
          conditions={conditions}
          changeCount={changeCount}
          favorites={favorites}
          onChange={change}
          onFavoriteChange={changeFavorite}
        />
      </section>
    </div>
  );
}
