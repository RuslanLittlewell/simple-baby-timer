import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { buildSleepReport, isEmptySleepReport } from '../src/lib/sleep-report.ts';
import { sleepReportFileName, sleepReportHtml } from '../src/lib/sleep-report-html.ts';

const MINUTE = 60_000;
const at = (day, hours, minutes = 0) => new Date(2026, 10, day, hours, minutes).getTime();
const read = (relative) => readFileSync(new URL(relative, import.meta.url), 'utf8');

// Monday 16 November 2026 to Sunday 22 November, plus the nights on both edges.
const WEEK_START = at(16, 0);

function regularDay(day) {
  return [
    // Bedtime at 20:00 after rocking with white noise, a 20-minute waking at 02:00, up at 06:30.
    {
      kind: 'settling',
      start: at(day, 19, 40),
      end: at(day, 20),
      proDetails: { type: 'settling', methods: ['rocking', 'whiteNoise'] },
    },
    { kind: 'sleep', start: at(day, 20), end: at(day + 1, 2) },
    { kind: 'sleep', start: at(day + 1, 2, 20), end: at(day + 1, 6, 30) },
    // Next day's naps: one after a pacifier, one with no method marked.
    {
      kind: 'settling',
      start: at(day + 1, 9, 50),
      end: at(day + 1, 10),
      proDetails: { type: 'settling', methods: ['pacifier'] },
    },
    { kind: 'sleep', start: at(day + 1, 10), end: at(day + 1, 11) },
    { kind: 'sleep', start: at(day + 1, 14), end: at(day + 1, 15, 30) },
  ];
}

const week = () => [15, 16, 17, 18, 19, 20, 21, 22].flatMap(regularDay);

test('day and night sleep, wake-up and falling asleep for a regular week', () => {
  const report = buildSleepReport(week(), WEEK_START);

  // Night: 20:00-02:00 plus 02:20-06:30, the waking gap left out.
  assert.equal(report.nightSleepMs, (6 * 60 + 4 * 60 + 10) * MINUTE);
  // Naps: one hour plus an hour and a half.
  assert.equal(report.daySleepMs, 150 * MINUTE);
  assert.equal(report.wakeUpMinute, 6 * 60 + 30);
  // Seven 20-minute bedtimes and seven 10-minute naps inside the week: the median sits between.
  assert.equal(report.settlingCount, 14);
  assert.equal(report.settlingMs, 15 * MINUTE);
});

test('settling time per method, with how many records it rests on', () => {
  const report = buildSleepReport(week(), WEEK_START);

  assert.deepEqual(
    report.methods.map(({ method, typicalMs, count }) => [method, typicalMs / MINUTE, count]),
    [
      // Equal counts put the quicker method first.
      ['pacifier', 10, 7],
      ['rocking', 20, 7],
      ['whiteNoise', 20, 7],
    ],
  );
});

test('a method used more often comes first, and repeats in one record count once', () => {
  const sessions = [
    ...[1, 2, 3].map((index) => ({
      kind: 'settling',
      start: at(17, 12 + index),
      end: at(17, 12 + index, 30),
      proDetails: { type: 'settling', methods: ['walk', 'walk'] },
    })),
    {
      kind: 'settling',
      start: at(18, 13),
      end: at(18, 13, 5),
      proDetails: { type: 'settling', methods: ['independent'] },
    },
  ];
  const report = buildSleepReport(sessions, WEEK_START);
  assert.deepEqual(
    report.methods.map(({ method, count }) => [method, count]),
    [['walk', 3], ['independent', 1]],
  );
});

test('forgotten timers and settlings outside the week are left out', () => {
  const sessions = [
    { kind: 'settling', start: at(17, 20), end: at(17, 20, 12) },
    // Left running for four hours.
    { kind: 'settling', start: at(18, 20), end: at(19, 0) },
    // The Sunday before and the Monday after.
    { kind: 'settling', start: at(15, 20), end: at(15, 20, 40) },
    { kind: 'settling', start: at(23, 20), end: at(23, 20, 40) },
  ];
  const report = buildSleepReport(sessions, WEEK_START);
  assert.equal(report.settlingCount, 1);
  assert.equal(report.settlingMs, 12 * MINUTE);
});

test('naps count only on days whose wake-up and bedtime are both known', () => {
  // Only the night of the 18th is logged, so no day has both ends.
  const sessions = [
    { kind: 'sleep', start: at(18, 20), end: at(19, 6) },
    { kind: 'sleep', start: at(18, 10), end: at(18, 11) },
  ];
  const report = buildSleepReport(sessions, WEEK_START);
  assert.equal(report.daySleepMs, null);
  assert.equal(report.nightSleepMs, 10 * 60 * MINUTE);
  assert.equal(report.wakeUpMinute, 6 * 60);
});

test('an empty week says so', () => {
  const report = buildSleepReport([], WEEK_START);
  assert.equal(isEmptySleepReport(report), true);
  assert.deepEqual(report.methods, []);
});

test('the report is Premium-only and shown on the week tab', () => {
  const modal = read('../src/features/calendar/components/stats-modal/stats-modal.tsx');
  assert.match(modal, /tab === 'week' && proAccess && \(\n\s*<SleepReportSection/);
  const screen = read('../src/features/calendar/calendar-screen.tsx');
  assert.match(screen, /const openStats = \(\) => \{\n    if \(!proAccess\) \{\n      openPaywall\(/);
});

const reportDocument = (overrides = {}) => ({
  language: 'ru',
  title: 'Отчёт по сну',
  childName: 'Emil',
  period: '16–22.11.2026',
  summary: [
    { label: 'Дневной сон', value: '2 ч 30 мин' },
    { label: 'Подъём', value: '06:30' },
  ],
  summaryHint: 'Сон — в среднем за день.',
  methodsTitle: 'Засыпание по способам',
  methodHeaders: ['Способ', 'Обычно', 'Записей'],
  methods: [{ label: 'Укачивание', typical: '20 мин', count: 7 }],
  noMethods: 'Отмечайте способы.',
  footer: 'Dozumi · 27.11.2026',
  ...overrides,
});

test('the PDF page lays out the summary and the methods table', () => {
  const html = sleepReportHtml(reportDocument());
  assert.match(html, /^<!DOCTYPE html>/);
  assert.match(html, /<html lang="ru">/);
  assert.match(html, /<p class="subtitle">Emil · 16–22\.11\.2026<\/p>/);
  assert.match(html, /<tr><th scope="row">Подъём<\/th><td>06:30<\/td><\/tr>/);
  assert.match(html, /<th scope="col">Записей<\/th>/);
  assert.match(html, /<tr><td>Укачивание<\/td><td>20 мин<\/td><td>7<\/td><\/tr>/);
  assert.doesNotMatch(html, /Отмечайте способы/);
});

test('a name typed by the parent cannot break out of the PDF markup', () => {
  const html = sleepReportHtml(reportDocument({ childName: '<img src=x onerror="a()">' }));
  assert.doesNotMatch(html, /<img/);
  assert.match(html, /&lt;img src=x onerror=&quot;a\(\)&quot;&gt;/);
});

test('without methods or data the PDF says so instead of drawing empty tables', () => {
  const noMethods = sleepReportHtml(reportDocument({ methods: [] }));
  assert.match(noMethods, /<p class="hint">Отмечайте способы\.<\/p>/);
  assert.doesNotMatch(noMethods, /class="methods"/);

  const empty = sleepReportHtml(reportDocument({ empty: 'За эту неделю мало записей сна.' }));
  assert.match(empty, /За эту неделю мало записей сна\./);
  assert.doesNotMatch(empty, /class="summary"/);
});

test('the saved PDF is named after the first day of its week', () => {
  assert.equal(sleepReportFileName(at(16, 15, 30)), 'dozumi-sleep-report-2026-11-16.pdf');
  assert.equal(sleepReportFileName(new Date(2027, 0, 4).getTime()), 'dozumi-sleep-report-2027-01-04.pdf');
});

test('report and comparison texts exist in every language', () => {
  const i18n = read('../src/i18n/index.ts');
  const keys = [
    'report.title', 'report.daySleep', 'report.summaryHint', 'report.byMethod',
    'report.method', 'report.usually', 'report.records', 'report.noMethods',
    'report.empty', 'report.download', 'report.downloadError',
    'stats.compareDay', 'stats.compareWeek', 'stats.compareMonth',
  ];
  for (const key of keys) {
    assert.equal(i18n.split(`'${key}':`).length - 1, 9, key);
  }
  const modal = read('../src/features/calendar/components/stats-modal/stats-modal.tsx');
  assert.match(modal, /\{t\(COMPARISON_TITLE\[tab\]\)\}/);
});
