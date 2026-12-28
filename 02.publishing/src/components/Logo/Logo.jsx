import './Logo.scss';

// 홈 링크로 쓸 때는 감싸는 링크에 aria-label="데모은행 홈"을 준다.
export default function Logo({ tone = 'default', className, ...rest }) {
  return (
    <span {...rest} className={['logo', `logo--${tone}`, className].filter(Boolean).join(' ')}>
      <span
        className={['logo__mark', tone === 'inverse' && 'logo__mark--inverse']
          .filter(Boolean)
          .join(' ')}
        aria-hidden="true"
      />
      <span className="logo__wordmark">데모은행</span>
    </span>
  );
}
