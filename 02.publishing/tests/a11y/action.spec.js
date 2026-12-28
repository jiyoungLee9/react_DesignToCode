import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/guide/action');
});

test('Button — 불러오는 중에는 초점을 유지하고 다시 실행되지 않음', async ({ page }) => {
  const button = page.getByRole('button', { name: /^조회/ });
  await button.focus();
  await page.keyboard.press('Enter');

  await expect(button).toHaveAccessibleName('조회 처리 중');
  await expect(button).toHaveAttribute('aria-disabled', 'true');
  await expect(button).toBeFocused();

  await page.keyboard.press('Enter');
  await page.keyboard.press('Space');
  await expect(page.getByRole('status')).toHaveText('조회 1회 실행');

  await expect(button).toHaveAccessibleName('조회');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('조회 2회 실행');
});

test('Button — to를 주면 링크이고 Enter로 이동', async ({ page }) => {
  await page.getByRole('link', { name: '상품 보기' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/products');
});

test('Chip — 키보드로 선택하면 상태가 바뀌고 폭은 그대로', async ({ page }) => {
  const group = page.getByRole('group', { name: '조회 기간 (크기 m)' });
  const week = group.getByRole('button', { name: '1주일' });
  await expect(week).toHaveAttribute('aria-pressed', 'false');
  // 폰트를 불러오기 전에 재면 대체 글꼴의 폭이 나온다
  await page.locator('html').evaluate((html) => html.ownerDocument.fonts.ready);
  const { width } = await week.boundingBox();

  await week.focus();
  await page.keyboard.press('Space');
  await expect(week).toHaveAttribute('aria-pressed', 'true');
  await expect(group.getByRole('button', { name: '1개월' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  expect((await week.boundingBox()).width).toBe(width);
});

test('불러오는 중인 제출 버튼은 폼을 다시 제출하지 않음', async ({ page }) => {
  const button = page.locator('button[aria-disabled="true"]').first();
  await button.evaluate((el) => {
    const form = el.ownerDocument.createElement('form');
    const input = el.ownerDocument.createElement('input');
    form.dataset.submits = '0';
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      form.dataset.submits = String(Number(form.dataset.submits) + 1);
    });
    el.parentElement.append(form);
    form.append(input, el);
    el.type = 'submit';
  });
  await button.click({ force: true });
  await page.locator('form input').press('Enter');
  await expect(page.locator('form')).toHaveAttribute('data-submits', '0');
});

// KWCAG 6.1.3. 보이는 크기 밖(중심에서 21px)을 눌러도 같은 버튼이 눌리는지 본다
for (const width of [360, 1280]) {
  test(`클릭 영역 44×44 이상 — 폭 ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const missed = await page.locator('main').evaluate((main) =>
      [...main.querySelectorAll('a, button')]
        .filter((el) => {
          el.scrollIntoView({ block: 'center' });
          const { x, y, width: w, height: h } = el.getBoundingClientRect();
          const [cx, cy] = [x + w / 2, y + h / 2];
          return [
            [cx - 21, cy - 21],
            [cx + 21, cy - 21],
            [cx - 21, cy + 21],
            [cx + 21, cy + 21],
          ].some(
            ([px, py]) => main.ownerDocument.elementFromPoint(px, py)?.closest('a, button') !== el,
          );
        })
        .map((el) => el.outerHTML),
    );
    expect(missed).toEqual([]);
  });
}
