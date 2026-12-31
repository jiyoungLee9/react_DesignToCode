import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';
import missedTargets from './missedTargets.js';

const words = ['신규가입', '퇴직연금', '환전', '나라사랑', '추천이벤트'];
const opener = (page) => page.getByRole('banner').getByRole('button', { name: '검색' });
const panel = (page) => page.getByRole('dialog', { name: '통합검색' });
const results = (page) => page.locator('.result-item__link, .faq-item__label');
const status = (page) => page.locator('#main [role="status"]');
const expectNoViolations = async (page) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
};

for (const width of [1280, 360]) {
  test(`통합검색 창 — 열면 검색창에 초점, 닫으면 검색 버튼으로 복귀, 폭 ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/accounts');
    const input = panel(page).getByRole('searchbox', { name: '검색어' });
    for (const way of ['Escape', '닫기']) {
      await opener(page).press('Enter');
      await expect(input).toBeFocused();
      await expect(input).toHaveValue('');
      await expect(input).toHaveAttribute('placeholder', '상품, 메뉴, 혜택 등을 검색해 보세요');
      await input.fill('적금');
      if (way === 'Escape') {
        // 검색창의 첫 Esc는 브라우저가 글자를 지우고, 다음 Esc가 창을 닫는다
        await page.keyboard.press('Escape');
        await expect(input).toHaveValue('');
        await expect(panel(page)).toBeVisible();
        await page.keyboard.press('Escape');
      } else await panel(page).getByRole('button', { name: way }).press('Enter');
      await expect(panel(page)).toBeHidden();
      await expect(opener(page)).toBeFocused();
    }

    await opener(page).click();
    await expectNoViolations(page);
    expect(await missedTargets(panel(page))).toEqual([]);
    // 화면 위쪽에 폭을 모두 써서 열린다
    const box = await panel(page).boundingBox();
    expect([box.x, box.y, box.width]).toEqual([0, 0, width]);
  });
}

test('통합검색 창 — Tab 순서는 닫기, 검색창, 돋보기, 추천 검색어', async ({ page }) => {
  await page.goto('/accounts');
  await opener(page).click();
  await page.keyboard.press('Shift+Tab');
  await expect(panel(page).getByRole('button', { name: '닫기' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(panel(page).getByRole('searchbox')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(panel(page).getByRole('button', { name: '검색' })).toBeFocused();
  for (const word of words) {
    await page.keyboard.press('Tab');
    await expect(panel(page).getByRole('link', { name: word })).toBeFocused();
  }
});

for (const way of ['Enter', '돋보기']) {
  test(`통합검색 창에서 검색 — ${way}, 결과 화면으로 이동하고 본문에 초점`, async ({ page }) => {
    await page.goto('/accounts');
    await opener(page).click();
    await panel(page).getByRole('searchbox').fill(' 적금 ');
    if (way === 'Enter') await page.keyboard.press('Enter');
    else await panel(page).getByRole('button', { name: '검색' }).click();
    await expect(page).toHaveTitle("'적금' 검색 결과 - 데모은행");
    expect(new URL(page.url()).searchParams.get('q')).toBe('적금');
    await expect(panel(page)).toBeHidden();
    await expect(page.locator('#main')).toBeFocused();
    await expect(status(page)).toHaveText("'적금' 검색 결과 총 9건");
    await expect(page.locator('#main h2')).toHaveText(['상품', '혜택', '메뉴', '자주 묻는 질문']);
    await expect(results(page)).toHaveCount(9);
    await expect(page.locator('#main').getByRole('searchbox')).toHaveValue('적금');
  });
}

for (const word of words) {
  test(`추천 검색어 — ${word}를 누르면 결과가 있는 화면으로 이동`, async ({ page }) => {
    await page.goto('/accounts');
    await opener(page).click();
    await panel(page).getByRole('link', { name: word }).click();
    await expect(page).toHaveTitle(`'${word}' 검색 결과 - 데모은행`);
    await expect(panel(page)).toBeHidden();
    await expect(results(page).first()).toContainText(word);
    // 이름만 있는 상세 화면까지 이어진다
    await page.locator('.result-item__link').first().click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText(word);
  });
}

test('결과 화면에서 다시 검색 — 결과 없음, 추천 검색어, 뒤로 가기', async ({ page }) => {
  await page.goto('/search?q=적금');
  const input = page.locator('#main').getByRole('searchbox');
  await input.fill('대출');
  await input.press('Enter');
  await expect(status(page)).toHaveText("'대출' 검색 결과 총 0건");
  await expect(page.getByText('검색 결과가 없습니다.')).toBeVisible();
  await expect(page.locator('#main')).toBeFocused();
  await expectNoViolations(page);

  await page.locator('#main').getByRole('link', { name: '환전' }).click();
  await expect(status(page)).toHaveText("'환전' 검색 결과 총 1건");
  await expect(input).toHaveValue('환전');
  await expect(page.locator('#main')).toBeFocused();

  await page.goBack();
  await expect(input).toHaveValue('대출');
});

test('결과 화면에서 같은 검색어로 다시 검색해도 창이 닫힘', async ({ page }) => {
  await page.goto('/search?q=환전');
  await opener(page).click();
  await panel(page).getByRole('link', { name: '환전' }).click();
  await expect(panel(page)).toBeHidden();
  await expect(opener(page)).toBeFocused();
});

test('같은 검색어를 창에서 다시 검색 — 입력창이 결과와 맞고 방문 기록이 쌓이지 않음', async ({
  page,
}) => {
  await page.goto('/search?q=적금');
  const input = page.locator('#main').getByRole('searchbox');
  const before = await page.evaluate('history.length');
  await input.fill('대출');
  await opener(page).click();
  await panel(page).getByRole('searchbox').fill('적금');
  await page.keyboard.press('Enter');
  await expect(panel(page)).toBeHidden();
  await expect(input).toHaveValue('적금');
  await expect(status(page)).toContainText("'적금' 검색 결과");
  await input.press('Enter');
  await expect(input).toBeFocused();
  expect(await page.evaluate('history.length')).toBe(before);
});

test('결과 화면의 자주 묻는 질문을 키보드로 펼침', async ({ page }) => {
  await page.goto('/search?q=적금');
  const question = page.locator('#main button[aria-expanded]').first();
  await question.press('Enter');
  await expect(question).toHaveAttribute('aria-expanded', 'true');
  await expectNoViolations(page);
});

test('검색어 없이 검색하면 이동하지 않고 입력창에 초점', async ({ page }) => {
  await page.goto('/accounts');
  await opener(page).click();
  const input = panel(page).getByRole('searchbox');
  for (const word of ['', '  ']) {
    await input.fill(word);
    await panel(page).getByRole('button', { name: '검색' }).click();
    await expect(input).toBeFocused();
    await expect(page).toHaveURL(/\/accounts$/);
  }

  await page.goto('/search?q=적금');
  const field = page.locator('#main').getByRole('searchbox');
  await field.fill('');
  await page.locator('#main').getByRole('button', { name: '검색' }).click();
  await expect(field).toBeFocused();
  await expect(status(page)).toContainText("'적금' 검색 결과");
});

test('검색어 없는 주소로 열면 안내와 추천 검색어를 보여 줌', async ({ page }) => {
  await page.goto('/search');
  await expect(status(page)).toHaveText('검색어를 입력해 주세요.');
  await expect(page.locator('#main').getByRole('link', { name: '나라사랑' })).toBeVisible();
  await expect(results(page)).toHaveCount(0);
  await expectNoViolations(page);
});

test('결과 화면의 클릭 영역과 긴 검색어 넘침 없음', async ({ page }) => {
  for (const width of [320, 360, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const word of ['적금', '가'.repeat(80), 'a'.repeat(80)]) {
      await page.goto(`/search?q=${word}`);
      await expect(status(page)).toContainText(word);
      expect(await missedTargets(page.locator('#main')), `${width}`).toEqual([]);
      expect(await page.locator('html').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    }
  }
});

test('없는 혜택 주소는 없는 페이지', async ({ page }) => {
  await page.goto('/benefits/999');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('없는 페이지입니다');
});
