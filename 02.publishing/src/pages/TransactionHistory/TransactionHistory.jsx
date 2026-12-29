import usePageTitle from '../../hooks/usePageTitle.js';
import PageHeader from '../../layouts/PageHeader/PageHeader.jsx';

// 임시 화면. 내용은 WBS 3.2에서 만든다.
export default function TransactionHistory() {
  usePageTitle('거래내역');

  return <PageHeader title="거래내역" parents={[{ label: '내 계좌', to: '/accounts' }]} />;
}
