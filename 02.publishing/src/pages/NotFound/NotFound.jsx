import Button from '../../components/Button/Button.jsx';
import usePageTitle from '../../hooks/usePageTitle.js';
import './NotFound.scss';

export default function NotFound() {
  usePageTitle('없는 페이지');

  return (
    <div className="not-found">
      <h1>없는 페이지입니다</h1>
      <Button size="m" to="/accounts">
        내 계좌로 이동
      </Button>
    </div>
  );
}
