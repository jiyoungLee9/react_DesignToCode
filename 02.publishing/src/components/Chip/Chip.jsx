import { Link } from 'react-router';
import './Chip.scss';

// 필터 칩. 여러 개를 묶는 쪽에서 role="group"과 이름을 준다.
// to를 주면 같은 모양의 이동 링크가 된다. selected는 버튼에만 쓴다.
export default function Chip({
  selected = false,
  size = 'm',
  to,
  type = 'button',
  className,
  children,
  ...rest
}) {
  const classes = ['chip', `chip--${size}`, className].filter(Boolean).join(' ');

  if (to) {
    return (
      <Link {...rest} to={to} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button {...rest} type={type} className={classes} aria-pressed={selected}>
      {children}
    </button>
  );
}
