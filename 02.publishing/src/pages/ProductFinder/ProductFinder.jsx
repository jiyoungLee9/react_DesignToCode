import usePageTitle from '../../hooks/usePageTitle.js';
import PageHeader from '../../layouts/PageHeader/PageHeader.jsx';

// 임시 화면. 내용은 WBS 3.3에서 만든다.
export default function ProductFinder() {
  usePageTitle('상품 찾기');

  return <PageHeader title="상품 찾기" parents={[{ label: '상품' }]} />;
}
