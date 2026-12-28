import { icons } from './icons.js';
import './Icon.scss';

// 항상 장식이다. 아이콘만 있는 버튼·링크는 그 요소에 aria-label을 준다.
export default function Icon({ name, size = 'l', className, ...rest }) {
  if (!icons[name]) throw new Error(`없는 아이콘입니다: ${name}`);

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      {...rest}
      className={['icon', `icon--${size}`, className].filter(Boolean).join(' ')}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: icons[name] }}
    />
  );
}
