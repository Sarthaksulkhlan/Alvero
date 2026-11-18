import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BRAND_INFO,
  CHAPTERS,
  SERVICES,
  IMPACT_STATS,
  PORTFOLIO_ITEMS,
  clamp01,
  computeNormalizedScroll,
  computeDashProgress,
  getActiveChapterIndex,
  computeCameraPose,
  filterPortfolioItems
} from './alvero-logic.js';

test('brand identity uses supplied email and co-founder details', () => {
  assert.equal(BRAND_INFO.email, 'alvero.inn@gmail.com');
  assert.equal(BRAND_INFO.founder.name, 'Anuj Shaurya Sharma');
  assert.equal(BRAND_INFO.founder.role, 'Co-Founder');
});

test('chapters are ordered sequentially without overlapping active ranges', () => {
  assert.equal(CHAPTERS.length, 6);
  for (let i = 1; i < CHAPTERS.length; i++) {
    assert.ok(
      CHAPTERS[i].activeRange[0] > CHAPTERS[i - 1].activeRange[1],
      `Chapter ${CHAPTERS[i].key} overlaps previous chapter`
    );
    assert.ok(
      CHAPTERS[i].targetScroll >= CHAPTERS[i].activeRange[0] &&
        CHAPTERS[i].targetScroll <= CHAPTERS[i].activeRange[1],
      `Chapter ${CHAPTERS[i].key} targetScroll outside activeRange`
    );
  }
});

test('getActiveChapterIndex resolves each chapter targetScroll accurately', () => {
  CHAPTERS.forEach((chapter, idx) => {
    assert.equal(getActiveChapterIndex(chapter.targetScroll), idx);
  });
});

test('computeNormalizedScroll handles zero maxScroll and clamps bounds', () => {
  assert.equal(computeNormalizedScroll(0, 900, 900), 0);
  assert.equal(computeNormalizedScroll(500, 2900, 900), 0.25);
  assert.equal(computeNormalizedScroll(4000, 2900, 900), 1);
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(1.8), 1);
});

test('computeDashProgress tracks progress smoothly across all 6 chapters', () => {
  const start = computeDashProgress(0);
  assert.deepEqual(start, [0, 0, 0, 0, 0, 0]);

  const mid = computeDashProgress(0.5);
  assert.equal(mid[0], 100);
  assert.equal(mid[1], 100);
  assert.equal(mid[2], 100);
  assert.equal(mid[3], 0);

  const end = computeDashProgress(1);
  assert.deepEqual(end, [100, 100, 100, 100, 100, 100]);
});

test('computeCameraPose adapts framing safely for mobile and desktop', () => {
  const desktopStart = computeCameraPose(0, false);
  const mobileStart = computeCameraPose(0, true);
  assert.ok(desktopStart.lookAt.x < -0.5, 'Desktop shifts lookAt left on intro');
  assert.equal(mobileStart.lookAt.x, 0, 'Mobile centers sculpture horizontally');
  assert.ok(mobileStart.lookAt.y < desktopStart.lookAt.y, 'Mobile shifts lookAt downward so sculpture sits higher');
  assert.ok(mobileStart.position.z > desktopStart.position.z, 'Mobile steps camera back for narrow viewport');
});

test('services and verified impact stats match supplied agency requirements', () => {
  assert.equal(SERVICES.length, 7);
  const titles = SERVICES.map((s) => s.title);
  assert.ok(titles.includes('Social Media Management'));
  assert.ok(titles.includes('Content Strategy'));
  assert.ok(titles.includes('Reels & Short-form Content'));
  assert.ok(titles.includes('UGC Campaigns'));
  assert.ok(titles.includes('Influencer Marketing'));
  assert.ok(titles.includes('Performance Marketing'));

  const values = IMPACT_STATS.map((s) => s.value);
  assert.deepEqual(values, ['8.7M+', '425K+', '+3.1x', '+4.6x']);
});

test('portfolio showcase distinguishes actual clients, supplied reels, and editable slots', () => {
  const clients = filterPortfolioItems('clients');
  const reels = filterPortfolioItems('reels');
  const all = filterPortfolioItems('all');
  assert.equal(all.length, PORTFOLIO_ITEMS.length);
  assert.ok(clients.some((c) => c.brand === 'Servokon'));
  assert.ok(clients.some((c) => c.brand === 'Sycoriaan'));
  assert.ok(clients.some((c) => c.authenticityType === 'editable'));
  assert.equal(reels.length, 4);
});
