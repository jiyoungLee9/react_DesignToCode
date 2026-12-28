import { readdirSync } from 'node:fs';
import { test, expect } from '@playwright/test';

const iconFiles = readdirSync(new URL('../../src/assets/icons/', import.meta.url));

test.beforeEach(async ({ page }) => {
  await page.goto('/guide/foundation');
});

test('아이콘 — SVG 파일이 모두 그려지고 스크린리더에서 숨겨짐', async ({ page }) => {
  const icons = page.locator('.foundation-guide__icons .icon');
  await expect(icons).toHaveCount(iconFiles.length);
  for (const icon of await icons.all()) {
    await expect(icon).toHaveAttribute('aria-hidden', 'true');
    await expect(icon.locator('path').first()).toBeAttached();
  }
});

test('로고·Avatar — 로고는 은행 이름만, Avatar는 옆 글자만 읽힘', async ({ page }) => {
  const firstExample = (name) =>
    page.getByRole('region', { name, exact: true }).getByRole('listitem').first();
  await expect(firstExample('Logo')).toMatchAriaSnapshot('- listitem: 데모은행');
  await expect(firstExample('Avatar')).toMatchAriaSnapshot('- listitem: brand m');
});
