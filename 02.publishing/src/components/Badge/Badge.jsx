import './Badge.scss';

// 상태·분류를 보여 주는 짧은 글자. Figma의 Style 속성은 React의 style과 겹쳐 variant로 받는다.
export default function Badge({
  tone = 'brand',
  variant = 'subtle',
  className,
  children,
  ...rest
}) {
  return (
    <span
      {...rest}
      className={['badge', `badge--${tone}`, `badge--${variant}`, className]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </span>
  );
}
