import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
for (const width of [1280, 768, 390])
  test('reading at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    const first = page.locator('main a[href^="/blog/"]').first();
    await expect(first).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: '../docs/evidence/home-' + width + '.png' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width
    );
    if (width === 1280) {
      const axe = await new AxeBuilder({ page }).analyze();
      expect(axe.violations.map((v) => [v.id, v.nodes.length, v.nodes[0].target.join()])).toEqual([]);
    }
    await first.click();
    await expect(page.locator('article')).toBeVisible();
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    await page.getByLabel('Search articles').fill('remote');
    await page.locator('dialog a').first().click();
    await expect(page.locator('article h1')).toContainText(/remote/i);
    await page.getByLabel('Toggle theme').click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    if (width < 1024) {
      await page.getByLabel('Menu').click();
      await page.getByRole('link', { name: 'Categories', exact: true }).first().click();
    } else await page.goto('/categories');
    await page.locator('main a').first().click();
    await expect(page.locator('main a').first()).toBeVisible();
    await page.goto('/latest');
    await expect(page.locator('main a').first()).toBeVisible();
    await page.goto('/tags');
    await page.locator('main a').first().click();
    await expect(page.getByText('Test headline')).toBeVisible();
    await page.goto('/blog/missing');
    await expect(page.getByText('Article not found')).toBeVisible();
    await page.getByLabel('Newsletter email').fill('reader' + width + '@example.org');
    await page.locator('form button').click();
    await expect(page.getByText(/Check your inbox/)).toBeVisible();
    await page.route('**/api/blogs', (route) => route.fulfill({ status: 503, body: '{}' }));
    await page.goto('/');
    await expect(page.getByText(/Service unavailable/)).toBeVisible();
    expect(errors).toEqual([]);
  });
