import { test, expect } from '@playwright/test';

// A4 세로에서 여백 10mm와 20mm를 뺀 폭
const paperWidths = [718, 642];

const printOn = async (page, width = paperWidths[0]) => {
  await page.setViewportSize({ width, height: 1000 });
  await page.emulateMedia({ media: 'print' });
};

const overflow = (page) =>
  page
    .locator('html, .table-scroll')
    .evaluateAll((boxes) => boxes.map((box) => box.scrollWidth - box.clientWidth));

const pageCount = async (page) => {
  const pdf = await page.pdf({
    format: 'A4',
    margin: { top: '10mm', right: '10mm', bottom: '10mm', left: '10mm' },
  });
  return pdf.toString('latin1').match(/\/Type\s*\/Page\b/g).length;
};

for (const { path, tables } of [
  { path: '/accounts', tables: 2 },
  { path: '/transactions', tables: 1 },
  { path: '/products', tables: 0 },
]) {
  test(`${path} 용지 폭에서 표와 기준일시만 남고 조작 요소가 없음`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    for (const width of paperWidths) {
      await printOn(page, width);
      await expect(page.locator('table:visible')).toHaveCount(tables);
      await expect(page.getByText(/^기준일시/).filter({ visible: true })).toHaveCount(tables);
      // 로고(홈 링크)와 열 이름(정렬 버튼)만 남는다
      await expect(
        page.locator(':is(a, button:not(.table__sort), input, select, nav):visible'),
      ).toHaveCount(1);
      await expect(page.getByText('고객센터 0000-0000')).toBeVisible();
      for (const extra of await overflow(page)) expect(extra).toBeLessThanOrEqual(0);
    }
  });
}

test('고객지원은 펼친 답변과 조건만 인쇄', async ({ page }) => {
  await page.goto('/support');
  await page.getByRole('button', { name: '이체', exact: true }).click();
  await page.getByRole('button', { name: '이체 한도는 얼마인가요?' }).click();
  await printOn(page);
  await expect(page.getByText('분류 이체')).toBeVisible();
  await expect(page.locator('.faq-item__answer:visible')).toHaveCount(1);
  await expect(page.locator('.faq-item__question:visible')).toHaveCount(2);
  await expect(page.locator('#main :is(a, input, svg, .chip):visible')).toHaveCount(0);
  for (const extra of await overflow(page)) expect(extra).toBeLessThanOrEqual(0);
  expect(await pageCount(page)).toBe(1);
});

test('검색 결과는 결과와 펼친 답변만 인쇄', async ({ page }) => {
  await page.goto('/search?q=이체');
  await page.getByRole('button', { name: '이체 한도는 얼마인가요?' }).click();
  for (const width of paperWidths) {
    await printOn(page, width);
    await expect(page.getByText(/^'이체' 검색 결과 총 \d+건$/)).toBeVisible();
    await expect(page.locator('.result-item:visible')).not.toHaveCount(0);
    await expect(page.locator('.faq-item__answer:visible')).toHaveCount(1);
    await expect(page.locator('#main :is(input, svg, .chip, nav):visible')).toHaveCount(0);
    for (const extra of await overflow(page)) expect(extra).toBeLessThanOrEqual(0);
  }

  await page.goto('/search?q=대출');
  await expect(page.getByText('검색 결과가 없습니다.')).toBeVisible();
  await expect(page.getByText('이런 검색어를 추천드려요').filter({ visible: true })).toHaveCount(0);
  expect(await pageCount(page)).toBe(1);
});

test('내 계좌와 거래내역은 A4 한 쪽에 들어감', async ({ page }) => {
  for (const path of ['/accounts', '/transactions']) {
    await page.goto(path);
    await expect(page.getByRole('table').first()).toBeVisible();
    expect(await pageCount(page)).toBe(1);
  }
});

test('거래내역은 조회한 조건과 쪽 번호를 인쇄', async ({ page }) => {
  await page.goto('/transactions');
  const form = page.getByRole('form', { name: '조회 조건' });
  await form.getByRole('button', { name: '3개월' }).click();
  await form.getByRole('button', { name: '조회', exact: true }).click();
  await page.getByRole('button', { name: '2 페이지' }).click();
  // 조회를 누르지 않은 조건은 인쇄하지 않는다
  await form.getByRole('button', { name: '출금', exact: true }).click();

  const condition = page.getByText('조회기간 2026.12.15~2027.03.15 · 전체 (총 22건 중 2/3쪽)');
  await expect(condition).toBeHidden();
  await printOn(page);
  await expect(condition).toBeVisible();
  await expect(page.locator('tbody tr:visible')).toHaveCount(10);
});

test('정렬한 열의 화살표만 인쇄', async ({ page }) => {
  await page.goto('/transactions');
  await page.getByRole('button', { name: '잔액(원)' }).click();
  await printOn(page);
  await expect(page.locator('thead svg:visible')).toHaveCount(1);
});

test('상품 찾기는 검색어를 인쇄하고 카드를 2열로 놓음', async ({ page }) => {
  await page.goto('/products');
  await printOn(page);
  const boxes = page.locator('.product-card');
  const [first, second] = [await boxes.nth(0).boundingBox(), await boxes.nth(1).boundingBox()];
  expect(second.y).toBe(first.y);

  await page.emulateMedia({ media: 'screen' });
  await page.getByRole('searchbox').fill('자유');
  await page.keyboard.press('Enter');
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByText(/^검색어 '자유' · 추천순 \(총 \d+건 중 1\/1쪽\)$/)).toBeVisible();

  await page.emulateMedia({ media: 'screen' });
  await page.getByRole('searchbox').fill('대출');
  await page.keyboard.press('Enter');
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByText("검색어 '대출' · 추천순")).toBeVisible();
  await expect(page.getByText('조건에 맞는 상품이 없습니다.').last()).toBeVisible();
});

test('안내 창을 연 채 인쇄해도 화면 내용만 나옴', async ({ page }) => {
  await page.goto('/accounts');
  await page.getByRole('button', { name: '검색' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await printOn(page);
  await expect(page.locator('dialog:visible')).toHaveCount(0);
  await expect(page.locator('table:visible')).toHaveCount(2);
});

test('배경 그래픽을 켜도 안내 박스와 뒤 화면의 배경색은 인쇄하지 않음', async ({ page }) => {
  await page.goto('/accounts');
  await page.getByRole('button', { name: '검색' }).click();
  await page.locator('html').evaluate((html) => html.setAttribute('data-scrollbar', ''));
  await expect(page.locator('html')).toHaveCSS('background-image', /gradient/);
  await printOn(page);
  await expect(page.locator('html')).toHaveCSS('background-image', 'none');
  await expect(page.locator('.notice:visible')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
});

test('인쇄한 뒤에도 누른 버튼에 초점이 남음', async ({ page }) => {
  await page.goto('/accounts');
  const button = page
    .locator('.table-meta')
    .getByRole('button', { name: '화면 전체 인쇄' })
    .first();
  await button.focus();
  await pageCount(page);
  await expect(button).toBeFocused();
});

test('조회 조건 창을 연 채 가로로 인쇄해도 창이 닫히지 않음', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/transactions');
  await page.getByRole('button', { name: /^조회 조건/ }).click();
  const sheet = page.getByRole('dialog');
  await sheet.getByRole('button', { name: '3개월' }).click();
  await page.pdf({ format: 'A4', landscape: true });
  await expect(sheet.getByRole('button', { name: '3개월' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});
