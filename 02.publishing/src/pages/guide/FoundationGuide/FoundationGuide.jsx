import Avatar from '../../../components/Avatar/Avatar.jsx';
import Icon from '../../../components/Icon/Icon.jsx';
import { icons } from '../../../components/Icon/icons.js';
import Logo from '../../../components/Logo/Logo.jsx';
import ComponentDoc from '../ComponentDoc/ComponentDoc.jsx';
import Example from '../Example/Example.jsx';
import GuidePage from '../GuidePage/GuidePage.jsx';
import './FoundationGuide.scss';

const avatarTones = ['brand', 'green', 'navy', 'neutral'];

// 컴포넌트 예제: Icon·Logo·Avatar
export default function FoundationGuide() {
  return (
    <GuidePage title="기초 컴포넌트 예제">
      <ComponentDoc
        name="Icon"
        description="직접 그린 SVG 아이콘 35개입니다. src/assets/icons의 파일 이름이 아이콘 이름입니다."
        code={`<Icon name="search" size="m" />`}
        props={[
          ['name', '아이콘 이름', '필수', '없는 이름이면 오류가 납니다.'],
          ['size', 's · m · l · xl', 'l', '16 · 20 · 24 · 32px. 선 굵기는 크기에 비례합니다.'],
          ['spin', 'true · false', 'false', '불러오는 중 표시(loader)를 돌립니다.'],
          [
            'filled',
            'true · false',
            'false',
            '안쪽을 채웁니다. heart·star처럼 닫힌 모양에만 씁니다.',
          ],
          ['그 밖', 'span 속성', '없음', 'id, className 등을 그대로 전달합니다.'],
        ]}
        notes={[
          '항상 장식입니다. 스크린리더가 읽지 않으므로 아이콘만 있는 버튼은 IconButton을 씁니다.',
          '색은 부모의 글자색(color)을 따릅니다.',
        ]}
      >
        <Example title="크기">
          {['s', 'm', 'l', 'xl'].map((size) => (
            <span key={size} className="foundation-guide__sample">
              <Icon name="search" size={size} />
              {size}
            </span>
          ))}
        </Example>
        <ul className="foundation-guide__icons" aria-label="아이콘 목록">
          {Object.keys(icons).map((name) => (
            <li key={name} className="foundation-guide__icon">
              <Icon name={name} />
              {name}
            </li>
          ))}
        </ul>
        <Example title="filled">
          <Icon name="heart" filled />
          <Icon name="star" filled />
        </Example>
      </ComponentDoc>

      <ComponentDoc
        name="Logo"
        description="가상 은행 데모은행의 로고입니다."
        code={`<Link to="/accounts" aria-label="데모은행 홈">\n  <Logo />\n</Link>`}
        props={[
          ['tone', 'default · inverse', 'default', '어두운 배경에는 inverse를 씁니다.'],
          ['그 밖', 'span 속성', '없음', 'id, className 등을 그대로 전달합니다.'],
        ]}
        notes={['홈 링크로 쓸 때는 감싸는 링크에 aria-label="데모은행 홈"을 줍니다.']}
      >
        <Example title="tone">
          <Logo />
          <span className="foundation-guide__inverse">
            <Logo tone="inverse" />
          </span>
        </Example>
      </ComponentDoc>

      <ComponentDoc
        name="Avatar"
        description="계좌나 상품 이름 옆에 두는 장식용 머리글자입니다."
        code={`<Avatar tone="green" initial="D" /> 데모 생활비 통장`}
        props={[
          ['tone', 'brand · green · navy · neutral', 'brand', '배경색과 글자색'],
          ['size', 'm · l', 'm', '40 · 48px'],
          ['initial', '글자', 'D', '원 안에 보이는 머리글자'],
          ['그 밖', 'span 속성', '없음', 'id, className 등을 그대로 전달합니다.'],
        ]}
        notes={['스크린리더가 읽지 않습니다. 옆에 같은 뜻의 글자를 반드시 함께 둡니다.']}
      >
        {['m', 'l'].map((size) => (
          <Example key={size} title={`크기 ${size}`}>
            {avatarTones.map((tone) => (
              <span key={tone} className="foundation-guide__sample">
                <Avatar tone={tone} size={size} />
                {tone} {size}
              </span>
            ))}
          </Example>
        ))}
      </ComponentDoc>
    </GuidePage>
  );
}
