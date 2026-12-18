import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarize, validUsername } from '../lib/garden.mjs';
import { renderCard } from '../lib/card.mjs';

test('cinquenta commits no mesmo dia não aceleram o crescimento', () => {
  const result = summarize(
    'gael',
    [
      { date: '2026-12-14', contributionCount: 50 },
      { date: '2026-12-14', contributionCount: 1 },
    ],
    new Date('2026-12-18T12:00:00Z'),
  );
  assert.equal(result.cultivatedDays, 1);
  assert.equal(result.stageName, 'Broto');
  assert.equal(result.daysThisWeek, 1);
  assert.equal(result.activity.length, 365);
});
test('pausas e viradas de ano não removem o crescimento histórico', () => {
  const days = Array.from({ length: 90 }, (_, index) => ({
    date: new Date(Date.UTC(2020, 0, index + 1)).toISOString().slice(0, 10),
    contributionCount: 1,
  }));
  const before = summarize('gael', days, new Date('2026-12-18T12:00:00Z'));
  const after = summarize('gael', days, new Date('2027-01-01T12:00:00Z'));
  assert.equal(before.stage, 5);
  assert.equal(after.stage, 5);
  assert.equal(after.daysThisWeek, 0);
  assert.match(after.message, /descansando/);
  assert.equal(after.activity.filter((day) => day.count).length, 0);
});
test('estágios respeitam as seis metas', () => {
  for (const [count, stage] of [
    [0, 0],
    [1, 1],
    [6, 1],
    [7, 2],
    [20, 2],
    [21, 3],
    [44, 3],
    [45, 4],
    [89, 4],
    [90, 5],
  ]) {
    const days = Array.from({ length: count }, (_, index) => ({
      date: new Date(Date.UTC(2026, 0, index + 1)).toISOString().slice(0, 10),
      contributionCount: 1,
    }));
    assert.equal(summarize('gael', days, new Date('2026-12-18')).stage, stage);
  }
});
test('semana começa na segunda em UTC e datas futuras são ignoradas', () => {
  const days = ['2026-12-13', '2026-12-14', '2026-12-18', '2026-12-19'].map(
    (date) => ({ date, contributionCount: 1 }),
  );
  const garden = summarize('gael', days, new Date('2026-12-18T23:59:59Z'));
  assert.equal(garden.daysThisWeek, 2);
  assert.equal(garden.cultivatedDays, 3);
});
test('nomes inválidos não chegam ao GitHub', () => {
  for (const name of [
    '',
    null,
    'a--b',
    '-gael',
    'gael-',
    'a/b',
    '<script>',
    'a'.repeat(40),
  ])
    assert.equal(validUsername(name), false);
  for (const name of ['a', 'gael', 'vallad00s', 'gael-code', 'a'.repeat(39)])
    assert.equal(validUsername(name), true);
});
test('cartão é independente de fontes externas e escapa os dados', () => {
  const card = renderCard({
    username: '<script>alert(1)</script>',
    stage: 5,
    stageName: 'Floração completa',
    cultivatedDays: 100,
    daysThisWeek: 3,
  });
  assert.ok(card.startsWith('<svg'));
  assert.ok(!card.includes('<script>'));
  assert.ok(card.includes('&lt;script&gt;'));
  assert.ok(!card.includes('<image'));
  assert.ok(!card.includes('<foreignObject'));
});
