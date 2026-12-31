import includesText from '../../utils/includesText.js';

export const categories = ['전체', '계좌', '이체', '상품', '이용 안내'];

export const initialConditions = { category: '전체', keyword: '' };

export const search = (faqs, { category, keyword }) =>
  faqs
    .filter((faq) => category === '전체' || faq.category === category)
    .filter(({ question, answer }) =>
      [question, answer].some((text) => includesText(text, keyword)),
    );

// 스크린리더에 알리는 결과. '한도' 검색 결과, 이체 질문 1건을 보여 줍니다.
export const describe = ({ category, keyword }, count) => {
  const prefix = keyword && `'${keyword}' 검색 결과, `;
  return count > 0
    ? `${prefix}${category} 질문 ${count}건을 보여 줍니다.`
    : `${prefix}조건에 맞는 질문이 없습니다.`;
};
