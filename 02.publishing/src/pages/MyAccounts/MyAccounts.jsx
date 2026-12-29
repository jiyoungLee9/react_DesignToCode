import Button from '../../components/Button/Button.jsx';
import usePageTitle from '../../hooks/usePageTitle.js';
import PageHeader from '../../layouts/PageHeader/PageHeader.jsx';

// 임시 화면. 내용은 WBS 3.1에서 만든다. 그때까지 거래내역으로 가는 링크를 둔다.
export default function MyAccounts() {
  usePageTitle('내 계좌');

  return (
    <>
      <PageHeader title="내 계좌" />
      <Button variant="text" size="m" trailingIcon="chevron-right" to="/transactions">
        거래내역
      </Button>
    </>
  );
}
