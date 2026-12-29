import textStyleSource from '../../../styles/abstracts/_typography.scss?raw';
import codeSource from '../../../styles/tokens/_code.scss?raw';
import figmaSource from '../../../styles/tokens/_figma.scss?raw';

// 디자인 값 화면의 목록. 손으로 적지 않고 변수 파일을 글자로 읽어 만들므로 파일을 고치면 화면도 바뀐다.
const parse = (scss) =>
  [...scss.matchAll(/^\s*(--[\w-]+):\s*([^;]+);/gm)].map(([, name, value]) => ({ name, value }));

// _figma.scss의 미디어쿼리 안에는 767 이하에서 달라지는 값만 있다
const [pcSource, mobileSource] = figmaSource.split('@media');
const mobileValues = new Map(parse(mobileSource).map(({ name, value }) => [name, value]));

const tokens = [...parse(pcSource), ...parse(codeSource)].map((token) => ({
  ...token,
  id: token.name,
  mobile: mobileValues.get(token.name),
}));
const values = new Map(tokens.map(({ name, value }) => [name, value]));

// 이름 앞부분으로 고른다. 예: tokensOf('radius', 'border-width')
export const tokensOf = (...groups) =>
  tokens.filter(({ name }) => groups.some((group) => name.startsWith(`--${group}-`)));

// var(--primitive-gray-50) → { name: '--primitive-gray-50', value: '#f5f4f8' }
export const referenceOf = (value) => {
  const name = value.match(/^var\((--[\w-]+)\)$/)?.[1];
  return name && { name, value: values.get(name) };
};

// 'body-m-regular': 'md' 'regular' 0 → 크기·행간·굵기 변수의 값
export const textStyles = [
  ...textStyleSource.matchAll(/^\s*'([\w-]+)': '(\w+)' '(\w+)' ([^,]+),/gm),
].map(([, name, step, weight, letterSpacing]) => ({
  name,
  size: values.get(`--font-size-${step}`),
  lineHeight: values.get(`--font-line-height-${step}`),
  weight: values.get(`--font-weight-${weight}`),
  letterSpacing,
}));
