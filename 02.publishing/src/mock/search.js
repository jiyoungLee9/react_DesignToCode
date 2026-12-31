// 통합검색에서만 쓰는 가상 정보. 상품과 질문은 products.js와 faqs.js에서 찾는다

// 추천 검색어. 모두 아래 혜택에서 한 건 이상 찾아진다
export const suggestedKeywords = ['신규가입', '퇴직연금', '환전', '나라사랑', '추천이벤트'];

export const benefits = [
  {
    id: '501',
    title: '신규가입 환영 혜택',
    description: '처음 가입한 고객에게 적금 우대금리를 드립니다.',
  },
  {
    id: '502',
    title: '퇴직연금 시작하기',
    description: '퇴직연금을 처음 준비하는 고객을 위한 안내입니다.',
  },
  {
    id: '503',
    title: '환전 수수료 우대',
    description: '여행 전에 환전하면 수수료를 줄여 드립니다.',
  },
  {
    id: '504',
    title: '나라사랑 장병 혜택',
    description: '복무 중인 장병을 위한 우대 혜택입니다.',
  },
  {
    id: '505',
    title: '친구 추천이벤트',
    description: '친구에게 데모은행을 소개하면 선물을 드립니다.',
  },
];

export const menus = [
  { title: '내 계좌', description: '보유한 계좌와 잔액을 확인합니다.', to: '/accounts' },
  {
    title: '거래내역',
    description: '계좌의 입금과 출금 내역을 조회합니다.',
    to: '/transactions',
  },
  { title: '이체', description: '다른 계좌로 돈을 보냅니다.', to: '/transfer' },
  { title: '상품 찾기', description: '예금과 적금을 종류와 금리로 찾아봅니다.', to: '/products' },
  { title: '고객지원', description: '고객센터와 자주 묻는 질문을 봅니다.', to: '/support' },
];
