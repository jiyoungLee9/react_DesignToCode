import Button from '../../components/Button/Button.jsx';
import PageTitle from '../../components/PageTitle/PageTitle.jsx';
import usePageTitle from '../../hooks/usePageTitle.js';
import './Preparing.scss';

// 시안에 없는 화면. 메뉴와 바닥글 링크가 함께 쓴다.
export default function Preparing({ title }) {
  usePageTitle(title);

  return (
    <div className="preparing">
      <PageTitle title={title} />
      <p>준비 중인 화면입니다. 이 시안에서는 내 계좌, 거래내역, 상품 찾기만 볼 수 있습니다.</p>
      <Button size="m" to="/accounts" className="preparing__link">
        내 계좌로 이동
      </Button>
    </div>
  );
}
