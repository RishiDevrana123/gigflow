/**
 * Captures the product screenshots used in the README from the running web
 * build, in a phone-sized viewport.
 *
 *   npm run screenshots            # writes to docs/screenshots
 *   APP_URL=... npm run screenshots
 *
 * Uses the locally installed Chrome/Edge through playwright-core, so no
 * browser download is required.
 */
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright-core';

const BASE_URL = process.env.APP_URL ?? 'http://localhost:8081';
const OUT = process.env.OUT_DIR ?? 'docs/screenshots';
const WIDTH = Number(process.env.VIEWPORT_WIDTH ?? 390);
const HEIGHT = Number(process.env.VIEWPORT_HEIGHT ?? 844);
const THEME = process.env.THEME === 'dark' ? 'dark' : 'light';

const chromeCandidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);

const executablePath = chromeCandidates.find((candidate) => existsSync(candidate));
if (!executablePath) {
  throw new Error(
    'No Chrome/Edge binary found. Set CHROME_PATH to a Chromium-based browser.',
  );
}

await mkdir(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath, headless: true });
const context = await browser.newContext({
  viewport: { width: WIDTH, height: HEIGHT },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  locale: 'en-IN',
  colorScheme: THEME,
  reducedMotion: 'reduce',
});
const page = await context.newPage();
page.setDefaultTimeout(30_000);
page.setDefaultNavigationTimeout(180_000);

const problems = [];
page.on('console', (message) => {
  if (message.type() === 'error') problems.push(message.text());
});
page.on('pageerror', (error) => problems.push(String(error)));

const settle = async (ms = 700) => {
  await page
    .evaluate(async () => {
      await document.fonts.ready;
      return true;
    })
    .catch(() => undefined);
  await page.waitForTimeout(ms);
};

const shot = async (name) => {
  await page.screenshot({ path: path.join(OUT, name) });
  console.log(`✓ ${name}`);
};

const tap = async (testID) => {
  await page.getByTestId(testID).click();
  await page.waitForTimeout(220);
};

const scrollFeed = async (deltaY) => {
  await page.evaluate((dy) => {
    const scrollables = [...document.querySelectorAll('div')].filter(
      (element) => {
        const style = getComputedStyle(element);
        return (
          (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
          element.scrollHeight > element.clientHeight + 40
        );
      },
    );
    // Inactive tab screens stay mounted underneath the active one, so pick
    // the scroll container that is actually painted at the viewport centre.
    const target =
      scrollables.find((element) => {
        const rect = element.getBoundingClientRect();
        const top = document.elementFromPoint(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2,
        );
        return top && (top === element || element.contains(top));
      }) ?? scrollables[scrollables.length - 1];
    if (target) target.scrollTop += dy;
    return target ? target.scrollTop : null;
  }, deltaY);
  await page.waitForTimeout(500);
};

const tab = async (name) => {
  await page.getByRole('tab', { name: new RegExp(name, 'i') }).click();
  await page.waitForTimeout(900);
};

console.log(`→ ${BASE_URL} at ${WIDTH}×${HEIGHT} (${THEME})`);

// ---------------------------------------------------------------- auth screens
await page.goto(`${BASE_URL}/sign-in`);
await page.getByTestId('signin-email').waitFor();
await settle(1100);
await shot('01-sign-in.png');

await tap('go-to-signup');
await page.getByTestId('signup-name').waitFor();
await settle(900);
await shot('02-sign-up.png');

await page.goto(`${BASE_URL}/forgot-password`);
await page.getByTestId('forgot-email').waitFor();
await settle(800);
await shot('03-forgot-password.png');

// ---------------------------------------------------------------- task list
await page.goto(`${BASE_URL}/sign-in`);
await page.getByTestId('use-demo-account').waitFor();
await settle(800);
await tap('use-demo-account');
await page.getByTestId('new-task-fab').waitFor();
await settle(1700);
await shot('04-tasks.png');

// Filters, then a filtered view with active filter chips.
await tap('open-filters');
await settle(700);
await shot('05-filters.png');
await tap('filter-status-incomplete');
await tap('filter-priority-high');
await settle(400);
await shot('06-filters-selected.png');
await tap('filter-apply');
await settle(800);
await shot('07-tasks-filtered.png');
await page.getByRole('button', { name: 'Clear all filters' }).click();
await page.waitForTimeout(700);

// A lower slice of the list, where the completed tasks live.
await scrollFeed(760);
await shot('08-tasks-list.png');
await scrollFeed(-3000);

// ---------------------------------------------------------------- create task
await tap('new-task-fab');
await page.getByTestId('task-title-input').waitFor();
await settle(800);
await page.getByTestId('task-title-input').fill('Return faulty power bank');
await page
  .getByTestId('task-description-input')
  .fill('Keep the invoice receipt and collect the replacement from the hub.');
await settle(300);

await tap('task-due-date');
await settle(700);
await shot('09-date-picker.png');
await page.getByRole('button', { name: '2026-12-22' }).click();
await page.waitForTimeout(300);
await page.getByRole('button', { name: 'Done', exact: true }).click();
await page.waitForTimeout(500);

await tap('priority-high');
await settle(400);
await shot('10-task-form.png');
await tap('task-submit');
await page.getByText('Return faulty power bank').first().waitFor();
await settle(1200);
await shot('11-task-created.png');

// Complete the new task to show the optimistic update + Undo snackbar.
await page
  .getByRole('checkbox', { name: 'Mark Return faulty power bank as complete' })
  .click();
await page.getByText('Task completed.').waitFor();
await settle(700);
await shot('11b-task-completed-undo.png');
await page.getByRole('button', { name: 'Undo' }).click();
await page.waitForTimeout(900);

// ---------------------------------------------------------------- task detail
await page.getByText('Return faulty power bank').first().click();
await page.getByTestId('detail-title').waitFor();
await settle(900);
await shot('12-task-detail.png');
await page.getByRole('button', { name: 'Go back' }).click();
await page.waitForTimeout(900);

// ---------------------------------------------------------------- insights
await tab('Insights');
await settle(1200);
await shot('13-insights.png');
await scrollFeed(520);
await shot('14-insights-breakdown.png');
await scrollFeed(-3000);

// ---------------------------------------------------------------- profile
await tab('Profile');
await settle(700);
await shot('15-profile.png');

// ---------------------------------------------------------------- dark theme
await page.getByRole('button', { name: 'Dark', exact: true }).click();
await settle(1200);
await shot('16-profile-dark.png');

await tab('Tasks');
await settle(1300);
await shot('17-tasks-dark.png');

await tap('open-filters');
await settle(700);
await tap('filter-priority-medium');
await settle(400);
await shot('18-filters-dark.png');
await tap('filter-apply');
await page.waitForTimeout(700);

await tab('Insights');
await settle(1300);
await shot('19-insights-dark.png');

// Restore light mode so the demo profile is left in a neutral state.
await tab('Profile');
await settle(500);
await page.getByRole('button', { name: 'Light', exact: true }).click();
await page.waitForTimeout(600);

await context.close();
await browser.close();

if (problems.length > 0) {
  console.error(`\n${problems.length} console problem(s):`);
  for (const problem of problems) console.error(`- ${problem}`);
  process.exitCode = 1;
} else {
  console.log('\nNo console errors.');
}
