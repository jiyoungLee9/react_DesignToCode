import { Link, NavLink, Outlet } from 'react-router';
import { guides } from '../../pages/guide/guides.js';
import './GuideLayout.scss';

// 개발자용 컴포넌트 가이드의 골격. 업무 화면과 메뉴를 나눈다.
export default function GuideLayout() {
  return (
    <div className="guide-layout">
      <header className="guide-layout__header">
        <div className="guide-layout__bar">
          <Link to="/guide" className="guide-layout__link guide-layout__link--home">
            컴포넌트 가이드
          </Link>
          <nav className="guide-layout__nav" aria-label="가이드 메뉴">
            <ul className="guide-layout__menu">
              {guides.map(({ path, name }) => (
                <li key={path}>
                  <NavLink to={path} className="guide-layout__link">
                    {name}
                  </NavLink>
                </li>
              ))}
              <li className="guide-layout__screens">
                <Link to="/accounts" className="guide-layout__link">
                  업무 화면 보기
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </header>
      <main id="main" className="guide-layout__main" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  );
}
