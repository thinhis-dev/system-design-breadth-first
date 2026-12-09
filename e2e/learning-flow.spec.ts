import { expect, test } from '@playwright/test';

const TOPIC = '/topic/load-balancer';

test.describe('learning flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
  });

  test('breadth path, diagnostic, rating, check quiz, review queue survive a reload', async ({
    page,
  }) => {
    // Pick the breadth path.
    await page.goto('/');
    await page.getByRole('radio', { name: 'Breadth' }).first().click();

    // Open the topic. Breadth shows breadth sections only.
    await page.goto(TOPIC);
    await expect(page.getByRole('heading', { level: 1, name: 'Load balancer' })).toBeVisible();
    await expect(page.locator('[data-section="problem"]')).toBeVisible();
    await expect(page.locator('[data-section="cost"]')).toHaveCount(0);

    // Diagnostic: answer the first question wrong, the rest right.
    const diagnostic = page.locator('[data-quiz="diagnostic"]');
    await diagnostic.getByRole('button', { name: 'Start' }).click();
    await diagnostic.getByRole('button', { name: /The database is too slow/ }).click();
    await diagnostic.getByRole('button', { name: 'Next question' }).click();
    await diagnostic
      .getByRole('button', { name: /runs health checks against each server/ })
      .click();
    await diagnostic.getByRole('button', { name: 'Next question' }).click();
    await diagnostic.getByRole('button', { name: /A layer 7 load balancer/ }).click();
    await diagnostic.getByRole('button', { name: 'See result' }).click();
    await expect(diagnostic.getByText('2 of 3 right')).toBeVisible();

    // The section of the wrong question is highlighted.
    await expect(page.locator('[data-section="problem"]')).toHaveAttribute(
      'data-highlight',
      'true',
    );

    // Rate the topic.
    await page
      .getByRole('group', { name: 'How well do you know this?' })
      .getByRole('button', { name: 'Heard of it' })
      .click();

    // Check quiz: answer the first question wrong.
    const check = page.locator('[data-quiz="check"]');
    await check.getByRole('button', { name: /The load balancer notices it is busy/ }).click();
    await expect(check.getByText('Not quite.')).toBeVisible();

    // Reload: the rating, the diagnostic result and the review queue survive.
    await page.reload();
    await expect(
      page
        .getByRole('group', { name: 'How well do you know this?' })
        .getByRole('button', { name: 'Heard of it' }),
    ).toHaveAttribute('aria-pressed', 'true');

    await page.goto('/review');
    await expect(page.locator('[data-review-upcoming] [data-question="lb-c1"]')).toBeVisible();
    await expect(page.getByText(/Box 1/)).toBeVisible();

    await page.goto('/map');
    await expect(page.locator('[data-topic-tile="load-balancer"]')).toContainText('2 of 3 right');
  });

  test('switching the path changes the visible sections', async ({ page }) => {
    await page.goto(TOPIC);
    const depth = page.getByRole('radiogroup', { name: 'Depth for this topic' });
    await expect(page.locator('[data-level="deep"]')).toHaveCount(0);
    await depth.getByRole('radio', { name: 'Some detail' }).click();
    await expect(page.locator('[data-section="cost"]')).toBeVisible();
    await expect(page.locator('[data-level="deep"]')).toHaveCount(0);
    await depth.getByRole('radio', { name: 'Full detail' }).click();
    await expect(page.locator('[data-level="deep"]').first()).toBeVisible();
  });

  test('a deep link works and the diagram renders', async ({ page }) => {
    await page.goto('/map');
    await expect(page.getByRole('heading', { level: 1, name: 'Topic map' })).toBeVisible();
    await page.goto(TOPIC);
    await expect(page.locator('[data-diagram] svg').first()).toBeVisible();
    await expect(page.locator('[data-demo]')).toBeVisible();
  });

  test('pages without a diagram do not load Mermaid', async ({ page }) => {
    const mermaidRequests: string[] = [];
    page.on('request', (r) => {
      if (/mermaid/i.test(r.url())) mermaidRequests.push(r.url());
    });
    await page.goto('/map');
    await expect(page.locator('[data-topic-tile="load-balancer"]')).toBeVisible();
    await page.goto('/review');
    await expect(page.getByRole('heading', { level: 1, name: 'Review queue' })).toBeVisible();
    expect(mermaidRequests).toEqual([]);
  });

  test('the quiz works with the keyboard only', async ({ page }) => {
    await page.goto(TOPIC);
    const diagnostic = page.locator('[data-quiz="diagnostic"]');
    await diagnostic.getByRole('button', { name: 'Start' }).focus();
    await page.keyboard.press('Enter');
    const right = diagnostic.getByRole('button', {
      name: /one stable address that reaches a working server/,
    });
    await right.focus();
    await page.keyboard.press('Enter');
    await expect(diagnostic.getByRole('status')).toHaveText('Correct.');
    await expect(diagnostic.getByRole('status')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(diagnostic.getByRole('button', { name: 'Next question' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(diagnostic.getByText('Question 2 of 3')).toBeVisible();
  });
});
