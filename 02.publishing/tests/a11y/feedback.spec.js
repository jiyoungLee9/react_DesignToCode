import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.beforeEach(async ({ page }) => {
  await page.goto('/guide/feedback');
});

const activeInDialog = (page) =>
  page.locator('dialog[open]').evaluate((dialog) => {
    const { activeElement, body } = dialog.ownerDocument;
    return activeElement === body || dialog.contains(activeElement);
  });

test('Dialog — 열면 제목에 초점, Tab은 뒤 화면으로 나가지 않음', async ({ page }) => {
  await page.getByRole('button', { name: '이체 확인 열기' }).press('Enter');
  const dialog = page.getByRole('dialog', { name: '이체하시겠어요?' });
  await expect(dialog).toHaveAccessibleDescription(/취소할 수 없습니다/);
  await expect(dialog.getByRole('heading')).toBeFocused();

  for (const name of ['닫기', '취소', '이체']) {
    await page.keyboard.press('Tab');
    await expect(dialog.getByRole('button', { name })).toBeFocused();
  }
  for (const key of ['Tab', 'Tab', 'Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab']) {
    await page.keyboard.press(key);
    expect(await activeInDialog(page)).toBe(true);
  }
});

for (const way of ['Escape', '닫기', '취소', '이체']) {
  test(`Dialog — ${way}(으)로 닫으면 연 버튼으로 초점 복귀, 다시 열 수 있음`, async ({ page }) => {
    const opener = page.getByRole('button', { name: '이체 확인 열기' });
    const dialog = page.getByRole('dialog');

    for (let round = 0; round < 2; round += 1) {
      await opener.press('Enter');
      await expect(dialog).toBeVisible();
      if (way === 'Escape') await page.keyboard.press('Escape');
      else await dialog.getByRole('button', { name: way }).press('Enter');
      await expect(dialog).toBeHidden();
      await expect(opener).toBeFocused();
    }
    await expect(page.getByText('이체를 확인했습니다.')).toHaveCount(way === '이체' ? 1 : 0);
  });
}

test('Dialog — 바깥을 눌러도 닫히지 않고 뒤 화면은 스크롤되지 않음', async ({ page }) => {
  await page.getByRole('button', { name: '이체 확인 열기' }).click();
  const scroll = () => page.locator('html').evaluate((html) => html.scrollTop);
  const before = await scroll();
  await page.mouse.click(5, 5);
  await page.mouse.wheel(0, 500);
  await page.waitForTimeout(200);
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(await scroll()).toBe(before);
});

test('Dialog — alert는 확인 버튼만 있고 누르면 닫힘', async ({ page }) => {
  await page.getByRole('button', { name: '알림 열기' }).click();
  const dialog = page.getByRole('dialog', { name: '이체 시간이 아닙니다' });
  await expect(dialog.getByRole('button')).toHaveText(['', '확인']);
  await dialog.getByRole('button', { name: '확인' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('button', { name: '알림 열기' })).toBeFocused();
});

for (const width of [360, 1280]) {
  test(`Dialog — 열린 상태 axe와 크기, 폭 ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 640 });
    await page.getByRole('button', { name: '이체 확인 열기' }).click();
    const results = await new AxeBuilder({ page }).include('dialog[open]').analyze();
    expect(results.violations).toEqual([]);
    const box = await page.getByRole('dialog').boundingBox();
    // 좁은 화면은 좌우 여백 16, 넓은 화면은 폭 400
    if (width === 360) expect(box.x).toBe(16);
    else expect(box.width).toBe(400);
  });
}

test('Notice — 오류는 나타날 때 alert', async ({ page }) => {
  await page.getByRole('button', { name: '오류 보기' }).click();
  await expect(page.getByRole('alert')).toContainText('이체하지 못했습니다');
});

test('TableState — 상태에 따라 문구와 역할이 바뀜', async ({ page }) => {
  const state = page.getByTestId('table-state');
  await expect(state).toHaveRole('status');
  await page.getByRole('button', { name: 'loading' }).click();
  await expect(state).toHaveText('불러오고 있습니다.');
  await page.getByRole('button', { name: 'error' }).click();
  await expect(state).toHaveRole('alert');
});

test('Notice 오류·TableState 로딩과 오류·alert 대화상자 — axe 통과', async ({ page }) => {
  const check = async () => {
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  };
  await page.getByRole('button', { name: '오류 보기' }).click();
  await page.getByRole('button', { name: 'loading' }).click();
  await check();
  await page.getByRole('button', { name: 'error' }).click();
  await check();
  await page.getByRole('button', { name: '알림 열기' }).click();
  await check();
});

for (const width of [360, 1280]) {
  // KWCAG 6.1.3. 중심에서 21px 떨어진 곳을 눌러도 같은 버튼이 눌리는지 본다
  test(`Dialog — 안쪽 버튼의 클릭 영역 44×44 이상, 폭 ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 640 });
    await page.getByRole('button', { name: '이체 확인 열기' }).click();
    const missed = await page.getByRole('dialog').evaluate((dialog) =>
      [...dialog.querySelectorAll('button')]
        .filter((el) => {
          const { x, y, width: w, height: h } = el.getBoundingClientRect();
          return [-21, 21].some((dx) =>
            [-21, 21].some(
              (dy) =>
                dialog.ownerDocument
                  .elementFromPoint(x + w / 2 + dx, y + h / 2 + dy)
                  ?.closest('button') !== el,
            ),
          );
        })
        .map((el) => el.outerHTML),
    );
    expect(missed).toEqual([]);
  });
}

test('Dialog — 본문이 화면보다 길어도 스크롤해서 버튼까지 갈 수 있음', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 400 });
  await page.getByRole('button', { name: '이체 확인 열기' }).press('Enter');
  const dialog = page.getByRole('dialog');
  await dialog.locator('.dialog__body').evaluate((body) => {
    body.textContent = '이체 후에는 취소할 수 없습니다. '.repeat(60);
  });
  const { y, height } = await dialog.boundingBox();
  expect(y).toBeGreaterThanOrEqual(16);
  expect(y + height).toBeLessThanOrEqual(384);

  await page.keyboard.press('PageDown');
  await expect.poll(() => dialog.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  for (let i = 0; i < 3; i += 1) await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: '이체' })).toBeFocused();
  await expect(dialog.getByRole('button', { name: '이체' })).toBeInViewport({ ratio: 1 });
});

test('TableState — 움직임 줄이기를 켜면 아이콘이 돌지 않음', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'loading' }).click();
  await expect(page.getByTestId('table-state').locator('svg')).toHaveCSS('animation-name', 'none');
});
