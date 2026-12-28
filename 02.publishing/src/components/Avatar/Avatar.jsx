import './Avatar.scss';

// 장식 전용 (프로젝트정보 D-07). 스크린리더가 읽지 않으므로 옆에 같은 뜻의 글자를 함께 둔다.
export default function Avatar({ tone = 'brand', size = 'm', initial = 'D', className, ...rest }) {
  return (
    <span
      {...rest}
      className={['avatar', `avatar--${tone}`, `avatar--${size}`, className]
        .filter(Boolean)
        .join(' ')}
      aria-hidden="true"
    >
      {initial}
    </span>
  );
}
