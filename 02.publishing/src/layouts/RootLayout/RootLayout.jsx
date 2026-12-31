import { useEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router';
import './RootLayout.scss';

// 업무 화면(AppLayout)과 가이드(GuideLayout)의 바깥 틀: 건너뛰기 링크와 화면 이동 후 초점.
// 안쪽 layout에는 <main id="main" tabIndex={-1}>이 있어야 한다.
export default function RootLayout() {
  const { pathname, search } = useLocation();
  // 통합검색은 검색어가 바뀌면 다른 화면으로 본다. 나머지 화면의 주소 조건은 같은 화면의 조회다
  const page = pathname === '/search' ? pathname + search : pathname;
  const navigationType = useNavigationType();
  const prevPage = useRef(page);

  // 화면을 이동하면 본문으로 초점을 옮긴다. 첫 접속에는 옮기지 않아 첫 Tab이 건너뛰기 링크에 간다.
  useEffect(() => {
    if (prevPage.current === page) return;
    prevPage.current = page;
    document.getElementById('main').focus({ preventScroll: true });
    // 뒤로·앞으로 가기는 브라우저가 스크롤 위치를 되돌린다
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [page, navigationType]);

  return (
    <>
      <a href="#main" className="skip-link">
        본문 바로가기
      </a>
      <Outlet />
    </>
  );
}
