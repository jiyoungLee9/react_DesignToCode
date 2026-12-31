import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// axe 자동 검사. 점검 폭은 CLAUDE.md 기술 기준(1920 초과는 2560으로 대표).
// axe는 KWCAG 2.2 33개 항목 중 자동 판정 가능한 일부만 본다. 나머지는 리뷰어·수동 확인.
// 실행 태그: wcag + best-practice (검사기준 §1). skip-link·heading-order·region 등은 best-practice에만 있다.
const widths = [360, 767, 768, 1024, 1280, 1920, 2560];
// 평소(test:a11y)에는 모양이 바뀌는 768의 양쪽을 대표하는 두 폭만 axe로 본다. 나머지 폭과 가이드는 @full
const quickWidths = [360, 1280];
const axeTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
const overflowOf = (page) =>
  page.locator('html').evaluate((html) => html.scrollWidth - html.clientWidth);
const pages = [
  { path: '/accounts', name: '내 계좌' },
  { path: '/transactions', name: '거래내역' },
  { path: '/transactions?account=999', name: '거래내역', state: ' (없는 계좌)' },
  { path: '/products', name: '상품 찾기' },
  { path: '/guide', name: '컴포넌트 가이드' },
  { path: '/guide/tokens', name: '디자인 값' },
  { path: '/guide/foundation', name: '기초 컴포넌트 예제' },
  { path: '/guide/action', name: '동작 컴포넌트 예제' },
  { path: '/guide/form', name: '입력 컴포넌트 예제' },
  { path: '/guide/feedback', name: '알림·상태 컴포넌트 예제' },
  { path: '/guide/data', name: '데이터 컴포넌트 예제' },
  { path: '/guide/layout', name: '화면 공통 컴포넌트 예제' },
  { path: '/transfer', name: '이체' },
  { path: '/support', name: '고객지원' },
  { path: '/search?q=적금', name: "'적금' 검색 결과" },
  { path: '/search?q=대출', name: "'대출' 검색 결과", state: ' (결과 없음)' },
  // 준비 중 화면. /terms·/accessibility도 같은 컴포넌트라 하나만 본다
  { path: '/privacy', name: '개인정보처리방침' },
  { path: '/none', name: '없는 페이지' },
  { path: '/products/302', name: '데모 신규고객 적금' },
];

for (const { path, name, state = '' } of pages) {
  const isGuide = path.startsWith('/guide');

  for (const width of widths) {
    const tag = isGuide || !quickWidths.includes(width) ? '@full' : [];
    test(`${name}${state} 접근성 자동 검사 — 폭 ${width}`, { tag }, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

      const results = await new AxeBuilder({ page }).withTags(axeTags).analyze();
      expect(results.violations).toEqual([]);

      expect(await overflowOf(page)).toBe(0);
    });
  }

  test(`${name}${state} 넘침 없음 — 폭 7개`, { tag: isGuide ? '@full' : [] }, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      await expect.poll(() => overflowOf(page), { message: `폭 ${width}` }).toBe(0);
    }
  });

  // KWCAG 6.4.1 (L3, 검사기준 §2-3). axe는 링크가 없어도 실패하지 않으므로 키보드로 직접 확인한다.
  test(
    `${name}${state} 건너뛰기 링크 — 첫 Tab에 보이고 Enter로 본문에 초점 이동`,
    { tag: isGuide ? '@full' : [] },
    async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveTitle(`${name} - 데모은행`);
      await page.keyboard.press('Tab');

      const skipLink = page.getByRole('link', { name: '본문 바로가기' });
      await expect(skipLink).toBeFocused();
      await expect(skipLink).toBeInViewport({ ratio: 1 });

      await page.keyboard.press('Enter');
      await expect(page.locator('#main')).toBeFocused();
    },
  );
}

test('첫 주소는 내 계좌로 가고, 첫 Tab은 건너뛰기 링크', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL('/accounts');
  await expect(page).toHaveTitle('내 계좌 - 데모은행');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: '본문 바로가기' })).toBeFocused();
});

test('화면을 이동하면 제목이 바뀌고 본문에 초점, 뒤로 가기도 같음', async ({ page }) => {
  await page.goto('/accounts');
  await page.getByRole('link', { name: '상품' }).click();
  await expect(page).toHaveTitle('상품 찾기 - 데모은행');
  await expect(page.locator('#main')).toBeFocused();

  await page.goBack();
  await expect(page).toHaveTitle('내 계좌 - 데모은행');
  await expect(page.locator('#main')).toBeFocused();
});

// Netlify 무료 배포에서만 붙는 배지를 같은 크기로 넣어 확인한다. 개발 서버에는 배지가 없다.
for (const width of [360, 767]) {
  test(`배포 배지가 있어도 맨 위로 버튼이 가리지 않음 (${width})`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto('/accounts');
    const topButton = page.getByRole('contentinfo').getByRole('button', { name: '맨 위로' });
    await expect(topButton).toBeVisible();
    await page.locator('body').evaluate((body) => {
      const badge = body.ownerDocument.createElement('iframe');
      badge.id = 'nl-badge-frame';
      badge.title = '배지';
      badge.style.cssText = 'position:fixed;right:0;bottom:0;width:197px;height:64px;border:0';
      body.append(badge);
    });
    await page.locator('html').evaluate((html) => html.scrollTo(0, html.scrollHeight));

    const badge = await page.locator('#nl-badge-frame').boundingBox();
    const button = await topButton.boundingBox();
    expect(button.y + button.height).toBeLessThanOrEqual(badge.y);
  });
}
