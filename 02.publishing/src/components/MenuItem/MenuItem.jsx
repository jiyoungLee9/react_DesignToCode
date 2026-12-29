import { Link } from 'react-router';
import Icon from '../Icon/Icon.jsx';
import './MenuItem.scss';

// 모바일 전체 메뉴의 항목. current는 NavItem과 같다.
export default function MenuItem({ current, className, children, ...rest }) {
  return (
    <Link
      {...rest}
      className={['menu-item', className].filter(Boolean).join(' ')}
      aria-current={current || undefined}
    >
      <span className="menu-item__label">{children}</span>
      <Icon name="chevron-right" size="m" />
    </Link>
  );
}
