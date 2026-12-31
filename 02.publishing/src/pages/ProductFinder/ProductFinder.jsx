import { useState } from 'react';
import usePageTitle from '../../hooks/usePageTitle.js';
import PageHeader from '../../layouts/PageHeader/PageHeader.jsx';
import { products } from '../../mock/products.js';
import ProductFilter from './ProductFilter.jsx';
import ProductResult from './ProductResult.jsx';
import { describe, initialConditions, search } from './search.js';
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
      <ProductFilter category={conditions.category} onSearch={change} />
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
