import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

const read = (path) => readFileSync(new URL(`../../src/styles/${path}`, import.meta.url), 'utf8');
const figma = read('tokens/_figma.scss');
const files = figma + read('tokens/_code.scss');
const names = [...new Set(files.match(/^\s*--[\w-]+(?=:)/gm).map((name) => name.trim()))];
const styleNames = read('abstracts/_typography.scss')
  .match(/^\s*'[\w-]+'(?=:)/gm)
  .map((name) => name.trim().slice(1, -1));

const variable = (page, name) =>
  page
    .locator('html')
    .evaluate((html, key) => globalThis.getComputedStyle(html).getPropertyValue(key), name);

test.beforeEach(async ({ page }) => {
  await page.goto('/guide/tokens');
});

test('변수 파일의 이름이 빠짐없이 한 번씩 보임', async ({ page }) => {
  const shown = (await page.locator('main code').allTextContents()).filter((text) =>
    /^--[\w-]+$/.test(text),
  );
  expect(shown.toSorted()).toEqual(names.toSorted());
});

test('텍스트 스타일이 모두 보이고 적힌 크기로 그려짐', async ({ page }) => {
  const rows = page.locator('.tokens-guide__text');
  await expect(rows.locator('code')).toHaveText(styleNames);
  for (const row of await rows.all()) {
    const { fontSize, lineHeight, fontWeight } = await row
      .locator('.tokens-guide__sample')
      .evaluate((el) => {
        const style = globalThis.getComputedStyle(el);
        return {
          fontSize: style.fontSize,
          lineHeight: style.lineHeight,
          fontWeight: style.fontWeight,
        };
      });
    await expect(row).toContainText(`크기 ${fontSize} · 행간 ${lineHeight} · 굵기 ${fontWeight}`);
  }
});

for (const [width, column] of [
  [1280, 0],
  [360, 1],
]) {
  test(`크기·레이아웃 표의 값이 실제 적용된 값과 같음, 폭 ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const rows = page.getByRole('table', { name: /크기와 레이아웃 변수/ }).locator('tbody tr');
    expect(await rows.count()).toBeGreaterThan(0);
    for (const row of await rows.all()) {
      const [pc, mobile] = await row.locator('td').allTextContents();
      const shown = column === 1 && mobile !== 'PC와 같음' ? mobile : pc;
      expect(shown).toBe(await variable(page, await row.locator('th').textContent()));
    }
  });
}

for (const forcedColors of ['none', 'active']) {
  test(`색 견본이 저마다 그 변수의 색으로 칠해짐, forced-colors ${forcedColors}`, async ({
    page,
  }) => {
    await page.emulateMedia({ forcedColors });
    const colors = page.locator('.tokens-guide__color');
    expect(await colors.count()).toBe(
      names.filter((name) => /^--(color|primitive)-/.test(name)).length,
    );
    const wrong = await colors.evaluateAll((items) => {
      const colorOf = (el) => globalThis.getComputedStyle(el).backgroundColor;
      const probe = items[0].ownerDocument.createElement('div');
      probe.style.forcedColorAdjust = 'none';
      items[0].append(probe);
      return items
        .map((item) => {
          const name = item.querySelector('code').textContent;
          probe.style.backgroundColor = '';
          probe.style.backgroundColor = `var(${name})`;
          return [name, colorOf(item.querySelector('.tokens-guide__swatch')), colorOf(probe)];
        })
        .filter(([, shown, expected]) => shown !== expected);
    });
    expect(wrong).toEqual([]);
  });
}

test('좁은 화면에서 넘치는 표를 방향키로 스크롤함', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const table = page.getByRole('region', { name: /크기와 레이아웃 변수/ });
  await table.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => table.evaluate((box) => box.scrollLeft)).toBeGreaterThan(0);
});
