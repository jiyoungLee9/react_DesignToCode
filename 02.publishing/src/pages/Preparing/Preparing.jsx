import Button from '../../components/Button/Button.jsx';
import PageTitle from '../../components/PageTitle/PageTitle.jsx';
import usePageTitle from '../../hooks/usePageTitle.js';
import './Preparing.scss';

// 시안에 없는 화면. 바닥글 링크와 상품·혜택 상세가 함께 쓴다.
// backTo와 backLabel은 들어온 화면으로 돌아가는 버튼이다.
export default function Preparing({ title, backTo = '/accounts', backLabel = '내 계좌로 이동' }) {
  usePageTitle(title);

  return (
    <div className="preparing">
      <PageTitle title={title} />
      <p>
        준비 중인 화면입니다. 이 시안에서는 내 계좌, 거래내역, 이체, 상품 찾기, 고객지원, 통합검색만
        볼 수 있습니다.
      </p>
      <Button size="m" to={backTo} className="preparing__link">
        {backLabel}
      </Button>
    </div>
  );
}
