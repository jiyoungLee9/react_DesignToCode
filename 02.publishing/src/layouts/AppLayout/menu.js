// 업무 화면의 메뉴와 바닥글 링크. children은 메뉴에는 없지만 그 메뉴에 속하는 화면이다.
// /products/301처럼 to 아래의 주소는 적지 않아도 그 메뉴에 속한다.
export const menu = [
  { label: '내 계좌', to: '/accounts', children: ['/transactions'] },
  { label: '이체', to: '/transfer' },
  { label: '상품', to: '/products' },
  { label: '고객지원', to: '/support' },
];

export const footerLinks = [
  { label: '개인정보처리방침', to: '/privacy', strong: true },
  { label: '이용약관', to: '/terms' },
  { label: '접근성 안내', to: '/accessibility' },
  { label: '고객지원', to: '/support' },
];
