import './Chip.scss';

// 필터 칩. 여러 개를 묶는 쪽에서 role="group"과 이름을 준다.
export default function Chip({
  selected = false,
  size = 'm',
  type = 'button',
  className,
  children,
  ...rest
}) {
  return (
    <button
      {...rest}
      type={type}
      className={['chip', `chip--${size}`, className].filter(Boolean).join(' ')}
      aria-pressed={selected}
    >
      {children}
    </button>
  );
}
