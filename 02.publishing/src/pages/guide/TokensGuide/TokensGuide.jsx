import { useId } from 'react';
import Table from '../../../components/Table/Table.jsx';
import GuidePage from '../GuidePage/GuidePage.jsx';
import { referenceOf, textStyles, tokensOf } from './tokens.js';
import './TokensGuide.scss';

const colorGroups = [
  { group: 'color-bg', title: '배경색', note: '이름이 subtle로 끝나는 색은 연한 배경입니다.' },
  {
    group: 'color-text',
    title: '글자색',
    note: 'strong으로 끝나는 색은 연한 배경 위의 작은 글자에만 씁니다. rise는 상승(빨강), fall은 하락(파랑)이며 부호나 글자를 함께 씁니다.',
  },
  { group: 'color-border', title: '선 색', note: '입력창 테두리에는 input을 씁니다.' },
  { group: 'color-icon', title: '아이콘 색', note: '아이콘은 부모의 글자색(color)을 따릅니다.' },
  {
    group: 'color-data',
    title: '데이터 색',
    note: '차트에 씁니다. 색만으로 항목을 구분하지 않습니다.',
  },
];

const shadowUses = {
  '--shadow-card': '카드, 패널',
  '--shadow-floating': '펼친 목록, 대화상자처럼 떠 있는 요소',
  '--focus-ring': '키보드 초점. 전역으로 적용되어 있어 컴포넌트에서 다시 쓰지 않습니다.',
};

const nameColumn = {
  key: 'name',
  label: '변수',
  rowHeader: true,
  render: ({ name }) => <code>{name}</code>,
};
const valueColumn = { key: 'value', label: '값' };

// 견본의 모양은 변수마다 달라 style로 준다
const previewColumn = (shape, styleOf) => ({
  key: 'preview',
  label: '모양',
  render: ({ name }) => (
    <span
      className={`tokens-guide__shape tokens-guide__shape--${shape}`}
      style={styleOf(`var(${name})`)}
      aria-hidden="true"
    />
  ),
});

function Section({ title, children }) {
  const id = useId();

  return (
    <section className="tokens-guide__section" aria-labelledby={id}>
      <h2 id={id} className="tokens-guide__title">
        {title}
      </h2>
      {children}
    </section>
  );
}

function ColorList({ group, label }) {
  return (
    <ul className="tokens-guide__colors" aria-label={label}>
      {tokensOf(group).map(({ name, value }) => {
        const reference = referenceOf(value);
        return (
          <li key={name} className="tokens-guide__color">
            <span className="tokens-guide__swatch" style={{ backgroundColor: `var(${name})` }} />
            <code className="tokens-guide__name">{name}</code>
            {reference && <span className="tokens-guide__value">{reference.name.slice(2)}</span>}
            <span className="tokens-guide__value">{reference?.value ?? value}</span>
          </li>
        );
      })}
    </ul>
  );
}

// 디자인 값 목록. 컴포넌트 설명이 아니므로 ComponentDoc 형식을 따르지 않는다 (코드규칙 §3-1)
export default function TokensGuide() {
  return (
    <GuidePage title="디자인 값">
      <div className="tokens-guide__intro">
        <p>
          색, 글자, 간격은 값을 직접 적지 않고 CSS 변수로 씁니다. 이름은 그림자·초점을 빼면 Figma
          변수와 같습니다. 이 화면은 변수 파일(src/styles/tokens)을 읽어 만들므로 파일을 고치면 함께
          바뀝니다.
        </p>
        <pre className="tokens-guide__code">
          <code>{`padding: var(--spacing-16);
color: var(--color-text-primary);`}</code>
        </pre>
      </div>

      <Section title="색">
        {colorGroups.map(({ group, title, note }) => (
          <div key={group} className="tokens-guide__group">
            <h3 className="tokens-guide__heading">{title}</h3>
            <p>{note}</p>
            <ColorList group={group} label={title} />
          </div>
        ))}
      </Section>

      <Section title="글자">
        <div className="tokens-guide__group">
          <h3 className="tokens-guide__heading">텍스트 스타일</h3>
          <p>
            크기, 행간, 굵기, 자간을 한 번에 넣습니다. 아래 이름을{' '}
            <code>{`@include type.text-style('이름');`}</code>에 적습니다.
          </p>
          <ul className="tokens-guide__texts">
            {textStyles.map(({ name, size, lineHeight, weight, letterSpacing }) => (
              <li key={name} className="tokens-guide__text">
                <span className={`tokens-guide__sample tokens-guide__sample--${name}`}>
                  총 잔액 1,250,000원
                </span>
                <code className="tokens-guide__name">{name}</code>
                <span className="tokens-guide__value">
                  크기 {size} · 행간 {lineHeight} · 굵기 {weight} · 자간 {letterSpacing}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="tokens-guide__group">
          <h3 className="tokens-guide__heading">글자 변수</h3>
          <p>텍스트 스타일이 쓰는 값입니다. 보통은 텍스트 스타일을 씁니다.</p>
          <Table
            caption="글자 변수"
            summary="변수 이름마다 값을 적었습니다."
            columns={[nameColumn, valueColumn]}
            rows={tokensOf('font')}
          />
        </div>
      </Section>

      <Section title="간격">
        <p>안쪽 여백(padding)과 요소 사이(gap)에 씁니다. 이름의 숫자가 px 값입니다.</p>
        <Table
          caption="간격 변수"
          summary="변수 이름마다 값과 길이를 보여 줍니다."
          columns={[nameColumn, valueColumn, previewColumn('bar', (width) => ({ width }))]}
          rows={tokensOf('spacing')}
        />
      </Section>

      <Section title="모서리·선 두께">
        <Table
          caption="모서리 변수"
          summary="변수 이름마다 값과 둥근 정도를 보여 줍니다."
          columns={[
            nameColumn,
            valueColumn,
            previewColumn('corner', (borderRadius) => ({ borderRadius })),
          ]}
          rows={tokensOf('radius')}
        />
        <Table
          caption="선 두께 변수"
          summary="변수 이름마다 값과 두께를 보여 줍니다."
          columns={[
            nameColumn,
            valueColumn,
            previewColumn('line', (borderWidth) => ({ borderWidth })),
          ]}
          rows={tokensOf('border-width')}
        />
      </Section>

      <Section title="크기·레이아웃">
        <p>
          767px 이하에서 값이 달라지는 변수가 있습니다. 같은 이름을 쓰면 폭에 맞는 값이 적용됩니다.
          layout-page-width는 Figma 화면 폭이라 코드에서 폭으로 쓰지 않습니다.
          layout-content-width는 767px 이하에서 최대 폭으로 쓰지 않고 좌우 여백 16px로 처리합니다.
        </p>
        <p className="tokens-guide__hint">표가 화면보다 넓으면 옆으로 밀어서 볼 수 있습니다.</p>
        <Table
          caption="크기와 레이아웃 변수"
          summary="변수 이름마다 PC 값과 767px 이하 값을 적었습니다."
          columns={[
            nameColumn,
            { key: 'value', label: 'PC' },
            { key: 'mobile', label: '767px 이하', render: ({ mobile }) => mobile ?? 'PC와 같음' },
          ]}
          rows={tokensOf('size', 'layout')}
        />
      </Section>

      <Section title="그림자·초점">
        <p>Figma 변수가 아니라 효과 스타일(Shadow, Focus)을 옮긴 코드 전용 변수입니다.</p>
        <ul className="tokens-guide__shadows">
          {tokensOf('shadow', 'focus').map(({ name, value }) => (
            <li key={name} className="tokens-guide__shadow">
              <span className="tokens-guide__panel" style={{ boxShadow: `var(${name})` }} />
              <code className="tokens-guide__name">{name}</code>
              <span>{shadowUses[name]}</span>
              <span className="tokens-guide__value">{value}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="원시 색">
        <p>
          위의 색 변수가 참조하는 값입니다. 컴포넌트에서 직접 쓰지 않습니다. 맞는 색이 없으면
          디자인에 색 변수를 먼저 추가합니다.
        </p>
        <ColorList group="primitive" label="원시 색" />
      </Section>
    </GuidePage>
  );
}
