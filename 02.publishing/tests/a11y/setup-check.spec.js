import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// axe 자동 검사. 점검 폭은 CLAUDE.md 기술 기준(1920 초과는 2560으로 대표).
// axe는 KWCAG 2.2 33개 항목 중 자동 판정 가능한 일부만 본다. 나머지는 리뷰어·수동 확인.
// 실행 태그: wcag + best-practice (검사기준 §1). skip-link·heading-order·region 등은 best-practice에만 있다.
const widths = [360, 767, 768, 1024, 1280, 1920, 2560];
const axeTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

for (const width of widths) {
  test(`SetupCheck 접근성 자동 검사 — 폭 ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const results = await new AxeBuilder({ page }).withTags(axeTags).analyze();

    expect(results.violations).toEqual([]);
  });
}

// KWCAG 6.4.1 반복 영역 건너뛰기 (L3 동작 시나리오, 검사기준 §2-3).
// axe의 skip-link는 '있는' 링크의 목적지만 보고, bypass는 랜드마크만 있어도 통과하므로 링크가 없어도 실패하지 않는다.
// 그래서 키보드로 직접 확인한다. 임시 화면에는 공통 layout이 없어 fixme로 두고, 공통 layout을 만들 때 활성화한다.
test.fixme('건너뛰기 링크 — 첫 Tab에 보이고 Enter로 본문에 초점 이동 (공통 layout에서 활성화)', async ({
  page,
}) => {
  await page.goto('/');
  await page.keyboard.press('Tab');

  const skipLink = page.locator(':focus');
  await expect(skipLink).toHaveRole('link');
  await expect(skipLink).toBeInViewport();

  const href = await skipLink.getAttribute('href');
  expect(href).toMatch(/^#.+/);

  await page.keyboard.press('Enter');
  await expect(page.locator(href)).toBeFocused();
});
