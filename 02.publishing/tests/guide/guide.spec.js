import { test, expect } from '@playwright/test';

test('가이드 메뉴 — 이동하면 본문에 초점, 현재 메뉴 표시', async ({ page }) => {
  await page.goto('/guide');
  const menu = page.getByRole('navigation', { name: '가이드 메뉴' });
  await menu.getByRole('link', { name: '동작' }).focus();
  await page.keyboard.press('Enter');

  await expect(page).toHaveTitle('동작 컴포넌트 예제 - 데모은행');
  await expect(page.locator('#main')).toBeFocused();
  await expect(menu.getByRole('link', { name: '동작' })).toHaveAttribute('aria-current', 'page');
});

test('가이드와 업무 화면을 오가도 본문에 초점', async ({ page }) => {
  await page.goto('/guide');
  await page.getByRole('link', { name: '업무 화면 보기' }).click();
  await expect(page).toHaveTitle('내 계좌 - 데모은행');
  await expect(page.locator('#main')).toBeFocused();

  await page.goBack();
  await expect(page).toHaveTitle('컴포넌트 가이드 - 데모은행');
  await expect(page.locator('#main')).toBeFocused();
});
