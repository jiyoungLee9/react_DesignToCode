import { test, expect } from '@playwright/test';
import { HtmlValidate } from 'html-validate';

// KWCAG 8.1.1. 브라우저가 그린 HTML의 중첩, 중복 id, 잘못된 속성을 검사한다 (index.html은 npm run lint:html).
const validator = new HtmlValidate({
  root: true,
  extends: ['html-validate:recommended'],
  rules: {
    // 소스가 아니라 브라우저가 글자로 바꾼 결과라 표기 방식은 보지 않는다
    'attribute-boolean-style': 'off',
    'attribute-empty-style': 'off',
    'no-trailing-whitespace': 'off',
    // React useId는 _r_0_처럼 밑줄로 시작한다. HTML에서는 올바른 id다
    'valid-id': ['error', { relaxed: true }],
    // 표 열 너비와 디자인 값 견본에만 style을 쓴다 (코드규칙 §3-2)
    'no-inline-style': 'off',
    // PC 메뉴와 닫힌 모바일 메뉴가 같은 이름이다. 함께 드러나지 않으며, 드러난 쪽은 axe가 검사한다
    'unique-landmark': 'off',
    // 표가 넘칠 때만 스크롤 영역에 role="region"을 준다
    'prefer-native-element': ['error', { exclude: ['region'] }],
  },
});

const problems = async (page) => {
  const html = await page.locator('html').evaluate((root) => root.outerHTML);
  const { results } = await validator.validateString(`<!DOCTYPE html>\n${html}`);
  return results
    .flatMap(({ messages }) => messages)
    .map(({ ruleId, message, selector }) => `${ruleId}: ${message} (${selector})`);
};

const paths = [
  '/accounts',
  '/transactions',
  '/transactions?account=999',
  '/products',
  '/products/302',
  '/transfer',
  '/support',
  '/search?q=적금',
  '/search?q=대출',
  '/privacy',
  '/none',
  '/guide',
  '/guide/tokens',
  '/guide/foundation',
  '/guide/action',
  '/guide/form',
  '/guide/feedback',
  '/guide/data',
  '/guide/layout',
];

for (const path of paths) {
  for (const width of [360, 1280]) {
    test(
      `${path} HTML 유효성, 폭 ${width}`,
      { tag: path.startsWith('/guide') ? '@full' : [] },
      async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        expect(await problems(page)).toEqual([]);
      },
    );
  }
}

test('검사가 잘못된 HTML을 찾아냄', async ({ page }) => {
  await page.goto('/accounts');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.locator('#main').evaluate((main) => {
    main.insertAdjacentHTML('beforeend', '<ul id="main"><div></div></ul>');
  });
  const found = (await problems(page)).join('\n');
  expect(found).toContain('no-dup-id');
  expect(found).toContain('element-permitted-content');
});

test('창, 입력 오류, 결과 없음 상태의 HTML 유효성', async ({ page }) => {
  await page.goto('/accounts');
  await page.getByRole('button', { name: '검색' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(await problems(page)).toEqual([]);

  await page.goto('/products');
  await page.getByRole('searchbox').fill('대출');
  await page.keyboard.press('Enter');
  await expect(page.getByText('조건에 맞는 상품이 없습니다.').first()).toBeVisible();
  expect(await problems(page)).toEqual([]);

  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/transactions');
  await page.getByRole('button', { name: '전체 메뉴' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(await problems(page)).toEqual([]);
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: /^조회 조건/ }).click();
  const sheet = page.getByRole('dialog');
  await sheet.getByLabel('시작일').fill('');
  await sheet.getByRole('button', { name: '조회', exact: true }).click();
  await expect(sheet.getByText('시작일을 연·월·일까지')).toBeVisible();
  expect(await problems(page)).toEqual([]);
});

test('이체 오류, 확인 창, 완료 상태의 HTML 유효성', async ({ page }) => {
  const field = (name) => page.getByLabel(name, { exact: true });
  await page.goto('/transfer');
  await page.getByRole('button', { name: '이체하기' }).click();
  await expect(page.getByText('은행을 선택해 주세요.')).toBeVisible();
  expect(await problems(page)).toEqual([]);

  await page.getByRole('button', { name: '김가상' }).click();
  await field('금액(원)').fill('50000');
  await page.getByRole('button', { name: '이체하기' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(await problems(page)).toEqual([]);

  await page.getByRole('dialog').getByRole('button', { name: '이체', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: '이체 완료' })).toBeVisible();
  expect(await problems(page)).toEqual([]);
});

test('고객지원의 펼친 답변과 결과 없음 상태의 HTML 유효성', async ({ page }) => {
  await page.goto('/support');
  await page.getByRole('button', { name: '이체 한도는 얼마인가요?' }).click();
  expect(await problems(page)).toEqual([]);
  await page.getByRole('searchbox').fill('대출');
  await page.keyboard.press('Enter');
  await expect(page.getByText('조건에 맞는 질문이 없습니다.', { exact: true })).toBeVisible();
  expect(await problems(page)).toEqual([]);
});
