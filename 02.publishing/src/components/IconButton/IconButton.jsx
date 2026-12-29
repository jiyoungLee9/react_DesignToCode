import Icon from '../Icon/Icon.jsx';
import './IconButton.scss';

// 아이콘만 보이므로 label이 스크린리더가 읽는 이름이 된다 (필수).
// pressed를 주면 켜고 끄는 버튼이 되고, 켜지면 아이콘을 채운다.
export default function IconButton({
  icon,
  label,
  variant = 'ghost',
  size = 'm',
  pressed,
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
      aria-pressed={pressed}
    >
      <Icon name={icon} size={size === 's' ? 'm' : 'l'} filled={pressed} />
    </button>
  );
}
