import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';
import missedTargets from './missedTargets.js';

const mobile = { width: 360, height: 800 };
const form = (page) => page.getByRole('search', { name: '질문 검색' });
const input = (page) => form(page).getByLabel('궁금한 내용');
const chip = (page, name) =>
  page
    .getByRole('group', { name: '질문 분류' })
    .getByRole('button', { name, exact: true })
    .filter({ visible: true });
const questions = (page) => page.locator('.faq-item').getByRole('heading', { level: 3 });
const question = (page, name) => questions(page).getByRole('button', { name });
const status = (page) => page.locator('#main [role="status"]');
const total = (page, count) => page.getByText(`총 ${count}건`);
const expectNoViolations = async (page) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
};

test.beforeEach(async ({ page }) => {
  await page.goto('/support');
});

test('처음에는 질문 8개가 모두 접혀 있음', async ({ page }) => {
  await expect(questions(page)).toHaveCount(8);
  await expect(total(page, 8)).toBeVisible();
  await expect(page.locator('[aria-expanded="false"].faq-item__question')).toHaveCount(8);
  await expect(page.locator('.faq-item__answer:visible')).toHaveCount(0);
  await expect(status(page)).toBeEmpty();
  // 가상 번호라 전화 걸기 링크가 아니다
  await expect(page.getByRole('region', { name: '고객센터' })).toContainText('0000-0000 (가상)');
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
});

test('펼치기 — 키보드로 여닫고 여러 개를 함께 펼침', async ({ page }) => {
  const first = question(page, '이체하면 실제로 돈이 나가나요?');
  const second = question(page, '이체 한도는 얼마인가요?');
  await first.focus();
  await page.keyboard.press('Enter');
  await expect(first).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByText('실제로 이체되지 않습니다. 이체 완료 화면')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(second).toBeFocused();
  await page.keyboard.press('Space');
  await expect(page.locator('.faq-item__answer:visible')).toHaveCount(2);
  await expectNoViolations(page);
  await page.keyboard.press('Space');
  await expect(second).toHaveAttribute('aria-expanded', 'false');
  await expect(second).toBeFocused();
  await expect(page.locator('.faq-item__answer:visible')).toHaveCount(1);
});

for (const viewport of [{ width: 1280, height: 900 }, mobile]) {
  test(`분류 — 바로 반영되고 모두 접힘, 폭 ${viewport.width}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await question(page, '이체 한도는 얼마인가요?').click();
    for (const [name, count] of [
      ['계좌', 2],
      ['이체', 2],
      ['상품', 2],
      ['이용 안내', 2],
      ['전체', 8],
    ]) {
      await chip(page, name).click();
      await expect(questions(page)).toHaveCount(count);
      await expect(total(page, count)).toBeVisible();
      await expect(chip(page, name)).toHaveAttribute('aria-pressed', 'true');
      await expect(chip(page, name)).toBeFocused();
      await expect(status(page)).toHaveText(`${name} 질문 ${count}건을 보여 줍니다.`);
      await expect(page.locator('.faq-item__answer:visible')).toHaveCount(0);
    }
  });
}

test('검색 — 질문과 답변에서 찾고 분류와 함께 적용', async ({ page }) => {
  // '만기'는 답변에만 있다
  await input(page).fill('만 기');
  await expect(questions(page)).toHaveCount(8);
  await input(page).press('Enter');
  await expect(questions(page)).toHaveText(['예금 계좌에서는 왜 이체할 수 없나요?']);
  await expect(status(page)).toHaveText("'만 기' 검색 결과, 전체 질문 1건을 보여 줍니다.");

  await input(page).fill('인쇄');
  await form(page).getByRole('button', { name: '질문 검색' }).click();
  await expect(questions(page)).toHaveText(['거래내역을 인쇄할 수 있나요?']);

  await chip(page, '계좌').click();
  await expect(page.getByText('조건에 맞는 질문이 없습니다.', { exact: true })).toBeVisible();
  await expect(status(page)).toHaveText("'인쇄' 검색 결과, 조건에 맞는 질문이 없습니다.");
  await expect(total(page, 0)).toBeVisible();
  await expectNoViolations(page);
});

test('360 분류 칩 — 한 줄 스크롤, 키보드로 옮기면 가려진 칩과 초점 표시가 보임', async ({
  page,
}) => {
  await page.setViewportSize(mobile);
  const last = chip(page, '이용 안내');
  const right = async () => {
    const { x, width } = await last.boundingBox();
    return x + width;
  };
  expect((await last.boundingBox()).y).toBe((await chip(page, '전체').boundingBox()).y);
  expect(await right()).toBeGreaterThan(360);
  await chip(page, '상품').focus();
  await page.keyboard.press('Tab');
  await expect(last).toBeFocused();
  // 초점 표시(5px)까지 화면 안에 들어온다
  await expect.poll(right).toBeLessThanOrEqual(355);
  const group = await page.getByRole('group', { name: '질문 분류' }).boundingBox();
  const box = await last.boundingBox();
  expect(box.y - group.y).toBeGreaterThanOrEqual(5);
  expect(group.y + group.height - box.y - box.height).toBeGreaterThanOrEqual(5);
});

test('360 분류 칩 — 일부만 보이는 칩을 누르면 전체가 보임', async ({ page }) => {
  await page.setViewportSize(mobile);
  const last = chip(page, '이용 안내');
  const { x, y, height } = await last.boundingBox();
  await page.mouse.click(x + 20, y + height / 2);
  await expect(last).toHaveAttribute('aria-pressed', 'true');
  await expect
    .poll(async () => {
      const box = await last.boundingBox();
      return box.x + box.width;
    })
    .toBeLessThanOrEqual(360);
});

for (const width of [320, 360, 767, 768, 1024, 1280]) {
  test(`클릭 영역 44 이상, 넘침 없음 — 폭 ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await question(page, '상품 금리는 어떤 기준인가요?').click();
    expect(await missedTargets(page.locator('#main'))).toEqual([]);
    expect(await page.locator('html').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
  });
}

for (const path of ['/support', '/products']) {
  for (const width of [768, 900, 1024, 1280]) {
    test(`검색창의 안내 글자가 잘리지 않음 — ${path}, 폭 ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const room = await page.getByRole('searchbox').evaluate(async (input) => {
        const { ownerDocument } = input;
        // 글꼴이 바뀌는 중에 재면 분류 칩과 글자 폭이 달라 결과가 흔들린다
        input.getBoundingClientRect();
        await ownerDocument.fonts.ready;
        const style = ownerDocument.defaultView.getComputedStyle(input);
        const context = ownerDocument.createElement('canvas').getContext('2d');
        context.font = style.font;
        const text = context.measureText(input.placeholder).width;
        return (
          input.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - text
        );
      });
      expect(room).toBeGreaterThanOrEqual(0);
    });
  }
}
