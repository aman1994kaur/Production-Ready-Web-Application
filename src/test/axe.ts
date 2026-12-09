/**
 * ACCESSIBILITY CHECK HELPER
 * --------------------------
 * axe-core is the same engine used by browser accessibility tools (e.g. Chrome Lighthouse).
 * `expectNoAccessibilityViolations(container)` scans what a test has rendered and fails the
 * test, listing each problem, if axe finds any "serious" or "critical" issue
 * (missing labels, invalid ARIA, buttons without names, ...).
 *
 * Colour contrast is skipped here because the test browser (jsdom) doesn't calculate colours;
 * the Playwright tests in /e2e check contrast in a real browser.
 */
import axe from 'axe-core';
import { expect } from 'vitest';

export async function expectNoAccessibilityViolations(container: Element): Promise<void> {
  const results = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false } },
  });
  const serious = results.violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  );
  const report = serious.map(
    (v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`,
  );
  expect(report).toEqual([]);
}
