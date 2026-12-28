import Icon from '../Icon/Icon.jsx';
import './IconButton.scss';

// 아이콘만 보이므로 label이 스크린리더가 읽는 이름이 된다 (필수)
export default function IconButton({
  icon,
  label,
  variant = 'ghost',
  size = 'm',
  type = 'button',
  className,
  ...rest
}) {
  if (!label) throw new Error(`IconButton에 label이 없습니다: ${icon}`);

  return (
    <button
      {...rest}
      type={type}
      className={['icon-button', `icon-button--${variant}`, `icon-button--${size}`, className]
        .filter(Boolean)
        .join(' ')}
      aria-label={label}
    >
      <Icon name={icon} size={size === 's' ? 'm' : 'l'} />
    </button>
  );
}
