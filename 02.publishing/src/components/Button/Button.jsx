import { Link } from 'react-router';
import Icon from '../Icon/Icon.jsx';
import './Button.scss';

// 동작은 버튼, to를 주면 같은 모양의 이동 링크가 된다. disabled·loading은 버튼에만 쓴다.
export default function Button({
  variant = 'primary',
  size = 'l',
  leadingIcon,
  trailingIcon,
  loading = false,
  to,
  type = 'button',
  onClick,
  className,
  children,
  ...rest
}) {
  const classes = ['button', `button--${variant}`, `button--${size}`, className]
    .filter(Boolean)
    .join(' ');
  const iconSize = size === 's' ? 's' : 'm';
  const content = (
    <>
      {loading && <Icon name="loader" size={iconSize} className="button__spinner" />}
      {leadingIcon && <Icon name={leadingIcon} size={iconSize} />}
      <span className={loading ? 'button__label button__label--loading' : 'button__label'}>
        {children}
      </span>
      {loading && <span className="visually-hidden">처리 중</span>}
      {trailingIcon && <Icon name={trailingIcon} size={iconSize} />}
    </>
  );

  if (to) {
    return (
      <Link {...rest} to={to} onClick={onClick} className={classes}>
        {content}
      </Link>
    );
  }

  // 불러오는 중에는 disabled 대신 aria-disabled를 써서 초점을 잃지 않게 하고, 실행만 막는다
  const handleClick = (event) => {
    if (loading) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return (
    <button
      {...rest}
      type={type}
      className={classes}
      aria-disabled={loading || undefined}
      onClick={handleClick}
    >
      {content}
    </button>
  );
}
