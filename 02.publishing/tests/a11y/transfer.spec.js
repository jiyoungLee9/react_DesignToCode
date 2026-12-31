import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';
import missedTargets from './missedTargets.js';

const field = (page, name) => page.getByLabel(name, { exact: true });
const submit = (page) => page.getByRole('button', { name: '이체하기' }).click();
const dialog = (page) => page.getByRole('dialog', { name: '이체하시겠어요?' });
const status = (page) => page.getByRole('form', { name: '이체 정보' }).getByRole('status');
const expectNoViolations = async (page) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
};
const fill = async (
  page,
  { bank = '가상은행', number = '000-00-000301', amount = '50000' } = {},
) => {
  await field(page, '은행').selectOption(bank);
  await field(page, '계좌번호').fill(number);
  await field(page, '금액(원)').fill(amount);
};

test.beforeEach(async ({ page }) => {
  await page.goto('/transfer');
});

for (const [query, value] of [
  ['', '101'],
  ['?from=102', '102'],
  // 정기예금과 없는 계좌는 고르지 않은 상태로 둔다
  ['?from=201', ''],
  ['?from=999', ''],
]) {
  test(`출금 계좌 — ${query || '주소에 계좌 없음'}`, async ({ page }) => {
    await page.goto(`/transfer${query}`);
    await expect(field(page, '계좌')).toHaveValue(value);
  });
}

test('빈 채로 누르면 오류를 모두 보여 주고 첫 오류로 초점 이동, 고친 칸만 지움', async ({
  page,
}) => {
  await submit(page);
  await expect(field(page, '은행')).toBeFocused();
  await expect(field(page, '은행')).toHaveAccessibleDescription('은행을 선택해 주세요.');
  await expect(field(page, '계좌번호')).toHaveAccessibleDescription('계좌번호를 입력해 주세요.');
  await expect(field(page, '금액(원)')).toHaveAccessibleDescription('이체할 금액을 입력해 주세요.');
  await expect(page.locator('[aria-invalid="true"]')).toHaveCount(3);
  await expectNoViolations(page);

  await field(page, '금액(원)').fill('1000');
  await expect(page.locator('[aria-invalid="true"]')).toHaveCount(2);
  await expect(field(page, '금액(원)')).toHaveAccessibleDescription('1회 한도 1,000,000원');
});

for (const [name, from, values, target, message] of [
  [
    '없는 계좌',
    '101',
    { number: '000-00-000999' },
    '계좌번호',
    '계좌를 찾을 수 없습니다. 은행과 계좌번호를 확인해 주세요.',
  ],
  [
    '은행이 다름',
    '101',
    { bank: '예시은행' },
    '계좌번호',
    '계좌를 찾을 수 없습니다. 은행과 계좌번호를 확인해 주세요.',
  ],
  [
    '같은 계좌',
    '101',
    { bank: '데모은행', number: '000-00-000101' },
    '계좌번호',
    '출금 계좌와 같은 계좌로는 보낼 수 없습니다.',
  ],
  [
    '한도 초과',
    '101',
    { amount: '1000001' },
    '금액(원)',
    '한 번에 1,000,000원까지 보낼 수 있습니다.',
  ],
  ['잔액 부족', '102', { amount: '300001' }, '금액(원)', '출금 가능 금액 300,000원보다 많습니다.'],
  ['0원', '101', { amount: '0' }, '금액(원)', '이체할 금액을 입력해 주세요.'],
]) {
  test(`오류 — ${name}`, async ({ page }) => {
    await page.goto(`/transfer?from=${from}`);
    await fill(page, values);
    await submit(page);
    await expect(dialog(page)).toHaveCount(0);
    await expect(field(page, target)).toBeFocused();
    await expect(field(page, target)).toHaveAccessibleDescription(message);
    await expect(page.locator('[aria-invalid="true"]')).toHaveCount(1);
  });
}

test('출금 계좌를 바꾸면 그 계좌로 판단한 오류를 지우고 최근 계좌에서 뺌', async ({ page }) => {
  await page.goto('/transfer?from=102');
  await fill(page, { amount: '500000' });
  await submit(page);
  await expect(field(page, '금액(원)')).toHaveAttribute('aria-invalid', 'true');
  const recent = page.getByRole('group', { name: '최근 보낸 계좌' }).getByRole('button');
  await expect(recent).toHaveText(['김가상', '데모 목표 모으기 적금']);
  await field(page, '계좌').selectOption('101');
  await expect(page.locator('[aria-invalid="true"]')).toHaveCount(0);
  await expect(recent).toHaveText(['김가상', '데모 모임 통장', '데모 목표 모으기 적금']);
});

test('최근 보낸 계좌와 금액 버튼이 칸을 채우고 알림', async ({ page }) => {
  await page.getByRole('button', { name: '데모 모임 통장' }).click();
  await expect(field(page, '은행')).toHaveValue('데모은행');
  await expect(field(page, '계좌번호')).toHaveValue('000-00-000102');
  await expect(status(page)).toHaveText('데모은행 000-00-000102, 받는 계좌를 입력했습니다.');

  const amount = field(page, '금액(원)');
  await amount.pressSequentially('5a0000');
  await expect(amount).toHaveValue('50000');
  await page.getByRole('button', { name: '+10만 원 더하기' }).click();
  await expect(amount).toHaveValue('150,000');
  await expect(status(page)).toHaveText('이체 금액 150,000원');
  await page.getByRole('button', { name: '금액 지우기' }).click();
  await expect(amount).toHaveValue('');
  // 직접 고치면 알림을 비우고, 같은 버튼을 다시 누르면 다시 알린다
  await expect(status(page)).toHaveText('이체 금액을 지웠습니다.');
  await amount.fill('1000');
  await expect(status(page)).toBeEmpty();
  await page.getByRole('button', { name: '금액 지우기' }).click();
  await expect(status(page)).toHaveText('이체 금액을 지웠습니다.');
});

test('이체하기 버튼으로 연 확인 창을 취소하면 버튼으로 초점 복귀', async ({ page }) => {
  await fill(page);
  await submit(page);
  await dialog(page).getByRole('button', { name: '취소' }).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(page.getByRole('button', { name: '이체하기' })).toBeFocused();
});

test('확인 창 — 내용, 취소하면 입력 유지와 초점 복귀', async ({ page }) => {
  await fill(page, { number: '00000000301' });
  await field(page, '금액(원)').press('Enter');
  await expect(dialog(page)).toBeVisible();
  await expect(dialog(page).locator('dd')).toHaveText([
    '김가상',
    '가상은행 000-00-000301',
    '50,000원',
    '데모 생활비 통장',
  ]);
  await expect(dialog(page)).toHaveAccessibleDescription(/취소할 수 없습니다.*김가상.*50,000원/);
  await expectNoViolations(page);
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toHaveCount(0);
  await expect(field(page, '금액(원)')).toBeFocused();
  await expect(field(page, '금액(원)')).toHaveValue('50,000');
});

for (const width of [360, 1280]) {
  test(`완료 — 내용, 초점, 이동, 추가 이체 (폭 ${width})`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/transfer?from=102');
    await fill(page);
    await field(page, '내 통장 표시 (선택)').fill('회비');
    await submit(page);
    await dialog(page).getByRole('button', { name: '이체', exact: true }).click();

    await expect(page.getByRole('heading', { level: 1, name: '이체 완료' })).toBeVisible();
    await expect(page).toHaveTitle('이체 완료 - 데모은행');
    await expect(page.locator('#main')).toBeFocused();
    expect(await page.locator('html').evaluate((el) => el.scrollTop)).toBe(0);
    await expect(page.getByText('김가상 님에게 50,000원을 보냈습니다.')).toBeVisible();
    await expect(page.getByText('실제로 이체되지')).toHaveCount(0);
    await expect(page.locator('dd:visible')).toHaveText([
      '김가상',
      '가상은행 000-00-000301',
      '50,000원',
      width === 360 ? '데모 모임 통장' : '데모 모임 통장 (000-00-000102)',
      '이데모',
      '회비',
      '2027.03.15 10:00',
    ]);
    await expect(page.getByRole('link', { name: '거래내역 보기' })).toHaveAttribute(
      'href',
      '/transactions?account=102',
    );
    // 버튼은 768 이상에서 가운데, 767 이하에서 폭을 모두 쓴다
    const inner = await page.locator('.transfer-result__actions').evaluate((el) => {
      const box = el.getBoundingClientRect();
      const first = el.firstElementChild.getBoundingClientRect();
      const last = el.lastElementChild.getBoundingClientRect();
      return Math.round(first.left - box.left - (box.right - last.right));
    });
    expect(inner).toBe(0);
    await expectNoViolations(page);
    expect(await missedTargets(page.locator('main'))).toEqual([]);

    await page.getByRole('button', { name: '추가 이체' }).click();
    await expect(page).toHaveTitle('이체 - 데모은행');
    await expect(page.locator('#main')).toBeFocused();
    await expect(field(page, '계좌')).toHaveValue('102');
    await expect(field(page, '계좌번호')).toHaveValue('');
  });
}

test('완료 화면에서 이체 메뉴를 누르면 입력부터 다시 시작', async ({ page }) => {
  await fill(page);
  await submit(page);
  await dialog(page).getByRole('button', { name: '이체', exact: true }).click();
  await expect(page).toHaveTitle('이체 완료 - 데모은행');
  await page.getByRole('banner').getByRole('link', { name: '이체' }).click();
  await expect(page.getByRole('heading', { level: 1, name: '이체', exact: true })).toBeVisible();
  await expect(page.locator('#main')).toBeFocused();
  await expect(field(page, '금액(원)')).toHaveValue('');
});

for (const width of [360, 767, 768, 1280]) {
  test(`클릭 영역과 안내 위치 — 폭 ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await submit(page);
    expect(await missedTargets(page.locator('main'))).toEqual([]);
    const top = async (locator) => (await locator.boundingBox()).y;
    const notice = await top(page.locator('.transfer-form__notice'));
    const amount = await top(field(page, '금액(원)'));
    if (width < 768) expect(notice).toBeGreaterThan(amount);
    else expect(notice).toBeLessThan(amount);
  });
}

for (const [width, side] of [
  [1280, 'end'],
  [360, 'full'],
]) {
  test(`버튼 자리가 시안과 같음, 폭 ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/transfer');
    const button = await page.getByRole('button', { name: '이체하기' }).boundingBox();
    const fields = await page.locator('.transfer-form__fields').boundingBox();
    expect(button.x + button.width).toBeCloseTo(fields.x + fields.width, 0);
    expect(button.width).toBeCloseTo(side === 'full' ? fields.width : 200, 0);
  });
}
