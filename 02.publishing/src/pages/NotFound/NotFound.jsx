import { Link } from 'react-router';
import usePageTitle from '../../hooks/usePageTitle.js';
import './NotFound.scss';

export default function NotFound() {
  usePageTitle('없는 페이지');

  return (
    <>
      <h1>없는 페이지입니다</h1>
      <p>
        <Link to="/accounts" className="not-found__link">
          내 계좌로 이동
        </Link>
      </p>
    </>
  );
}
