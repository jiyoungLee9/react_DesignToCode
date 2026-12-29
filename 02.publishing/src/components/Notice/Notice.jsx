import Icon from '../Icon/Icon.jsx';
import './Notice.scss';

const icons = {
  info: 'info',
  neutral: 'check-circle',
  success: 'check-circle',
  warning: 'alert',
  error: 'alert',
};

// 안내 박스. 문장은 children, 여러 항목은 items로 받는다.
// error는 나타날 때 스크린리더가 바로 읽는다(role="alert").
export default function Notice({ tone = 'info', title, items, className, children, ...rest }) {
  return (
    <div
      role={tone === 'error' ? 'alert' : undefined}
      {...rest}
      className={['notice', `notice--${tone}`, className].filter(Boolean).join(' ')}
    >
      <Icon name={icons[tone]} size="m" />
      <div className="notice__content">
        {title && <p className="notice__title">{title}</p>}
        {children && <div>{children}</div>}
        {items && (
          <ul>
            {items.map((item) => (
              <li key={item} className="notice__item">
                {item}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
