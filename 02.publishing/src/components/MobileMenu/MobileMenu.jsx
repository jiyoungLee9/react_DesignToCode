import { useId, useRef } from 'react';
import useModalDialog from '../../hooks/useModalDialog.js';
import Button from '../Button/Button.jsx';
import IconButton from '../IconButton/IconButton.jsx';
import MenuItem from '../MenuItem/MenuItem.jsx';
import './MobileMenu.scss';

// 767 이하 전체 메뉴. GNB의 메뉴 버튼이 연다. 열면 닫기 버튼으로 초점이 간다.
export default function MobileMenu({
  open,
  items,
  login = true,
  timeLeft,
  onLogin,
  onExtend,
  onLogout,
  onClose,
  className,
  ...rest
}) {
  const closeRef = useRef(null);
  const id = useId();
  const dialogProps = useModalDialog({
    open,
    onClose,
    initialFocusRef: closeRef,
    mobileOnly: true,
  });

  return (
    <dialog
      {...rest}
      {...dialogProps}
      className={['mobile-menu', className].filter(Boolean).join(' ')}
      aria-labelledby={id}
    >
      <div className="mobile-menu__header">
        <h2 id={id} className="mobile-menu__title">
          전체 메뉴
        </h2>
        <IconButton ref={closeRef} icon="close" label="닫기" onClick={() => onClose()} />
      </div>
      <div className="mobile-menu__body">
        {login && (
          <div className="mobile-menu__session">
            <p className="mobile-menu__timer">남은 시간 {timeLeft}</p>
            <Button variant="secondary" size="m" onClick={onExtend}>
              연장
            </Button>
          </div>
        )}
        <nav aria-label="주 메뉴">
          <ul>
            {items.map(({ label, to, current }) => (
              <li key={label}>
                <MenuItem to={to} current={current} onClick={() => onClose()}>
                  {label}
                </MenuItem>
              </li>
            ))}
          </ul>
        </nav>
        <Button variant="secondary" size="m" onClick={login ? onLogout : onLogin}>
          {login ? '로그아웃' : '로그인'}
        </Button>
      </div>
    </dialog>
  );
}
