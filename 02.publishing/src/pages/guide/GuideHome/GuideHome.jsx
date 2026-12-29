import { Link } from 'react-router';
import GuidePage from '../GuidePage/GuidePage.jsx';
import { guides } from '../guides.js';
import './GuideHome.scss';

const screens = [
  { path: '/accounts', name: '내 계좌' },
  { path: '/transactions', name: '거래내역' },
  { path: '/products', name: '상품 찾기' },
];

export default function GuideHome() {
  return (
    <GuidePage title="컴포넌트 가이드">
      <p>
        화면에 쓰는 디자인 값(CSS 변수)과 컴포넌트의 예제, 사용 코드, props, 접근성 주의점을
        모았습니다. 설치 방법과 공통 규칙은 저장소의 개발자 전달 가이드
        문서(01.doc/개발자전달가이드.md)에 있습니다.
      </p>
      <section className="guide-home__section" aria-labelledby="guide-components">
        <h2 id="guide-components" className="guide-home__title">
          디자인 값과 컴포넌트
        </h2>
        <ul className="guide-home__list">
          {guides.map(({ path, name, description }) => (
            <li key={path}>
              <Link to={path} className="guide-home__link">
                <span className="guide-home__name">{name}</span>
                {description}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="guide-home__section" aria-labelledby="guide-screens">
        <h2 id="guide-screens" className="guide-home__title">
          업무 화면
        </h2>
        <ul className="guide-home__list">
          {screens.map(({ path, name }) => (
            <li key={path}>
              <Link to={path} className="guide-home__link">
                <span className="guide-home__name">{name}</span>
                {path}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </GuidePage>
  );
}
