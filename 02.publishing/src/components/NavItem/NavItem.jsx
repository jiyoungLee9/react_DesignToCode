import { Link } from 'react-router';
import './NavItem.scss';

// GNB의 메뉴 항목. current는 그 화면이면 'page', 그 메뉴의 하위 화면이면 true.
export default function NavItem({ current, className, children, ...rest }) {
  return (
    <Link
      {...rest}
      className={['nav-item', className].filter(Boolean).join(' ')}
      aria-current={current || undefined}
    >
      {children}
    </Link>
  );
}
