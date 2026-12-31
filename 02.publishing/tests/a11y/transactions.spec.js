import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';
import { asOf, deposits, savings } from '../../src/mock/accounts.js';
import { transactions } from '../../src/mock/transactions.js';
import missedTargets from './missedTargets.js';

const mobile = { width: 360, height: 800 };
const won = (value) => `${value.toLocaleString('ko-KR')}원`;
const form = (page) => page.getByRole('form', { name: '조회 조건' });
const sheet = (page) => page.getByRole('dialog', { name: '조회 조건' });
const trigger = (page) => page.getByRole('button', { name: /^조회 조건/ });
const rows = (page) => page.locator('tbody tr');
const submit = (area) => area.getByRole('button', { name: '조회', exact: true }).click();
const expectNoViolations = async (page) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
};

test.beforeEach(async ({ page }) => {
  await page.goto('/transactions');
});

test('mock — 거래 후 잔액이 0 이상이고 최근 거래부터 있음', () => {
  for (const { id } of [...deposits, ...savings]) {
    const list = transactions[id];
    const times = list.map(({ date, time }) => `${date} ${time}`);
    expect(times).toEqual(times.toSorted().reverse());
    expect(times[0] < asOf).toBe(true);
    // 첫 거래 전 잔액까지 본다
    expect(Math.min(...list.map(({ balance, amount }) => balance - amount))).toBeGreaterThanOrEqual(
      0,
    );
    expect(Math.min(...list.map(({ balance }) => balance))).toBeGreaterThanOrEqual(0);
  }
});

test('처음에는 시안과 같은 1개월 · 전체 8건', async ({ page }) => {
  await expect(rows(page)).toHaveCount(8);
  await expect(page.getByRole('heading', { level: 2, name: '거래내역 8' })).toBeVisible();
  await expect(page.locator('.key-value dd:visible')).toHaveText([
    '2,100,000원 (2건)',
    '1,300,000원 (6건)',
  ]);
  await expect(rows(page).last().getByRole('cell').last()).toHaveText('400,000');
  await expect(form(page).getByLabel('시작일')).toHaveValue('2027-02-15');
  await expect(form(page).getByLabel('종료일')).toHaveValue('2027-03-15');

  await page.setViewportSize(mobile);
  await expect(page.locator('.key-value dt:visible')).toHaveText(['입금 2건', '출금 6건']);
  await expect(page.locator('.key-value dd:visible')).toHaveText(['2,100,000원', '1,300,000원']);
});

for (const [period, type, count, deposit, withdrawal] of [
  ['1주일', '전체', 3, '100,000원 (1건)', '550,000원 (2건)'],
  ['1개월', '입금', 2, '2,100,000원 (2건)', '0원 (0건)'],
  ['1개월', '출금', 6, '0원 (0건)', '1,300,000원 (6건)'],
  ['3개월', '입금', 4, '6,100,000원 (4건)', '0원 (0건)'],
]) {
  test(`조회 — ${period} · ${type}`, async ({ page }) => {
    await form(page).getByRole('button', { name: period }).click();
    await form(page).getByRole('button', { name: type }).click();
    // 조건만 바꾸면 결과는 그대로다
    await expect(rows(page)).toHaveCount(8);
    await submit(form(page));
    await expect(rows(page)).toHaveCount(count);
    await expect(page.locator('.key-value dd:visible')).toHaveText([deposit, withdrawal]);
    await expect(page.locator('[role="status"]', { hasText: '조회했습니다' })).toHaveText(
      `${period} · ${type} 거래 ${count}건을 조회했습니다.`,
    );
  });
}

test('날짜를 고치면 기간 칩 선택이 풀리고, 같은 날짜면 다시 선택됨', async ({ page }) => {
  const month = form(page).getByRole('button', { name: '1개월' });
  const start = form(page).getByLabel('시작일');
  await expect(month).toHaveAttribute('aria-pressed', 'true');
  await start.fill('2027-03-01');
  await expect(month).toHaveAttribute('aria-pressed', 'false');
  await start.press('Enter');
  await expect(rows(page)).toHaveCount(4);
  await start.fill('2027-02-15');
  await expect(month).toHaveAttribute('aria-pressed', 'true');
});

for (const [name, start, end, field, message] of [
  ['시작일 없음', '', '2027-03-15', '시작일', '시작일을 연·월·일까지 정확히 입력해 주세요.'],
  ['종료일 없음', '2027-03-01', '', '종료일', '종료일을 연·월·일까지 정확히 입력해 주세요.'],
  ['순서가 바뀜', '2027-03-10', '2027-03-01', '시작일', '시작일이 종료일보다 늦습니다.'],
  [
    '기준일 이후',
    '2027-03-01',
    '2027-03-16',
    '종료일',
    '종료일은 2027.03.15까지 선택할 수 있습니다.',
  ],
]) {
  for (const viewport of [{ width: 1280, height: 900 }, mobile]) {
    test(`날짜 오류 — ${name}, 폭 ${viewport.width}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      const isMobile = viewport === mobile;
      if (isMobile) await trigger(page).click();
      const area = isMobile ? sheet(page) : form(page);
      await area.getByLabel('시작일').fill(start);
      await area.getByLabel('종료일').fill(end);
      await submit(area);

      const input = area.getByLabel(field);
      await expect(input).toBeFocused();
      await expect(input).toHaveAttribute('aria-invalid', 'true');
      await expect(input).toHaveAccessibleDescription(message);
      await expect(area.getByLabel('시작일')).toHaveValue(start);
      await expectNoViolations(page);

      // 고치면 오류가 사라진다
      await area.getByRole('button', { name: '1주일' }).click();
      await expect(input).not.toHaveAttribute('aria-invalid');
      await submit(area);
      if (isMobile) await expect(sheet(page)).toBeHidden();
      else await expect(rows(page)).toHaveCount(3);
    });
  }
}

test('정렬 — 전체 결과를 정렬하고 첫 쪽으로 감', async ({ page }) => {
  await form(page).getByRole('button', { name: '3개월' }).click();
  await submit(form(page));
  await page.getByRole('button', { name: '3 페이지' }).click();
  await expect(rows(page)).toHaveCount(2);
  await page.getByRole('button', { name: '출금(원)' }).click();
  await page.getByRole('button', { name: '출금(원)' }).click();
  await expect(page.getByRole('columnheader', { name: '출금(원)' })).toHaveAttribute(
    'aria-sort',
    'descending',
  );
  await expect(page.locator('[aria-current="page"]', { hasText: '1 페이지' })).toBeVisible();
  await expect(rows(page).first()).toContainText('750,000');

  // 새로 조회하면 정렬과 쪽이 처음으로 돌아간다
  await submit(form(page));
  await expect(rows(page).first().getByRole('rowheader')).toHaveText('2027.03.15 09:00');
});

test('결과가 없으면 안내 문구만 보임', async ({ page }) => {
  await page.goto('/transactions?account=201');
  await expect(page.getByText('조건에 맞는 거래가 없습니다.')).toBeVisible();
  await expect(page.getByRole('table')).toHaveCount(0);
  await expect(page.getByRole('navigation', { name: '페이지 이동' })).toHaveCount(0);
  await expectNoViolations(page);
  await page.setViewportSize(mobile);
  await expect(page.getByText('조건에 맞는 거래가 없습니다.')).toBeVisible();
  await expectNoViolations(page);
});

for (const [account, action, label] of [
  [deposits[1], 'link', '이체'],
  [savings[0], null],
  [savings[1], 'button', '입금'],
]) {
  test(`주소의 계좌를 보여 줌 — ${account.name}`, async ({ page }) => {
    await page.goto(`/transactions?account=${account.id}`);
    const summary = page.getByRole('region', { name: '계좌 요약' });
    await expect(summary).toContainText(account.number);
    await expect(summary).toContainText(won(account.balance));
    await expect(summary.locator('a, button')).toHaveCount(action ? 1 : 0);
    if (action) {
      await expect(summary.getByRole(action)).toHaveAccessibleName(`${account.name} ${label}`);
    }
  });
}

test('없는 계좌면 안내와 내 계좌 링크', async ({ page }) => {
  await page.goto('/transactions?account=999');
  await expect(page.getByText('계좌를 찾을 수 없습니다.')).toBeVisible();
  await expect(page.getByRole('region', { name: '계좌 요약' })).toHaveCount(0);
  await expectNoViolations(page);
  await page.getByRole('link', { name: '내 계좌로 이동' }).click();
  await expect(page).toHaveURL('/accounts');
});

test('767 이하 — 창에서 조회하면 닫히고 연 버튼에 초점과 새 조건', async ({ page }) => {
  await page.setViewportSize(mobile);
  await expect(trigger(page)).toHaveAccessibleName('조회 조건 1개월 · 전체');
  await trigger(page).press('Enter');
  await expect(sheet(page).getByRole('heading', { name: '조회 조건' })).toBeFocused();
  await expectNoViolations(page);
  await sheet(page).getByRole('button', { name: '입금' }).click();
  await sheet(page).getByLabel('시작일').fill('2027-03-01');
  await submit(sheet(page));
  await expect(sheet(page)).toBeHidden();
  await expect(trigger(page)).toBeFocused();
  await expect(trigger(page)).toHaveText(/2027\.03\.01~2027\.03\.15 · 입금/);
  await expect(page.locator('.transaction-row')).toHaveCount(1);
});

test('767 이하 — 조회하지 않고 닫으면 고친 조건을 버림', async ({ page }) => {
  await page.setViewportSize(mobile);
  await trigger(page).click();
  await sheet(page).getByRole('button', { name: '3개월' }).click();
  await page.keyboard.press('Escape');
  await expect(trigger(page)).toBeFocused();
  await expect(trigger(page)).toHaveText(/1개월 · 전체/);
  await trigger(page).click();
  await expect(sheet(page).getByRole('button', { name: '1개월' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('767 이하 — 날짜별로 묶고 쪽마다 10건', async ({ page }) => {
  await page.setViewportSize(mobile);
  await expect(page.getByRole('heading', { level: 3 })).toHaveCount(8);
  await trigger(page).click();
  await sheet(page).getByRole('button', { name: '3개월' }).click();
  await submit(sheet(page));
  await expect(page.locator('.transaction-row')).toHaveCount(10);
  await page.getByRole('button', { name: '다음 페이지' }).click();
  await expect(page.getByRole('heading', { level: 3 }).first()).toHaveText('2027.02.02');
});

test('기준일시가 폭에 따라 한 곳에서만 보임', async ({ page }) => {
  for (const [width, area] of [
    [768, '.table-meta'],
    [767, '.account-summary'],
  ]) {
    await page.setViewportSize({ width, height: 900 });
    const shown = page.getByText(`기준일시 ${asOf}`).filter({ visible: true });
    await expect(shown).toHaveCount(1);
    await expect(page.locator(area).getByText(`기준일시 ${asOf}`)).toBeVisible();
  }
});

for (const width of [360, 768, 1280]) {
  test(`클릭 영역 44 이상, 날짜가 잘리지 않음, 폭 ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    expect(await missedTargets(page.locator('#main'))).toEqual([]);
    if (width === 360) await trigger(page).click();
    const area = width === 360 ? sheet(page) : form(page);
    for (const input of await area.locator('input').all()) {
      expect(await input.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    }
  });
}

test('달력 아이콘을 누르면 달력이 열림', async ({ page }) => {
  const input = form(page).getByLabel('시작일');
  const { width, height } = await input.boundingBox();
  await input.click({ position: { x: width - 22, y: height / 2 } });
  await expect.poll(() => input.evaluate((el) => el.matches(':open'))).toBe(true);
});

test('날짜를 일부만 입력하면 끝까지 입력하라고 안내함', async ({ page }) => {
  const input = form(page).getByLabel('시작일');
  await input.focus();
  await input.press('Delete');
  await submit(form(page));
  expect(await input.evaluate((el) => el.validity.badInput)).toBe(true);
  await expect(input).toBeFocused();
  await expect(input).toHaveAccessibleDescription('시작일을 연·월·일까지 정확히 입력해 주세요.');
});

test('조회 조건 창 — 달력은 키보드로 열고, Esc는 달력만 닫음', async ({ page }) => {
  await page.setViewportSize(mobile);
  await trigger(page).click();
  const input = sheet(page).getByLabel('시작일');
  const isOpen = () => input.evaluate((el) => el.matches(':open'));
  await input.focus();
  // 연·월·일 다음이 달력 버튼이다
  for (let i = 0; i < 3; i += 1) await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect.poll(isOpen).toBe(true);
  await page.keyboard.press('Escape');
  await expect.poll(isOpen).toBe(false);
  await expect(sheet(page)).toBeVisible();
  await expect(input).toBeFocused();

  expect(await missedTargets(sheet(page))).toEqual([]);
  await sheet(page).getByRole('button', { name: '닫기' }).click();
  await expect(trigger(page)).toBeFocused();
});
