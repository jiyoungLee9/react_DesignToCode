import Button from '../../components/Button/Button.jsx';
import PageTitle from '../../components/PageTitle/PageTitle.jsx';
import usePageTitle from '../../hooks/usePageTitle.js';
import './NotFound.scss';

export default function NotFound() {
  usePageTitle('없는 페이지');

  return (
    <div className="not-found">
      <PageTitle title="없는 페이지입니다" />
      <Button size="m" to="/accounts" className="not-found__link">
        내 계좌로 이동
      </Button>
    </div>
  );
}
