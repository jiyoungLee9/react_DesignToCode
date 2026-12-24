import { Link } from 'react-router';
import './SetupCheck.scss';

// 환경 확인용 임시 화면. 공통 layout과 첫 화면이 생기면 교체한다.
export default function SetupCheck({ notFound = false }) {
  return (
    <main className="setup-check">
      <h1 className="setup-check__title">Design to Code 퍼블리싱</h1>
      {notFound ? (
        <p className="setup-check__text setup-check__text--warning">
          없는 주소입니다. <Link to="/">처음 화면으로 이동</Link>
        </p>
      ) : (
        <p className="setup-check__text">실행 환경 확인 화면 (React · react-router · Sass)</p>
      )}
    </main>
  );
}
