import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.beforeEach(async ({ page }) => {
  await page.goto('/guide/data');
});

test('Table — 머리글 버튼으로 정렬하고 방향을 aria-sort로 알림', async ({ page }) => {
  const table = page.getByRole('table', { name: /^입출금 계좌/ });
  const head = table.getByRole('columnheader', { name: '잔액(원)' });
  const names = table.getByRole('rowheader');
  await expect(head).not.toHaveAttribute('aria-sort');
  await expect(names).toHaveText(['데모 생활비 통장', '데모 모임 통장']);

  await head.getByRole('button').press('Enter');
  await expect(head).toHaveAttribute('aria-sort', 'ascending');
  await expect(names).toHaveText(['데모 모임 통장', '데모 생활비 통장']);
  await expect(head.getByRole('button')).toBeFocused();

  await page.keyboard.press('Space');
  await expect(head).toHaveAttribute('aria-sort', 'descending');
  await expect(names).toHaveText(['데모 생활비 통장', '데모 모임 통장']);

  await table.getByRole('button', { name: '계좌명' }).click();
  await expect(head).not.toHaveAttribute('aria-sort');
  await expect(table.locator('[aria-sort]')).toHaveCount(1);
});

test('Table — 넘칠 때만 스크롤 영역이 초점을 받고 키보드로 스크롤됨', async ({ page }) => {
  const region = page.getByRole('region', { name: '입출금 계좌 표' });
  for (const width of [768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(region).toHaveCount(0);
  }
  await page.setViewportSize({ width: 360, height: 900 });
  await region.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => region.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
});

test('Pagination — 번호가 따라 움직이고 양 끝에서도 초점을 유지', async ({ page }) => {
  const nav = page.getByRole('navigation', { name: '페이지 이동' });
  const current = nav.locator('[aria-current="page"]');
  const next = nav.getByRole('button', { name: '다음 페이지' });
  const prev = nav.getByRole('button', { name: '이전 페이지' });
  await expect(current).toHaveAccessibleName('1 페이지');
  await expect(prev).toHaveAttribute('aria-disabled', 'true');
  await prev.press('Enter');
  await expect(current).toHaveAccessibleName('1 페이지');

  for (let i = 0; i < 11; i += 1) await next.press('Enter');
  await expect(current).toHaveAccessibleName('10 페이지');
  await expect(next).toHaveAttribute('aria-disabled', 'true');
  await expect(next).toBeFocused();
  await expect(nav.getByRole('button', { name: /^\d+ 페이지$/ })).toHaveCount(5);

  const six = nav.getByRole('button', { name: '6 페이지' });
  await six.press('Enter');
  await expect(six).toBeFocused();
  await expect(six).toHaveAttribute('aria-current', 'page');
});

test('폭에 따라 표와 목록 중 하나만 보임', async ({ page }) => {
  const table = page.getByRole('table', { name: /^거래내역/ });
  const amount = page.getByText('출금 -50,000원');
  await page.setViewportSize({ width: 768, height: 900 });
  await expect(table).toBeVisible();
  await expect(amount).toBeHidden();
  await page.setViewportSize({ width: 767, height: 900 });
  await expect(table).toHaveCount(0);
  await expect(amount).toBeVisible();
});

test('AccountRow — 줄의 빈 곳을 누르면 이동하고, 버튼은 따로 눌림', async ({ page }) => {
  const row = page.getByRole('listitem').filter({ hasText: '000-00-000101' });
  await row.getByRole('button', { name: '데모 생활비 통장 이체' }).click();
  await expect(page).toHaveURL('/guide/data');
  // 넓힌 링크가 글자 위를 덮으므로 force로 그 자리를 누른다
  await row.getByText('1,250,000원').click({ force: true });
  await expect(page).toHaveURL('/transactions');
});

test('ProductCard — 관심 버튼은 따로 눌리고, 카드의 빈 곳을 누르면 이동', async ({ page }) => {
  const favorite = page.getByRole('button', { name: '데모 차곡 자유적금 관심 상품' });
  await expect(favorite).toHaveAttribute('aria-pressed', 'false');
  await favorite.click();
  await expect(favorite).toHaveAttribute('aria-pressed', 'true');
  await expect(favorite.locator('svg')).not.toHaveCSS('fill', 'none');
  await favorite.press('Space');
  await expect(favorite).toHaveAttribute('aria-pressed', 'false');
  await expect(page).toHaveURL('/guide/data');

  await expect(page.getByRole('link', { name: '데모 차곡 자유적금 상세보기' })).toBeVisible();
  await page.getByText('원할 때 원하는 만큼 모으는 적금', { exact: true }).click({ force: true });
  await expect(page).toHaveURL('/products');
});

// 링크 안의 가상 요소가 줄·카드 전체를 덮고, 그 자리에 focus ring을 그린다
for (const [name, selector, pseudo] of [
  ['데모 생활비 통장', '.account-row', '::after'],
  ['데모 차곡 자유적금 상세보기', '.product-card', '::before'],
]) {
  test(`${selector} — 초점 표시가 전체를 감쌈`, async ({ page }) => {
    const link = page.locator(selector).getByRole('link', { name });
    await link.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(link).toBeFocused();
    const ring = await link.evaluate(
      (el, [box, part]) => {
        const style = el.ownerDocument.defaultView.getComputedStyle(el, part);
        const target = el.closest(box);
        return {
          shadow: style.boxShadow,
          outline: style.outlineWidth,
          gap: [
            target.clientWidth - parseFloat(style.width),
            target.clientHeight - parseFloat(style.height),
          ],
        };
      },
      [selector, pseudo],
    );
    expect(ring.shadow).not.toBe('none');
    expect(ring.outline).toBe('3px');
    for (const gap of ring.gap) expect(Math.abs(gap)).toBeLessThanOrEqual(1);
  });
}

test('고대비 모드 — 현재 페이지가 구분되고 글자가 가려지지 않음', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  const nav = page.getByRole('navigation', { name: '페이지 이동' });
  const background = (name) =>
    nav
      .getByRole('button', { name })
      .evaluate((el) => el.ownerDocument.defaultView.getComputedStyle(el).backgroundColor);
  expect(await background('1 페이지')).not.toBe(await background('2 페이지'));
  await expect(nav.getByRole('button', { name: '1 페이지' })).toHaveCSS(
    'forced-color-adjust',
    'none',
  );

  // 동작하지 않는 화살표는 색이 다르다
  const color = (name) =>
    nav
      .getByRole('button', { name })
      .evaluate((el) => el.ownerDocument.defaultView.getComputedStyle(el).color);
  expect(await color('이전 페이지')).not.toBe(await color('다음 페이지'));

  // 초점 표시가 투명하게 남지 않는다
  await nav.getByRole('button', { name: '이전 페이지' }).focus();
  await page.keyboard.press('Tab');
  const current = nav.getByRole('button', { name: '1 페이지' });
  await expect(current).toBeFocused();
  await expect(current).toHaveCSS('outline-width', '3px');
  await expect(current).not.toHaveCSS('outline-color', 'rgba(0, 0, 0, 0)');
});

test('정렬·마지막 페이지·관심 상품을 켠 상태 — axe 통과', async ({ page }) => {
  await page.getByRole('button', { name: '계좌명' }).click();
  await page.getByRole('button', { name: '5 페이지' }).click();
  await page.getByRole('button', { name: '데모 차곡 자유적금 관심 상품' }).click();
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});

// KWCAG 6.1.3. 중심에서 21px 떨어진 곳을 눌러도 같은 요소가 눌리는지 본다
for (const width of [360, 1280]) {
  test(`클릭 영역 44×44 이상 — 폭 ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const missed = await page.locator('main').evaluate((main) =>
      [...main.querySelectorAll('a, button')]
        .filter((el) => el.checkVisibility())
        .filter((el) => {
          el.scrollIntoView({ block: 'center', inline: 'center' });
          const { x, y, width: w, height: h } = el.getBoundingClientRect();
          return [-21, 21].some((dx) =>
            [-21, 21].some(
              (dy) =>
                main.ownerDocument
                  .elementFromPoint(x + w / 2 + dx, y + h / 2 + dy)
                  ?.closest('a, button') !== el,
            ),
          );
        })
        .map((el) => el.outerHTML),
    );
    expect(missed).toEqual([]);
  });
}

test('띄어쓰기 없는 긴 이름 — 360에서 줄바꿈되고 넘치지 않음', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 900 });
  const overflow = await page.locator('main').evaluate((main) => {
    for (const name of [
      'account-row__link',
      'transaction-row__title',
      'product-card__title',
      'product-card__description',
    ]) {
      main.querySelector(`.${name}`).textContent = '데모가나다라마바사아자차카타파하'.repeat(3);
    }
    const html = main.ownerDocument.documentElement;
    return [
      html.scrollWidth - html.clientWidth,
      ...['.account-row__info', '.transaction-row__info', '.product-card__info'].map((name) => {
        const box = main.querySelector(name);
        return box.scrollWidth - box.clientWidth;
      }),
    ];
  });
  expect(overflow).toEqual([0, 0, 0, 0]);
});

test('접근성 트리 — 표·정보 표·상품 카드', async ({ page }) => {
  await expect(page.getByRole('table', { name: /^거래내역/ })).toMatchAriaSnapshot(`
    - table:
      - caption
      - rowgroup:
        - row:
          - columnheader "일시"
          - columnheader "내용"
          - columnheader "구분"
          - columnheader "출금(원)"
          - columnheader "입금(원)"
          - columnheader "잔액(원)"
      - rowgroup:
        - row:
          - rowheader "2027.03.15 09:00"
          - cell "이데모"
          - cell "이체"
          - cell
          - cell "100,000"
          - cell "1,250,000"
  `);
  await expect(page.locator('.key-value').first()).toMatchAriaSnapshot(`
    - term: 계좌명
    - definition: 데모 생활비 통장
    - term: 계좌번호
    - definition: 000-00-000101
  `);
  await expect(page.locator('.product-card').first()).toMatchAriaSnapshot(`
    - listitem:
      - list:
        - listitem: 인터넷
        - listitem: 모바일
        - listitem: 영업점
      - button "데모 차곡 자유적금 관심 상품"
      - heading "데모 차곡 자유적금" [level=4]
      - paragraph: 원할 때 원하는 만큼 모으는 적금
      - term: 최고 연
      - definition: 3.00%
      - term: 최저 연
      - definition: 2.00% · 12개월 세전
      - link "데모 차곡 자유적금 상세보기"
  `);
});
