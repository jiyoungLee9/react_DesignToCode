import { useEffect, useState } from 'react';
import Button from '../../../components/Button/Button.jsx';
import Chip from '../../../components/Chip/Chip.jsx';
import IconButton from '../../../components/IconButton/IconButton.jsx';
import ComponentDoc from '../ComponentDoc/ComponentDoc.jsx';
import Example from '../Example/Example.jsx';
import GuidePage from '../GuidePage/GuidePage.jsx';
import './ActionGuide.scss';

const buttonVariants = ['primary', 'tonal', 'secondary', 'neutral', 'text'];
const iconButtonVariants = ['ghost', 'outline', 'tonal'];
const periods = ['1주일', '1개월', '3개월'];

// 컴포넌트 예제: Button·IconButton·Chip
export default function ActionGuide() {
  const [favorite, setFavorite] = useState(false);
  const [loading, setLoading] = useState(false);
  const [count, setCount] = useState(0);
  const [period, setPeriod] = useState('1개월');

  useEffect(() => {
    if (!loading) return undefined;
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, [loading]);

  const search = () => {
    setCount(count + 1);
    setLoading(true);
  };

  return (
    <GuidePage title="동작 컴포넌트 예제">
      <ComponentDoc
        name="Button"
        description="글자가 있는 버튼입니다. 한 화면에 primary는 하나만 쓰는 것을 권장합니다."
        code={`<Button size="m" loading={loading} onClick={search}>조회</Button>
<Button variant="secondary" size="s" leadingIcon="print">인쇄</Button>
<Button variant="text" size="s" to="/products">상품 보기</Button>`}
        props={[
          ['children', '글자', '필수', '버튼에 보이는 글자'],
          ['variant', 'primary · tonal · secondary · neutral · text', 'primary', '모양'],
          ['size', 'l · m · s', 'l', '높이 48 · 40 · 32px. 767px 이하에서는 m과 s도 44px입니다.'],
          ['leadingIcon', '아이콘 이름', '없음', '글자 앞 아이콘'],
          ['trailingIcon', '아이콘 이름', '없음', '글자 뒤 아이콘'],
          [
            'loading',
            'true · false',
            'false',
            '처리 중 표시. 초점은 남고 onClick은 실행되지 않습니다.',
          ],
          ['to', '주소', '없음', '주면 링크가 됩니다. disabled·loading과 함께 쓰지 않습니다.'],
          [
            '그 밖',
            'button 속성',
            '없음',
            'type, disabled, onClick, aria-label 등을 그대로 전달합니다.',
          ],
        ]}
        notes={[
          '동작은 버튼, 화면 이동은 to를 준 링크로 씁니다.',
          '문구는 줄바꿈되지 않습니다. 좁은 화면에서 넘치지 않게 짧게 씁니다.',
          '누를 수 없게 할 때는 disabled를 씁니다. aria-disabled는 loading이 관리하므로 직접 주지 않습니다.',
          '불러오는 중에는 이름이 "조회 처리 중"처럼 읽힙니다.',
          '클릭 영역은 44×44px 이상입니다. s 크기를 붙여 놓을 때는 위아래 간격을 12px 이상 둡니다.',
        ]}
      >
        {['l', 'm', 's'].map((size) => (
          <Example key={size} title={`크기 ${size}`}>
            {buttonVariants.map((variant) => (
              <Button key={variant} variant={variant} size={size}>
                {variant} {size}
              </Button>
            ))}
          </Example>
        ))}
        <Example title="비활성">
          {buttonVariants.map((variant) => (
            <Button key={variant} variant={variant} size="m" disabled>
              {variant}
            </Button>
          ))}
        </Example>
        <Example title="불러오는 중">
          {buttonVariants.map((variant) => (
            <Button key={variant} variant={variant} size="m" loading>
              {variant}
            </Button>
          ))}
        </Example>
        <Example title="눌러 보기 (2초 동안 불러오는 중)">
          <Button size="m" loading={loading} onClick={search}>
            조회
          </Button>
          <span role="status">조회 {count}회 실행</span>
        </Example>
        <Example title="아이콘·링크">
          <Button variant="secondary" size="s" leadingIcon="print">
            인쇄
          </Button>
          <Button variant="tonal" size="m" leadingIcon="plus">
            추가
          </Button>
          <Button variant="text" size="s" trailingIcon="chevron-right" to="/products">
            상품 보기
          </Button>
        </Example>
      </ComponentDoc>

      <ComponentDoc
        name="IconButton"
        description="아이콘만 있는 버튼입니다."
        code={`<IconButton icon="search" label="검색" onClick={openSearch} />`}
        props={[
          ['icon', '아이콘 이름', '필수', '보이는 아이콘'],
          ['label', '글자', '필수', '스크린리더가 읽는 버튼 이름. 없으면 오류가 납니다.'],
          ['variant', 'ghost · outline · tonal', 'ghost', '모양'],
          [
            'pressed',
            'true · false',
            '없음',
            '켜고 끄는 버튼일 때만 줍니다. 켜지면 아이콘을 채웁니다. heart·star처럼 채울 수 있는 아이콘에 씁니다.',
          ],
          ['size', 'm · s', 'm', '40 · 32px. 767px 이하에서는 모두 44px입니다.'],
          ['그 밖', 'button 속성', '없음', 'disabled, onClick, aria-* 등을 그대로 전달합니다.'],
        ]}
        notes={[
          'label은 "아이콘"이 아니라 하는 일을 적습니다. 예: 검색, 이전 달',
          'pressed를 쓰면 켜짐 여부를 스크린리더가 알립니다. 상태에 따라 label을 바꾸지 않고, aria-pressed는 직접 주지 않습니다.',
          '클릭 영역이 44×44px이라 s 크기는 서로 12px 이상 띄웁니다.',
        ]}
      >
        {['m', 's'].map((size) => (
          <Example key={size} title={`크기 ${size} (모양별 기본·비활성)`}>
            {iconButtonVariants.flatMap((variant) =>
              [false, true].map((disabled) => (
                <IconButton
                  key={`${variant}-${disabled}`}
                  icon="settings"
                  label={`설정 ${variant} ${size}${disabled ? ' 비활성' : ''}`}
                  variant={variant}
                  size={size}
                  disabled={disabled}
                />
              )),
            )}
          </Example>
        ))}
        <Example title="눌러 보기 (pressed)">
          <IconButton
            icon="heart"
            label="관심 상품"
            variant="outline"
            pressed={favorite}
            onClick={() => setFavorite(!favorite)}
          />
        </Example>
      </ComponentDoc>

      <ComponentDoc
        name="Chip"
        description="조회 기간, 상품 종류처럼 조건을 고르는 필터 칩입니다."
        code={`<div role="group" aria-label="조회 기간">
  <Chip selected={period === '1개월'} onClick={() => setPeriod('1개월')}>1개월</Chip>
</div>`}
        props={[
          ['children', '글자', '필수', '칩에 보이는 글자'],
          ['selected', 'true · false', 'false', '선택 상태. 부모가 관리합니다.'],
          ['size', 'm · s', 'm', '40 · 32px. 767px 이하에서는 모두 44px입니다.'],
          [
            'to',
            '주소',
            '없음',
            '주면 이동 링크가 됩니다. 추천 검색어에 씁니다. selected는 쓰지 않습니다.',
          ],
          ['그 밖', 'button 속성', '없음', 'disabled, onClick, aria-* 등을 그대로 전달합니다.'],
        ]}
        notes={[
          '선택 상태는 aria-pressed로 전달되고 모양도 이 값을 따릅니다.',
          '여러 칩을 묶을 때는 감싸는 요소에 role="group"과 aria-label을 줍니다.',
          '클릭 영역이 44×44px이라 s 크기가 줄바꿈될 수 있으면 위아래 간격을 12px 이상 둡니다.',
        ]}
      >
        {['m', 's'].map((size) => (
          <div
            key={size}
            className="action-guide__chips"
            role="group"
            aria-label={`조회 기간 (크기 ${size})`}
          >
            {periods.map((name) => (
              <Chip
                key={name}
                size={size}
                selected={name === period}
                onClick={() => setPeriod(name)}
              >
                {name}
              </Chip>
            ))}
            <Chip size={size} disabled>
              비활성
            </Chip>
          </div>
        ))}
      </ComponentDoc>
    </GuidePage>
  );
}
