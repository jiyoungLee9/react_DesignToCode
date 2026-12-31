import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';
import missedTargets from './missedTargets.js';

const mobile = { width: 360, height: 800 };
const cards = (page) => page.locator('.product-card');
const titles = (page) => cards(page).getByRole('heading', { level: 3 });
const form = (page) => page.getByRole('search', { name: '상품 검색' });
const input = (page) => form(page).getByLabel('상품명');
const chip = (page, name) =>
  page.getByRole('group').getByRole('button', { name, exact: true }).filter({ visible: true });
const status = (page) => page.locator('#main [role="status"]');
const total = (page, count) => page.getByText(`총 ${count}건`).filter({ visible: true });
const expectNoViolations = async (page) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
};

test.beforeEach(async ({ page }) => {
  await page.goto('/products');
});

test('처음에는 시안과 같은 추천순 7건', async ({ page }) => {
  await expect(titles(page)).toHaveText([
    '데모 차곡 자유적금',
    '데모 신규고객 적금',
    '데모 앱으로 모으기 적금',
    '데모 목표 모으기 적금',
    '데모 개인사업자 정기적금',
    '데모 개인사업자 자유적금',
    '데모 한번에 정기예금',
  ]);
  await expect(total(page, 7)).toBeVisible();
  await expect(chip(page, '전체')).toHaveAttribute('aria-pressed', 'true');
  await expect(chip(page, '추천순')).toHaveAttribute('aria-pressed', 'true');
  await expect(status(page)).toBeEmpty();
});

for (const viewport of [{ width: 1280, height: 900 }, mobile]) {
  test(`분류 칩은 바로 반영되고 입력해 둔 검색어도 적용됨, 폭 ${viewport.width}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    for (const [name, count] of [
      ['예금', 1],
      ['적금', 4],
      ['개인사업자', 2],
      ['전체', 7],
    ]) {
      await chip(page, name).click();
      await expect(cards(page)).toHaveCount(count);
      await expect(total(page, count)).toBeVisible();
      await expect(chip(page, name)).toHaveAttribute('aria-pressed', 'true');
      await expect(chip(page, name)).toBeFocused();
    }
    await input(page).fill('자유');
    await expect(cards(page)).toHaveCount(7);
    await chip(page, '적금').click();
    await expect(titles(page)).toHaveText(['데모 차곡 자유적금']);
    await expect(status(page)).toHaveText(
      "'자유' 검색 결과, 적금 상품 1건을 추천순으로 10개씩 보여 줍니다.",
    );
  });
}

test('검색 — Enter, 돋보기, 검색 버튼, 띄어쓰기 무시', async ({ page }) => {
  await input(page).fill('차곡자유');
  await input(page).press('Enter');
  await expect(titles(page)).toHaveText(['데모 차곡 자유적금']);

  await input(page).fill(' 개인사업자 ');
  await form(page).getByRole('button', { name: '상품 검색' }).click();
  await expect(cards(page)).toHaveCount(2);

  await input(page).fill('');
  await form(page).getByRole('button', { name: '검색', exact: true }).click();
  await expect(cards(page)).toHaveCount(7);
});

for (const width of [1280, 360]) {
  test(`결과가 없으면 안내 문구만 보임, 폭 ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await input(page).fill('대출');
    await input(page).press('Enter');
    await expect(page.getByText('조건에 맞는 상품이 없습니다.', { exact: true })).toBeVisible();
    await expect(total(page, 0)).toBeVisible();
    await expect(cards(page)).toHaveCount(0);
    await expect(page.getByRole('navigation', { name: '페이지 이동' })).toHaveCount(0);
    await expect(status(page)).toHaveText("'대출' 검색 결과, 조건에 맞는 상품이 없습니다.");
    await expectNoViolations(page);
  });
}

test('정렬 — 칩과 767 이하 Select가 같은 값을 씀', async ({ page }) => {
  for (const [name, first, last] of [
    ['판매순', '데모 한번에 정기예금', '데모 개인사업자 자유적금'],
    ['출시순', '데모 앱으로 모으기 적금', '데모 한번에 정기예금'],
    ['상품명순', '데모 개인사업자 자유적금', '데모 한번에 정기예금'],
  ]) {
    await chip(page, name).click();
    await expect(titles(page).first()).toHaveText(first);
    await expect(titles(page).last()).toHaveText(last);
  }
  await page.setViewportSize(mobile);
  const select = page.getByLabel('정렬', { exact: true }).filter({ visible: true });
  await expect(select).toHaveValue('상품명순');
  await select.focus();
  await select.selectOption('추천순');
  await expect(titles(page).first()).toHaveText('데모 차곡 자유적금');
  await expect(select).toBeFocused();
});

test('5개씩 보기 — 쪽을 옮기고, 조건을 바꾸면 1쪽으로 감', async ({ page }) => {
  await page.getByLabel('한 쪽에 볼 개수').selectOption('5');
  await expect(cards(page)).toHaveCount(5);
  const second = page.getByRole('button', { name: '2 페이지' });
  await second.press('Enter');
  await expect(cards(page)).toHaveCount(2);
  await expect(second).toBeFocused();
  await cards(page).getByRole('button').first().click();
  await expectNoViolations(page);
  await chip(page, '판매순').click();
  await expect(cards(page)).toHaveCount(5);
  await expect(page.getByRole('button', { name: '1 페이지' })).toHaveAttribute(
    'aria-current',
    'page',
  );
});

test('관심 상품은 조건을 바꿔도 남음', async ({ page }) => {
  const heart = page.getByRole('button', { name: '데모 한번에 정기예금 관심 상품' });
  await heart.click();
  await chip(page, '적금').click();
  await expect(heart).toHaveCount(0);
  await chip(page, '예금').click();
  await expect(heart).toHaveAttribute('aria-pressed', 'true');
});

test('상세보기 — 상품명이 제목인 준비 중 화면, 없는 상품은 없는 페이지', async ({ page }) => {
  await page.getByRole('link', { name: '데모 신규고객 적금 상세보기' }).click();
  await expect(page).toHaveURL('/products/302');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('데모 신규고객 적금');
  await expect(page).toHaveTitle(/데모 신규고객 적금/);
  await expect(page.locator('#main')).toBeFocused();
  await expect(
    page.getByRole('navigation').getByRole('link', { name: '상품', exact: true }),
  ).toHaveAttribute('aria-current', 'true');
  await expectNoViolations(page);
  await page.getByRole('link', { name: '상품 찾기로 이동' }).click();
  await expect(page).toHaveURL('/products');
  await page.goto('/products/999');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('없는 페이지입니다');
  await expect(page.locator('h1')).toHaveCSS('font-size', '28px');
});

for (const [width, order] of [
  [1280, ['전체', '예금', '적금', '개인사업자', 'INPUT', '상품 검색', '검색', '추천순']],
  [360, ['INPUT', '상품 검색', '전체', '예금', '적금', '개인사업자', 'SELECT']],
]) {
  test(`Tab 순서가 화면과 같음, 폭 ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const first = width === 360 ? input(page) : chip(page, '전체');
    await first.focus();
    const visited = [];
    for (let i = 0; i < order.length; i += 1) {
      visited.push(
        await page.locator(':focus').evaluate((el) => {
          const { tagName, ariaLabel, textContent } = el;
          return tagName === 'BUTTON' ? ariaLabel || textContent : tagName;
        }),
      );
      await page.keyboard.press('Tab');
    }
    expect(visited).toEqual(order);
  });
}

test('360에서 분류 칩이 한 줄에 들어감', async ({ page }) => {
  await page.setViewportSize(mobile);
  // 글꼴을 불러온 뒤의 폭으로 본다
  await expect
    .poll(async () => {
      const boxes = await Promise.all(
        [chip(page, '전체'), chip(page, '개인사업자')].map((el) => el.boundingBox()),
      );
      return boxes[1].y - boxes[0].y;
    })
    .toBe(0);
});

for (const [width, columns] of [
  [320, 1],
  [360, 1],
  [767, 2],
  [768, 2],
  [1024, 2],
  [1280, 3],
  [1920, 3],
]) {
  test(`카드 ${columns}열, 클릭 영역 44 이상, 폭 ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const tops = await cards(page).evaluateAll((list) =>
      list.map((el) => el.getBoundingClientRect().top),
    );
    expect(tops.filter((top) => top === tops[0])).toHaveLength(columns);
    expect(
      await page.locator('html').evaluate((el) => el.scrollWidth - el.clientWidth),
    ).toBeLessThanOrEqual(0);
    expect(await missedTargets(page.locator('#main'))).toEqual([]);
  });
}
