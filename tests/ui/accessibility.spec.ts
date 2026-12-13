import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@fixtures/test';

// Automated WCAG 2.1 AA scan with axe-core. Full results are attached to the
// HTML report; the test fails on any serious or critical violation.
const pages = [
  { name: 'inventory', path: '/inventory.html' },
  { name: 'cart', path: '/cart.html' },
];

for (const { name, path } of pages) {
  test(`${name} page has no serious a11y violations`, async ({ page }, testInfo) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();

    await testInfo.attach('axe-results', { body: JSON.stringify(results.violations, null, 2), contentType: 'application/json' });

    const serious = results.violations
      .filter((v) => v.impact === 'serious' || v.impact === 'critical')
      .map((v) => `${v.id} (${v.nodes.length} nodes)`);
    expect(serious, `Serious a11y violations: ${serious.join(', ')}`).toEqual([]);
  });
}
