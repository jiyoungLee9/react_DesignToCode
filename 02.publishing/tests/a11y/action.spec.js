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

test('Button — 고대비 모드에서 경계가 보이고 초점 표시는 더 굵음', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  const missing = await page.locator('main .button').evaluateAll((buttons) =>
    buttons
      .filter((el) => {
        const style = el.ownerDocument.defaultView.getComputedStyle(el);
        return !['outline', 'border-top'].some(
          (line) =>
            style.getPropertyValue(`${line}-style`) === 'solid' &&
            parseFloat(style.getPropertyValue(`${line}-width`)) >= 1 &&
            style.getPropertyValue(`${line}-color`) !== 'rgba(0, 0, 0, 0)',
        );
      })
      .map((el) => el.outerHTML),
  );
  expect(missing).toEqual([]);

  const button = page.getByRole('button', { name: /^조회/ });
  await button.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS('outline-width', '3px');
});

test('Chip — 고대비 모드에서 선택한 칩이 구분되고 초점 표시가 보임', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  const group = page.getByRole('group', { name: '조회 기간 (크기 m)' });
  const selected = group.getByRole('button', { name: '1개월' });
  const other = group.getByRole('button', { name: '1주일' });
  const background = (chip) =>
    chip.evaluate((el) => el.ownerDocument.defaultView.getComputedStyle(el).backgroundColor);
  const plain = await background(other);
  expect(await background(selected)).not.toBe(plain);
  // 자동 조정이 켜져 있으면 브라우저가 글자 뒤에 까는 바탕에 글자가 가려진다
  await expect(selected).toHaveCSS('forced-color-adjust', 'none');
  // 마우스를 올려도 강조색을 유지한다
  await selected.hover();
  expect(await background(selected)).not.toBe(plain);

  await other.focus();
  await page.keyboard.press('Tab');
  await expect(selected).toBeFocused();
  await expect(selected).toHaveCSS('outline-width', '3px');
  await expect(selected).not.toHaveCSS('outline-color', 'rgba(0, 0, 0, 0)');
});
