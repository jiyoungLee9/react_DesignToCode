import { mkdir, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

// 리뷰 증거 수집: npm run review:collect -- accounts products
// 주소는 앞의 /를 빼고 적는다. Git Bash가 /로 시작하는 값을 Windows 경로로 바꾸기 때문이다.
// 결과는 git에서 제외되는 01.doc/reviews/screens/evidence/에 둔다. 실행할 때마다 비우고 새로 만든다.
const paths = process.argv.slice(2).map((path) => `/${path}`);
if (paths.length === 0 || paths.some((path) => /^\/\/|:/.test(path))) {
  console.error('주소를 앞의 / 없이 적는다. 예: npm run review:collect -- accounts');
  process.exit(1);
}

const widths = [360, 767, 768, 1024, 1280, 1920, 2560];
const axeTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
const focusable = 'a[href], button, input, select, textarea, [tabindex="0"]';
const root = fileURLToPath(new URL('..', import.meta.url));
const outDir = fileURLToPath(new URL('../../01.doc/reviews/screens/evidence/', import.meta.url));

const fileName = (path) => path.replace(/^\//, '').replace(/[/?=&#%]/g, '_') || 'root';
const measureOverflow = (page) =>
  page.locator('html').evaluate((html) => html.scrollWidth - html.clientWidth);

async function openPage(page, baseURL, path) {
  await page.goto(new URL(path, baseURL).href);
  await page.getByRole('heading', { level: 1 }).waitFor();
  await page.evaluate(() => document.fonts.ready);
}

// 조작 요소의 보이는 크기와 클릭 영역(::before·::after로 넓힌 부분 포함)
const measureTargets = (selector) =>
  [...document.querySelectorAll(selector)]
    .filter((el) => el.checkVisibility({ visibilityProperty: true }))
    .map((el) => {
      const { width, height } = el.getBoundingClientRect();
      const pseudo = ['::before', '::after']
        .map((name) => getComputedStyle(el, name))
        .filter((style) => style.content !== 'none' && style.position === 'absolute');
      const size = (value, key) =>
        Math.round(Math.max(value, ...pseudo.map((style) => parseFloat(style[key]) || 0)));
      return {
        element: el.outerHTML.slice(0, 120),
        text: (el.getAttribute('aria-label') ?? el.textContent).trim().slice(0, 40),
        visible: [Math.round(width), Math.round(height)],
        target: [size(width, 'width'), size(height, 'height')],
      };
    });

// Tab으로 이동하는 순서와 초점 표시
async function collectTabOrder(page) {
  const order = [];
  for (let i = 0; i < 100; i += 1) {
    await page.keyboard.press('Tab');
    const item = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const repeated = el.dataset.reviewSeen === 'true';
      el.dataset.reviewSeen = 'true';
      const { x, y } = el.getBoundingClientRect();
      const { boxShadow, outline } = getComputedStyle(el);
      return {
        repeated,
        tag: el.tagName.toLowerCase(),
        text: (el.getAttribute('aria-label') ?? el.textContent).trim().slice(0, 40),
        position: [Math.round(x), Math.round(y)],
        boxShadow,
        outline,
      };
    });
    if (!item || item.repeated) break;
    delete item.repeated;
    order.push(item);
  }
  return order;
}

// 모든 조작 요소를 초점 상태로 만들어 focus ring을 한 장에 담는다
async function captureFocus(page, file) {
  const client = await page.context().newCDPSession(page);
  await client.send('DOM.enable');
  await client.send('CSS.enable');
  const { root: documentNode } = await client.send('DOM.getDocument');
  const { nodeIds } = await client.send('DOM.querySelectorAll', {
    nodeId: documentNode.nodeId,
    selector: focusable,
  });
  const force = (forcedPseudoClasses) =>
    Promise.all(
      nodeIds.map((nodeId) => client.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses })),
    );
  await force(['focus', 'focus-visible']);
  await page.screenshot({ path: file, fullPage: true });
  await force([]);
  await client.detach();
}

// 확대 200%: 폭 1280 화면을 두 배로 확대한 것과 같은 폭 640
async function captureZoom(browser, baseURL, path) {
  const context = await browser.newContext({
    viewport: { width: 640, height: 450 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await openPage(page, baseURL, path);
  await page.screenshot({ path: `${outDir}${fileName(path)}-zoom200.png`, fullPage: true });
  const overflow = await measureOverflow(page);
  await context.close();
  return { path, overflow };
}

async function collect(browser, baseURL, path, width) {
  const name = fileName(path);
  const context = await browser.newContext({ viewport: { width, height: 900 } });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on('console', (message) => message.type() === 'error' && consoleErrors.push(message.text()));
  page.on('pageerror', (error) => consoleErrors.push(error.message));

  await openPage(page, baseURL, path);
  await page.screenshot({ path: `${outDir}${name}-${width}.png`, fullPage: true });

  const { violations, incomplete } = await new AxeBuilder({ page }).withTags(axeTags).analyze();
  const summarize = (results) =>
    results.map(({ id, impact, help, nodes }) => ({
      id,
      impact,
      help,
      targets: nodes.map((node) => node.target.join(' ')),
    }));

  const result = {
    path,
    width,
    title: await page.title(),
    overflow: await measureOverflow(page),
    axeViolations: summarize(violations),
    axeIncomplete: summarize(incomplete),
    targets: await page.evaluate(measureTargets, focusable),
    consoleErrors,
  };

  // 마크업·접근성 트리·초점 상태·Tab 순서는 전환 기준 양쪽(모바일 360, PC 1280)에서만 모은다
  if (width === 360 || width === 1280) {
    await writeFile(`${outDir}${name}-${width}.html`, await page.content());
    await writeFile(
      `${outDir}${name}-${width}.aria.yml`,
      await page.locator('body').ariaSnapshot(),
    );
    await captureFocus(page, `${outDir}${name}-${width}-focus.png`);
    result.tabOrder = await collectTabOrder(page);
  }

  await context.close();
  return result;
}

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });

const server = await createServer({ root, server: { port: 5190 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch();

try {
  const [baseURL] = server.resolvedUrls.local;
  const results = [];
  const zoom200 = [];
  for (const path of paths) {
    results.push(
      ...(await Promise.all(widths.map((width) => collect(browser, baseURL, path, width)))),
    );
  }
  zoom200.push(...(await Promise.all(paths.map((path) => captureZoom(browser, baseURL, path)))));
  const summary = {
    createdAt: new Date().toISOString(),
    browser: browser.version(),
    results,
    zoom200,
  };
  await writeFile(`${outDir}summary.json`, JSON.stringify(summary, null, 2));
  console.log(`증거 ${results.length}건 저장: 01.doc/reviews/screens/evidence/`);
} finally {
  await browser.close();
  await server.close();
}
