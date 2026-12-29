// 가이드 화면 목록. 가이드 메뉴와 첫 화면이 함께 쓴다.
export const guides = [
  { path: '/guide/foundation', name: '기초', components: 'Icon, Logo, Avatar' },
  { path: '/guide/action', name: '동작', components: 'Button, IconButton, Chip' },
  { path: '/guide/form', name: '입력', components: 'TextField, Select, SearchField' },
  { path: '/guide/feedback', name: '알림·상태', components: 'Badge, Notice, Dialog, TableState' },
  {
    path: '/guide/data',
    name: '데이터',
    components: 'Table, TableMeta, Pagination, KeyValue, AccountRow, TransactionRow, ProductCard',
  },
  {
    path: '/guide/layout',
    name: '화면 공통',
    components: 'GNB, MobileMenu, Footer, Breadcrumb, PageTitle, SectionHeader, FilterSheet',
  },
];
