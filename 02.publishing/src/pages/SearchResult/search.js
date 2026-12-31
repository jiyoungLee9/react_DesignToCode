import includesText from '../../utils/includesText.js';

const pick = (items, keyword, fields) =>
  items.filter((item) => fields.some((field) => includesText(item[field], keyword)));

// 종류별 결과. 검색어가 없으면 아무것도 찾지 않는다
export const search = ({ products, benefits, menus, faqs }, keyword) => {
  if (!keyword) return { products: [], benefits: [], menus: [], faqs: [] };
  const text = ['title', 'description'];
  return {
    products: pick(products, keyword, text),
    benefits: pick(benefits, keyword, text),
    menus: pick(menus, keyword, text),
    faqs: pick(faqs, keyword, ['question', 'answer']),
  };
};
