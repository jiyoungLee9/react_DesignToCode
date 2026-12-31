import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { asOf, deposits, savings } from '../../src/mock/accounts.js';
import missedTargets from './missedTargets.js';

const sum = (accounts) => accounts.reduce((total, { balance }) => total + balance, 0);
const won = (value) => `${value.toLocaleString('ko-KR')}원`;
const section = (page, name) => page.getByRole('region', { name, exact: true });

test.beforeEach(async ({ page }) => {
  await page.goto('/accounts');
});

test('총 잔액과 소계가 계좌 금액의 합과 같음', async ({ page }) => {
  const values = page.locator('.balance-summary dd:visible');
  await expect(values).toHaveText([
    won(sum(deposits) + sum(savings)),
    won(sum(deposits)),
    won(sum(savings)),
  ]);
});

test('정렬과 접기가 계좌 종류마다 따로 동작', async ({ page }) => {
  const first = section(page, '입출금');
  const second = section(page, '예금·적금');
  const names = (area) => area.locator('tbody th');
  await first.getByRole('button', { name: '잔액(원)' }).press('Enter');
  await expect(names(first)).toHaveText(['데모 모임 통장', '데모 생활비 통장']);
  await expect(names(second)).toHaveText(['데모 한번에 정기예금', '데모 목표 모으기 적금']);

  const toggle = first.getByRole('button', { name: '입출금 내용' });
  await toggle.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(first.getByRole('table')).toHaveCount(0);
  await expect(second.getByRole('table')).toBeVisible();

  // 접은 채 폭을 줄이면 펼칠 버튼이 없으므로 목록이 보여야 한다
  await page.setViewportSize({ width: 767, height: 900 });
  await expect(toggle).toBeHidden();
  await expect(first.getByRole('listitem')).toHaveCount(2);

  // 정렬과 접기는 폭을 되돌려도 남는다
  await page.setViewportSize({ width: 768, height: 900 });
  await toggle.press('Enter');
  await expect(names(first)).toHaveText(['데모 모임 통장', '데모 생활비 통장']);
});

test('조회와 이체가 이동하고 입금과 파일저장은 안내 창을 띄움', async ({ page }) => {
  await page.getByRole('link', { name: '데모 목표 모으기 적금 조회' }).click();
  await expect(page).toHaveURL('/transactions?account=202');
  await page.goBack();
  await page.getByRole('link', { name: '데모 모임 통장 이체' }).click();
  await expect(page).toHaveURL('/transfer?from=102');
  await page.goBack();

  for (const name of ['데모 목표 모으기 적금 입금', '예금·적금 파일저장']) {
    const button = page.getByRole('button', { name });
    await button.click();
    await expect(page.getByRole('dialog')).toContainText(`${name.split(' ').at(-1)} 기능은`);
    await page.keyboard.press('Escape');
    await expect(button).toBeFocused();
  }
});

test('인쇄 버튼이 인쇄 창을 엶', async ({ page }) => {
  await page.evaluate(() => {
    globalThis.printed = 0;
    globalThis.print = () => {
      globalThis.printed += 1;
    };
  });
  await section(page, '입출금').getByRole('button', { name: '화면 전체 인쇄' }).click();
  expect(await page.evaluate(() => globalThis.printed)).toBe(1);
});

test('767 이하 — 줄을 누르면 거래내역, 버튼은 따로 눌림', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const row = page.getByRole('listitem').filter({ hasText: '000-00-000102' });
  await row.getByText('300,000원').click({ force: true });
  await expect(page).toHaveURL('/transactions?account=102');
  await page.goBack();
  await row.getByRole('link', { name: '데모 모임 통장 이체' }).click();
  await expect(page).toHaveURL('/transfer?from=102');
  await page.goBack();
  await expect(page.getByText('000-00-000201 · 만기 2027.09.01')).toBeVisible();
});

for (const [width, shown, hidden] of [
  [768, '조회를 누르면', '계좌를 선택하면'],
  [767, '계좌를 선택하면', '조회를 누르면'],
]) {
  test(`안내 문구가 폭에 맞음, ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.getByText(shown)).toBeVisible();
    await expect(page.getByText(hidden)).toBeHidden();
  });
}

test('정렬하고 접은 상태의 접근성 자동 검사', async ({ page }) => {
  await section(page, '입출금').getByRole('button', { name: '잔액(원)' }).click();
  await page.getByRole('button', { name: '예금·적금 내용' }).click();
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
});

for (const width of [360, 768]) {
  test(`본문의 클릭 영역 44 이상, 폭 ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    expect(await missedTargets(page.locator('#main'))).toEqual([]);
  });

  test(`계좌가 없으면 안내 문구, 폭 ${width}`, async ({ page }) => {
    await page.route('**/src/mock/accounts.js*', (route) =>
      route.fulfill({
        contentType: 'text/javascript',
        body: `export const asOf = '${asOf}'; export const deposits = []; export const savings = [];`,
      }),
    );
    await page.setViewportSize({ width, height: 900 });
    await page.reload();
    await expect(section(page, '입출금')).toContainText('보유한 입출금 계좌가 없습니다.');
    await expect(section(page, '예금·적금')).toContainText('보유한 예금·적금 계좌가 없습니다.');
    await expect(page.locator('.balance-summary dd', { hasText: /원$/ })).toHaveText([
      '0원',
      '0원',
      '0원',
    ]);
    await expect(page.getByRole('table')).toHaveCount(0);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
  });
}

test('기준일시가 폭에 따라 한 곳에서만 보임', async ({ page }) => {
  const summary = page.locator('.balance-summary').getByText(`기준일시 ${asOf}`);
  const meta = section(page, '입출금').getByText(`기준일시 ${asOf}`);
  await page.setViewportSize({ width: 768, height: 900 });
  await expect(summary).toBeHidden();
  await expect(meta).toBeVisible();
  await page.setViewportSize({ width: 767, height: 900 });
  await expect(summary).toBeVisible();
  await expect(meta).toBeHidden();
});

test('입출금 구역의 접근성 트리', async ({ page }) => {
  await expect(section(page, '입출금')).toMatchAriaSnapshot(`
    - region "입출금":
      - heading "입출금 2" [level=2]
      - button "입출금 내용" [expanded]
      - paragraph: 조회건수 총 2건
      - paragraph: 기준일시 2027.03.15 10:00
      - button "화면 전체 인쇄"
      - button "입출금 파일저장"
      - table /입출금 계좌/:
        - rowgroup:
          - row:
            - columnheader "계좌명"
            - columnheader "계좌번호"
            - columnheader "신규일"
            - columnheader "최근거래일"
            - columnheader "잔액(원)"
            - columnheader "업무"
        - rowgroup:
          - row:
            - rowheader "데모 생활비 통장"
            - cell "000-00-000101"
            - cell "2024.03.04"
            - cell "2027.03.15"
            - cell "1,250,000"
            - cell:
              - link "데모 생활비 통장 조회"
              - link "데모 생활비 통장 이체"
          - row:
            - rowheader "데모 모임 통장"
  `);
});
