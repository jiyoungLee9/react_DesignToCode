import usePageTitle from '../../../hooks/usePageTitle.js';
import './GuidePage.scss';

// 컴포넌트 예제 화면의 공통 틀
export default function GuidePage({ title, children }) {
  usePageTitle(title);

  return (
    <div className="guide-page">
      <h1 className="guide-page__title">{title}</h1>
      {children}
    </div>
  );
}
