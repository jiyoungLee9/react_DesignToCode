import Avatar from '../../../components/Avatar/Avatar.jsx';
import Icon from '../../../components/Icon/Icon.jsx';
import { icons } from '../../../components/Icon/icons.js';
import Logo from '../../../components/Logo/Logo.jsx';
import usePageTitle from '../../../hooks/usePageTitle.js';
import './FoundationGuide.scss';

const iconSizes = ['s', 'm', 'l', 'xl'];
const avatarTones = ['brand', 'green', 'navy', 'neutral'];

// 컴포넌트 예제: 아이콘·로고·Avatar
export default function FoundationGuide() {
  usePageTitle('기초 컴포넌트 예제');

  return (
    <div className="foundation-guide">
      <h1 className="foundation-guide__title">기초 컴포넌트 예제</h1>

      <section className="foundation-guide__section" aria-labelledby="guide-icon">
        <h2 id="guide-icon" className="foundation-guide__heading">
          아이콘
        </h2>
        <ul className="foundation-guide__icons">
          {Object.keys(icons).map((name) => (
            <li key={name} className="foundation-guide__icon">
              <Icon name={name} />
              {name}
            </li>
          ))}
        </ul>
        <ul className="foundation-guide__row">
          {iconSizes.map((size) => (
            <li key={size} className="foundation-guide__item">
              <Icon name="search" size={size} />
              크기 {size}
            </li>
          ))}
        </ul>
      </section>

      <section className="foundation-guide__section" aria-labelledby="guide-logo">
        <h2 id="guide-logo" className="foundation-guide__heading">
          로고
        </h2>
        <div className="foundation-guide__row">
          <Logo />
          <div className="foundation-guide__inverse">
            <Logo tone="inverse" />
          </div>
        </div>
      </section>

      <section className="foundation-guide__section" aria-labelledby="guide-avatar">
        <h2 id="guide-avatar" className="foundation-guide__heading">
          Avatar
        </h2>
        {['m', 'l'].map((size) => (
          <ul key={size} className="foundation-guide__row">
            {avatarTones.map((tone) => (
              <li key={tone} className="foundation-guide__item">
                <Avatar tone={tone} size={size} initial="D" />
                {tone} {size}
              </li>
            ))}
          </ul>
        ))}
      </section>
    </div>
  );
}
