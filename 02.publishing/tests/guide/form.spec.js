import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/guide/form');
});

test('TextField — 오류면 첫 오류로 초점, 문구 연결, 입력값 유지', async ({ page }) => {
  const input = page.getByRole('textbox', { name: '오류 확인해 보기' });
  await expect(input).toHaveAccessibleDescription('영문 소문자·숫자·밑줄 6~12자');
  await input.fill('abc');
  await page.getByRole('button', { name: '확인' }).click();

  await expect(input).toBeFocused();
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await expect(input).toHaveAccessibleDescription(/6~12자로 입력해 주세요/);
  await expect(input).toHaveValue('abc');

  await input.fill('demo_user01');
  await page.keyboard.press('Enter');
  await expect(input).not.toHaveAttribute('aria-invalid');
});

test('TextField — 읽기 전용은 초점을 받고 값이 바뀌지 않음', async ({ page }) => {
  const input = page.getByRole('textbox', { name: '읽기 전용' });
  await input.focus();
  await page.keyboard.type('x');
  await expect(input).toBeFocused();
  await expect(input).toHaveValue('demo_user01');
});

test('Select — 키보드로 열고 고르면 닫히고 초점 유지', async ({ page }) => {
  const select = page.getByRole('combobox', { name: '선택됨' });
  await select.focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('option', { name: /데모 모임 통장/ }).nth(0)).toBeAttached();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(select).toHaveValue('000202');
  await expect(select).toBeFocused();
});

test('SearchField — Enter와 돋보기 버튼이 모두 검색', async ({ page }) => {
  const form = page
    .getByRole('search')
    .filter({ has: page.getByRole('searchbox', { name: '상품명 검색' }) });
  const input = form.getByRole('searchbox');
  await input.fill('적금');
  await page.keyboard.press('Enter');
  await expect(form.getByRole('status')).toHaveText('"적금" 검색함');

  await input.fill('예금');
  await form.getByRole('button', { name: '검색' }).click();
  await expect(form.getByRole('status')).toHaveText('"예금" 검색함');
});

test('TextField — 입력창에서 Enter로 제출해도 오류를 알림', async ({ page }) => {
  const input = page.getByRole('textbox', { name: '오류 확인해 보기' });
  await input.fill('abc');
  await input.press('Enter');
  await expect(input).toBeFocused();
  const live = page.locator('[aria-live="polite"]', { hasText: '6~12자로 입력해 주세요' });
  await expect(live).toBeVisible();
});

test('TextField — 레이블을 숨겨도 이름이 있음', async ({ page }) => {
  await expect(page.getByRole('textbox', { name: '숨긴 레이블' })).toBeVisible();
});

test('Select — Esc로 닫으면 값과 초점을 유지, 펼친 상태 axe 통과', async ({ page }) => {
  const select = page.getByRole('combobox', { name: '선택됨' });
  await select.focus();
  await page.keyboard.press('Space');
  await expect(select).toHaveJSProperty('value', '000102');
  await expect.poll(() => select.evaluate((el) => el.matches(':open'))).toBe(true);
  const { violations } = await new AxeBuilder({ page }).include('.select').analyze();
  expect(violations).toEqual([]);

  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Escape');
  expect(await select.evaluate((el) => el.matches(':open'))).toBe(false);
  await expect(select).toHaveValue('000102');
  await expect(select).toBeFocused();
});

test('입력 컴포넌트 — 대표 상태의 접근성 트리', async ({ page }) => {
  const main = page.getByRole('main');
  await expect(main).toMatchAriaSnapshot(`
    - textbox "오류" [invalid]: demo_user01
  `);
  await expect(main).toMatchAriaSnapshot(`
    - textbox "비활성" [disabled]
  `);
  await expect(main).toMatchAriaSnapshot(`
    - combobox "오류" [invalid]
  `);
});
