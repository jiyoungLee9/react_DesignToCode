export const categories = ['전체', '예금', '적금', '개인사업자'];

// 추천순은 받은 순서 그대로다
const comparators = {
  추천순: () => 0,
  판매순: (a, b) => b.sales - a.sales,
  출시순: (a, b) => b.released.localeCompare(a.released),
  상품명순: (a, b) => a.title.localeCompare(b.title, 'ko'),
};

export const sorts = Object.keys(comparators);

export const pageSizes = [5, 10, 20];

export const initialConditions = { category: '전체', keyword: '', sort: '추천순', pageSize: 10 };

// 띄어쓰기와 대소문자가 달라도 찾는다
const normalize = (text) => text.replaceAll(/\s/g, '').toLowerCase();

export const search = (products, { category, keyword, sort }) =>
  products
    .filter((product) => category === '전체' || product.category === category)
    .filter(({ title }) => normalize(title).includes(normalize(keyword)))
    .toSorted(comparators[sort]);

// 스크린리더에 알리는 결과. '자유' 검색 결과, 적금 상품 1건을 추천순으로 10개씩 보여 줍니다.
export const describe = ({ category, keyword, sort, pageSize }, count) => {
  const prefix = keyword && `'${keyword}' 검색 결과, `;
  return count > 0
    ? `${prefix}${category} 상품 ${count}건을 ${sort}으로 ${pageSize}개씩 보여 줍니다.`
    : `${prefix}조건에 맞는 상품이 없습니다.`;
};
