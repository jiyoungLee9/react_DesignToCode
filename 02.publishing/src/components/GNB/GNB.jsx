import { useState } from 'react';
import { Link } from 'react-router';
import useNavigationClose from '../../hooks/useNavigationClose.js';
import Button from '../Button/Button.jsx';
import IconButton from '../IconButton/IconButton.jsx';
import Logo from '../Logo/Logo.jsx';
import MobileMenu from '../MobileMenu/MobileMenu.jsx';
import NavItem from '../NavItem/NavItem.jsx';
import './GNB.scss';

// 화면 위쪽 공통 메뉴. 767 이하에서는 메뉴 버튼이 MobileMenu를 연다.
// timeLeft는 보여 주기만 한다. 줄이는 것과 만료 안내는 부모가 맡는다.
export default function GNB({
  items,
  homeTo = '/',
  login = true,
  timeLeft,
  onSearch,
  onLogin,
  onExtend,
  onLogout,
  className,
  ...rest
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  useNavigationClose(() => setMenuOpen(false));

  return (
    <header {...rest} className={['gnb', className].filter(Boolean).join(' ')}>
      <div className="gnb__bar">
        <Link to={homeTo} className="gnb__home" aria-label="데모은행 홈">
          <Logo />
        </Link>
        <nav className="gnb__nav" aria-label="주 메뉴">
          <ul className="gnb__menu">
            {items.map(({ label, to, current }) => (
              <li key={label}>
                <NavItem to={to} current={current}>
                  {label}
                </NavItem>
              </li>
            ))}
          </ul>
        </nav>
        <IconButton icon="search" label="검색" aria-haspopup="dialog" onClick={onSearch} />
        <div className="gnb__session">
          {login ? (
            <>
              <span className="gnb__timer">남은 시간 {timeLeft}</span>
              <Button variant="text" size="s" onClick={onExtend}>
                연장
              </Button>
              <Button variant="secondary" size="s" leadingIcon="logout" onClick={onLogout}>
                로그아웃
              </Button>
            </>
          ) : (
            <Button variant="secondary" size="s" onClick={onLogin}>
              로그인
            </Button>
          )}
        </div>
        <div className="mobile-only">
          <IconButton
            icon="menu"
            label="전체 메뉴"
            aria-haspopup="dialog"
            onClick={() => setMenuOpen(true)}
          />
        </div>
      </div>
      <MobileMenu
        open={menuOpen}
        items={items}
        login={login}
        timeLeft={timeLeft}
        onLogin={onLogin}
        onExtend={onExtend}
        onLogout={onLogout}
        onClose={() => setMenuOpen(false)}
      />
    </header>
  );
}
