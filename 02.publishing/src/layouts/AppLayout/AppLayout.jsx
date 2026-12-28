import { Link, NavLink, Outlet } from 'react-router';
import './AppLayout.scss';

// 업무 화면의 공통 골격. header·footer 안쪽은 임시이며 GNB·Footer 컴포넌트로 바꾼다 (WBS 2.6).
export default function AppLayout() {
  return (
    <div className="app-layout">
      <header className="app-layout__header">
        <div className="app-layout__bar">
          <Link to="/accounts" className="app-layout__link" aria-label="데모은행 홈">
            데모은행
          </Link>
          <nav className="app-layout__nav" aria-label="주 메뉴">
            <NavLink to="/accounts" className="app-layout__link">
              내 계좌
            </NavLink>
            <NavLink to="/transactions" className="app-layout__link">
              거래내역
            </NavLink>
            <NavLink to="/products" className="app-layout__link">
              상품 찾기
            </NavLink>
          </nav>
        </div>
      </header>
      <main id="main" className="app-layout__main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="app-layout__footer">
        <p className="app-layout__copyright">
          © DEMO BANK. 이 화면은 가상 데이터로 만든 시안입니다.
        </p>
      </footer>
    </div>
  );
}
