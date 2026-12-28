import { useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigationType } from 'react-router';
import './AppLayout.scss';

// 모든 화면의 공통 골격. header·footer 안쪽은 임시이며 GNB·Footer 컴포넌트로 바꾼다 (WBS 2.6).
export default function AppLayout() {
  const mainRef = useRef(null);
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const prevPathname = useRef(pathname);

  // 화면을 이동하면 본문으로 초점을 옮긴다. 첫 접속에는 옮기지 않아 첫 Tab이 건너뛰기 링크에 간다.
  useEffect(() => {
    if (prevPathname.current === pathname) return;
    prevPathname.current = pathname;
    mainRef.current.focus({ preventScroll: true });
    // 뒤로·앞으로 가기는 브라우저가 스크롤 위치를 되돌린다
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return (
    <div className="app-layout">
      <a href="#main" className="skip-link">
        본문 바로가기
      </a>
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
      <main id="main" className="app-layout__main" ref={mainRef} tabIndex={-1}>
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
