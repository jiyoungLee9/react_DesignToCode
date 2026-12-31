import { test, expect } from '@playwright/test';
import missedTargets from './missedTargets.js';
import AxeBuilder from '@axe-core/playwright';

const mobile = { width: 360, height: 800 };
const menuButton = (page) => page.getByRole('button', { name: '전체 메뉴' });
const menu = (page) => page.getByRole('dialog', { name: '전체 메뉴' });

const expectNoViolations = async (page) => {
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
};

test('GNB — 현재 화면은 page, 하위 화면은 true', async ({ page }) => {
  const item = (name) =>
    page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', { name });
  await page.goto('/accounts');
  await expect(item('내 계좌')).toHaveAttribute('aria-current', 'page');
  await expect(item('이체')).not.toHaveAttribute('aria-current');

  await page.goto('/transactions');
  await expect(item('내 계좌')).toHaveAttribute('aria-current', 'true');
  await item('이체').click();
  await expect(item('이체')).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('이체');
});

for (const width of [768, 1024, 1280, 1440]) {
  test(`GNB — 한 줄 높이 72이고 본문 폭 안에 들어감, 폭 ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/accounts');
    const bar = page.locator('.gnb__bar');
    expect((await bar.boundingBox()).height).toBe(72);
    expect(await bar.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    expect(await missedTargets(page.locator('.gnb'))).toEqual([]);
  });
}

test('MobileMenu — 열면 닫기 버튼에 초점, 뒤 화면으로 Tab이 나가지 않음', async ({ page }) => {
  await page.setViewportSize(mobile);
  await page.goto('/accounts');
  await menuButton(page).press('Enter');
  await expect(menu(page).getByRole('button', { name: '닫기' })).toBeFocused();
  await expect(menu(page).getByRole('link')).toHaveText(['내 계좌', '이체', '상품', '고객지원']);
  await expectNoViolations(page);
  expect(await missedTargets(menu(page))).toEqual([]);

  for (let i = 0; i < 10; i += 1) {
    await page.keyboard.press('Tab');
    const inside = await menu(page).evaluate((dialog) => {
      const { activeElement, body } = dialog.ownerDocument;
      return activeElement === body || dialog.contains(activeElement);
    });
    expect(inside).toBe(true);
  }
});

for (const way of ['Escape', '닫기']) {
  test(`MobileMenu — ${way}(으)로 닫으면 메뉴 버튼으로 초점 복귀`, async ({ page }) => {
    await page.setViewportSize(mobile);
    await page.goto('/accounts');
    for (let round = 0; round < 2; round += 1) {
      await menuButton(page).press('Enter');
      await expect(menu(page)).toBeVisible();
      if (way === 'Escape') await page.keyboard.press('Escape');
      else await menu(page).getByRole('button', { name: way }).press('Enter');
      await expect(menu(page)).toBeHidden();
      await expect(menuButton(page)).toBeFocused();
    }
  });
}

test('MobileMenu — 메뉴로 이동하면 닫히고 본문에 초점', async ({ page }) => {
  await page.setViewportSize(mobile);
  await page.goto('/accounts');
  await menuButton(page).press('Enter');
  await menu(page).getByRole('link', { name: '상품' }).press('Enter');
  await expect(page).toHaveURL('/products');
  await expect(menu(page)).toBeHidden();
  await expect(page.locator('#main')).toBeFocused();
});

for (const [width, name] of [
  [1280, '검색'],
  [360, '검색'],
  [360, '전체 메뉴'],
]) {
  test(`창을 연 채 뒤로 가면 닫히고 본문에 초점, 앞으로 가도 열리지 않음 — ${name}, 폭 ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/accounts');
    await page.getByRole('link', { name: '데모 생활비 통장' }).first().click();
    // 주소가 먼저 바뀌므로 거래내역이 그려진 뒤에 창을 연다
    await expect(page).toHaveTitle(/^거래내역/);
    await page.getByRole('button', { name, exact: true }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL('/accounts');
    await expect(page.locator('dialog[open]')).toHaveCount(0);
    await expect(page.locator('#main')).toBeFocused();
    await page.goForward();
    await expect(page).toHaveURL(/\/transactions/);
    await expect(page.locator('dialog[open]')).toHaveCount(0);
  });
}

test('MobileMenu — 연장 안내 창을 닫으면 메뉴의 연장 버튼으로 복귀', async ({ page }) => {
  await page.setViewportSize(mobile);
  await page.goto('/accounts');
  await menuButton(page).press('Enter');
  const extend = menu(page).getByRole('button', { name: '연장' });
  await extend.press('Enter');
  const notice = page.getByRole('dialog', { name: '시안에서는 제공하지 않습니다' });
  await expect(notice).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(notice).toBeHidden();
  await expect(menu(page)).toBeVisible();
  await expect(extend).toBeFocused();
});

for (const [path, opener, name] of [
  ['/accounts', '전체 메뉴', '전체 메뉴'],
  ['/guide/layout', '조회 조건 열기', '조회 조건'],
]) {
  test(`${name} — 연 채 768 이상이 되면 닫히고 본문에 초점, 다시 열 수 있음`, async ({ page }) => {
    await page.setViewportSize(mobile);
    await page.goto(path);
    const dialog = page.getByRole('dialog', { name });
    for (let round = 0; round < 2; round += 1) {
      await page.getByRole('button', { name: opener }).press('Enter');
      await expect(dialog).toBeVisible();
      await page.setViewportSize({ width: 768, height: 800 });
      await expect(dialog).toBeHidden();
      await expect(page.locator('#main')).toBeFocused();
      await page.setViewportSize(mobile);
      await expect(dialog).toBeHidden();
    }
  });
}

test('FilterSheet — 화면 아래에 열리고 제목에 초점, 조회하면 닫히고 연 버튼으로 복귀', async ({
  page,
}) => {
  await page.setViewportSize(mobile);
  await page.goto('/guide/layout');
  const opener = page.getByRole('button', { name: '조회 조건 열기' });
  const sheet = page.getByRole('dialog', { name: '조회 조건' });
  await opener.press('Enter');
  await expect(sheet.getByRole('heading')).toBeFocused();
  await expectNoViolations(page);
  expect(await missedTargets(sheet)).toEqual([]);

  await sheet.getByRole('button', { name: '입금' }).click();
  await sheet.getByRole('button', { name: '조회' }).press('Enter');
  await expect(sheet).toBeHidden();
  await expect(opener).toBeFocused();
  await expect(page.getByText('입금 거래를 조회했습니다.')).toBeVisible();

  await opener.press('Enter');
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(opener).toBeFocused();
});

test('MobileMenu·FilterSheet — 모바일 기기에서 화면 폭을 모두 씀', async ({ browser }) => {
  // 스크롤바가 자리를 차지하지 않는 모바일 환경으로 잰다
  const context = await browser.newContext({ viewport: mobile, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.goto('/accounts');
  await menuButton(page).click();
  expect(await menu(page).boundingBox()).toEqual({ x: 0, y: 0, ...mobile });

  await page.goto('/guide/layout');
  await page.getByRole('button', { name: '조회 조건 열기' }).click();
  const { x, y, width, height } = await page.getByRole('dialog').boundingBox();
  expect([x, width, y + height]).toEqual([0, 360, 800]);
  await context.close();
});

test('PageTitle — 즐겨찾기는 켜고 끄고, 파일저장은 안내, 인쇄는 인쇄 창', async ({ page }) => {
  await page.addInitScript(() => {
    globalThis.print = () => {
      globalThis.document.documentElement.dataset.printed = 'true';
    };
  });
  await page.goto('/transactions');
  const star = page.getByRole('button', { name: '즐겨찾기' });
  await star.click();
  await expect(star).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: '화면 전체 인쇄' }).first().click();
  await expect(page.locator('html')).toHaveAttribute('data-printed', 'true');

  await page.getByRole('button', { name: '파일저장', exact: true }).click();
  const notice = page.getByRole('dialog', { name: '시안에서는 제공하지 않습니다' });
  await expect(notice).toContainText('파일저장');
  await expectNoViolations(page);
  await notice.getByRole('button', { name: '확인' }).click();
  await expect(page.getByRole('button', { name: '파일저장', exact: true })).toBeFocused();
});

test('Breadcrumb — 상위 메뉴로 이동, 767 이하에서는 숨김', async ({ page }) => {
  await page.goto('/transactions');
  const path = page.getByRole('navigation', { name: '현재 위치' });
  await expect(path.locator('[aria-current="page"]')).toHaveText('거래내역');
  expect(await missedTargets(path)).toEqual([]);
  await path.getByRole('link', { name: '내 계좌' }).click();
  await expect(page).toHaveURL('/accounts');
  await page.setViewportSize(mobile);
  await expect(path).toBeHidden();
});

for (const width of [360, 1280]) {
  test(`Footer — 클릭 영역 44×44 이상, 맨 위로는 초점도 옮김, 폭 ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 300 });
    await page.goto('/accounts');
    const footer = page.getByRole('contentinfo');
    expect(await missedTargets(footer)).toEqual([]);
    // 맨 위로 버튼은 두 폭 모두 본문 오른쪽 끝에 있다 (여백 360은 16, 1280은 40)
    const { x, width: size } = await footer.getByRole('button', { name: '맨 위로' }).boundingBox();
    const client = await page.locator('html').evaluate((html) => html.clientWidth);
    expect(client - x - size).toBe(width === 360 ? 16 : 40);
    await footer.getByRole('button', { name: '맨 위로' }).press('Enter');
    await expect(page.locator('#main')).toBeFocused();
    expect(await page.evaluate(() => globalThis.scrollY)).toBe(0);
  });
}

test('SectionHeader — 접으면 PC에서만 내용이 숨겨짐', async ({ page }) => {
  await page.goto('/guide/layout');
  const toggle = page.getByRole('button', { name: '입출금 내용' });
  const content = page.locator('#layout-guide-deposit');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(content).toBeHidden();
  await page.setViewportSize(mobile);
  await expect(toggle).toBeHidden();
  await expect(content).toBeVisible();
});

test('GNB — 로그인 전에는 로그인 버튼만 보임', async ({ page }) => {
  await page.goto('/guide/layout');
  await page.getByRole('button', { name: '로그인 전 보기' }).click();
  await expect(page.getByRole('button', { name: '로그인', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '로그아웃' })).toHaveCount(0);
});

test('창이 겹친 채 768 이상이 되면, 안내 창을 닫을 때 본문에 초점', async ({ page }) => {
  await page.setViewportSize(mobile);
  await page.goto('/accounts');
  await menuButton(page).press('Enter');
  await menu(page).getByRole('button', { name: '연장' }).press('Enter');
  await page.setViewportSize({ width: 768, height: 800 });
  await expect(menu(page)).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('#main')).toBeFocused();
});

test('창을 열어도 화면이 옆으로 밀리지 않음 — 스크롤바가 있을 때와 없을 때', async ({
  playwright,
  baseURL,
}) => {
  // 브라우저를 하나 더 켜므로 컴퓨터가 바쁘면 기본 제한 시간(30초)을 넘길 수 있다
  test.slow();
  // headless는 스크롤바를 숨기므로 보이게 켠 브라우저로 잰다
  const browser = await playwright.chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
  for (const [height, scrolls] of [
    [900, false],
    [300, true],
  ]) {
    const page = await browser.newPage({ viewport: { width: 1280, height }, baseURL });
    await page.goto('/privacy');
    const logo = page.locator('.gnb__home');
    await expect(logo).toBeVisible();
    const root = page.locator('html');
    expect(await root.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(scrolls);
    const before = (await logo.boundingBox()).x;
    await page.getByRole('button', { name: '검색' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    expect((await logo.boundingBox()).x).toBe(before);
  }
  await browser.close();
});

test('MobileMenu — 고대비 모드에서 현재 메뉴에 밑줄', async ({ browser }) => {
  const context = await browser.newContext({ viewport: mobile, forcedColors: 'active' });
  const page = await context.newPage();
  await page.goto('/accounts');
  await menuButton(page).click();
  const label = (name) => menu(page).getByRole('link', { name }).locator('.menu-item__label');
  await expect(label('내 계좌')).toHaveCSS('text-decoration-line', 'underline');
  await expect(label('이체')).toHaveCSS('text-decoration-line', 'none');
  await context.close();
});

test('MobileMenu — 낮은 화면에서 스크롤해도 닫기 버튼이 보임', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 320 });
  await page.goto('/accounts');
  await menuButton(page).click();
  await menu(page).getByRole('button', { name: '로그아웃' }).scrollIntoViewIfNeeded();
  expect(await menu(page).evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  await expect(menu(page).getByRole('button', { name: '닫기' })).toBeInViewport({ ratio: 1 });
});

test('GNB·MobileMenu — 접근성 트리', async ({ page }) => {
  await page.goto('/transactions');
  await expect(page.getByRole('banner')).toMatchAriaSnapshot(`
    - banner:
      - link "데모은행 홈"
      - navigation "주 메뉴":
        - list:
          - listitem:
            - link "내 계좌"
          - listitem:
            - link "이체"
          - listitem:
            - link "상품"
          - listitem:
            - link "고객지원"
      - button "검색"
      - text: 남은 시간 10:00
      - button "연장"
      - button "로그아웃"
  `);
  await page.setViewportSize(mobile);
  await menuButton(page).click();
  await expect(menu(page)).toMatchAriaSnapshot(`
    - dialog "전체 메뉴":
      - heading "전체 메뉴" [level=2]
      - button "닫기"
      - paragraph: 남은 시간 10:00
      - button "연장"
      - navigation "주 메뉴":
        - list
      - button "로그아웃"
  `);
});
