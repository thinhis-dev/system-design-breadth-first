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

test.describe('reading layout', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
  });

  test('dark mode is saved across reloads', async ({ page }) => {
    await page.goto(TOPIC);
    const theme = page.getByRole('button', { name: /^Theme:/ });
    await theme.click(); // system to light
    await theme.click(); // light to dark
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator('html')).toHaveClass(/dark/);
  });

  test('the topic list and the contents can be hidden', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'phone', 'Phones use a drawer and a contents button.');
    await page.goto(TOPIC);
    await page.getByRole('button', { name: 'Hide the topic list' }).click();
    await expect(page.locator('#side-nav')).toBeHidden();
    await page.getByRole('button', { name: 'Hide the contents' }).click();
    await page.reload();
    await expect(page.locator('#side-nav')).toBeHidden();
    await expect(page.locator('[data-toc-rail] ol')).toHaveCount(0);
    await page.getByRole('button', { name: 'Show the contents' }).click();
    await page.locator('[data-toc-rail]').getByRole('button', { name: 'Keywords' }).click();
    await expect(page.locator('[data-section="keywords"] h2')).toBeFocused();
  });

  test('on a phone the topic list is a drawer that closes on navigation', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'phone', 'Desktop shows the list beside the page.');
    await page.goto(TOPIC);
    await expect(page.locator('#side-nav')).toBeHidden();
    await page.getByRole('button', { name: 'Show the topic list' }).click();
    await page.locator('#side-nav').getByRole('link', { name: 'Topic map' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Topic map' })).toBeVisible();
    await expect(page.locator('#side-nav')).toBeHidden();
  });

  test('diagram labels fit inside their boxes', async ({ page }) => {
    await page.goto('/topic/latency-throughput');
    await expect(page.locator('[data-diagram] svg g.node').first()).toBeVisible();
    const clipped = await page.locator('[data-diagram] svg g.node').evaluateAll((nodes) =>
      nodes.flatMap((node) => {
        const shape = node.querySelector('rect, polygon, path')?.getBoundingClientRect();
        const label = node.querySelector('text')?.getBoundingClientRect();
        // HTML labels have no <text> and pick up page styles, so they count as clipped.
        if (!shape || !label) return [node.textContent];
        const fits = label.left >= shape.left - 1 && label.right <= shape.right + 1;
        return fits ? [] : [node.textContent];
      }),
    );
    expect(clipped).toEqual([]);
  });
});
