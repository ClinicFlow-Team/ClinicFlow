const test = require('node:test');
const assert = require('node:assert/strict');
const { cairoDateTimeToUtc, getDayOfWeek, isValidDateText } = require('../utils/dateTime');

test('converts Cairo winter time to UTC correctly', () => {
  const result = cairoDateTimeToUtc('2026-12-01', '09:00');
  assert.equal(result.toISOString(), '2026-12-01T07:00:00.000Z');
});

test('returns correct weekday for Cairo calendar date', () => {
  assert.equal(getDayOfWeek('2026-12-01'), 2);
});

test('validates calendar dates properly', () => {
  assert.equal(isValidDateText('2026-02-28'), true);
  assert.equal(isValidDateText('2026-02-30'), false);
});
