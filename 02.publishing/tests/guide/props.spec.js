import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { parseSync } from 'vite';

// 컴포넌트의 props와 가이드의 props 표를 비교한다. 소스만 읽고 브라우저는 켜지 않는다.
const src = new URL('../../src/', import.meta.url);
const parse = (path) => parseSync(path, readFileSync(new URL(path, src), 'utf8')).program.body;

// 다른 컴포넌트 안에서만 쓰여 가이드에 없다 (개발자전달가이드 2절)
const internal = ['Field', 'MenuItem', 'NavItem'];
// "그 밖" 행이 있으면 따로 적지 않아도 되는 HTML 속성
const htmlProps = ['id', 'className', 'type', 'onClick', 'aria-describedby'];
// 코드에서는 나머지 속성으로 전달하지만 형식을 알아야 해서 따로 적은 것
const passedThrough = { DateField: ['value', 'min', 'max'] };
const rest = '그 밖';

const walk = (node, visit) => {
  if (!node || typeof node !== 'object') return;
  if (node.type) visit(node);
  Object.values(node).forEach((child) => walk(child, visit));
};

const textOf = (node) => (node.type === 'ArrayExpression' ? '[]' : String(node.value));

// { prop 이름: 기본값 글자 또는 undefined }
const propsOf = (name) => {
  const { declaration } = parse(`components/${name}/${name}.jsx`).find(
    ({ type }) => type === 'ExportDefaultDeclaration',
  );
  return Object.fromEntries(
    declaration.params[0].properties.map((property) => {
      if (property.type === 'RestElement') return [rest, undefined];
      const { key, value } = property;
      return [
        key.name ?? key.value,
        value.type === 'AssignmentPattern' ? textOf(value.right) : undefined,
      ];
    }),
  );
};

// { 컴포넌트 이름: [[prop 이름, 값, 기본값, 설명]] }
const docs = {};
for (const folder of readdirSync(new URL('pages/guide/', src))) {
  const path = `pages/guide/${folder}/${folder}.jsx`;
  if (!existsSync(new URL(path, src))) continue;
  const body = parse(path);
  const constants = Object.fromEntries(
    body
      .filter(({ type }) => type === 'VariableDeclaration')
      .flatMap(({ declarations }) => declarations.map(({ id, init }) => [id.name, init])),
  );
  const rowsOf = ({ elements }) =>
    elements.flatMap((row) =>
      row.type === 'SpreadElement'
        ? rowsOf(constants[row.argument.name])
        : [row.elements.map(textOf)],
    );
  walk(body, (node) => {
    if (node.type !== 'JSXOpeningElement' || node.name.name !== 'ComponentDoc') return;
    const attribute = (name) => node.attributes.find((item) => item.name.name === name).value;
    docs[attribute('name').value] = rowsOf(attribute('props').expression);
  });
}

for (const name of readdirSync(new URL('components/', src))) {
  if (internal.includes(name)) continue;

  test(`${name} — 가이드의 props가 코드와 같음`, () => {
    expect(docs, '가이드에 ComponentDoc이 없음').toHaveProperty(name);
    const props = propsOf(name);
    // "columns: width", "items의 current"는 배열 안의 값이라 비교하지 않는다
    const rows = docs[name]
      .filter(([names]) => !/: |의 /.test(names))
      .flatMap(([names, , value]) => names.split(', ').map((item) => [item, value]));
    const written = Object.fromEntries(rows);

    const missing = Object.keys(props).filter(
      (prop) => !(prop in written) && !(rest in written && htmlProps.includes(prop)),
    );
    expect(missing, '가이드에 없는 props').toEqual([]);

    const unknown = Object.keys(written).filter(
      (prop) => !(prop in props) && !passedThrough[name]?.includes(prop),
    );
    expect(unknown, '코드에 없는 props').toEqual([]);

    const wrong = Object.entries(props)
      .filter(([prop, value]) => value !== undefined && prop in written)
      .filter(([prop, value]) => written[prop].replace('빈 배열', '[]') !== value)
      .filter(([prop]) => written[prop] !== 'GNB와 같음')
      .map(([prop, value]) => `${prop}: 코드 ${value}, 가이드 ${written[prop]}`);
    expect(wrong, '기본값이 다른 props').toEqual([]);
  });
}
