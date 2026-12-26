const assert = require('node:assert/strict');
const { describe, it } = require('node:test');

const { getElapsedSince } = require('./update-pages');

const DAY = 86400000;
const present = new Date('2026-06-17T12:00:00.000Z');

describe('getElapsedSince', () => {
  const cases = [
    [0, 'today'],
    [-1, 'today'],
    [1, 'yesterday'],
    [2, 'this week'],
    [6, 'this week'],
    [7, 'last week'],
    [13, 'last week'],
    [14, 'this month'],
    [29, 'this month'],
    [30, 'last month'],
    [59, 'last month'],
    [60, '2 months ago'],
    [359, '11 months ago'],
    [360, 'a year ago'],
    [719, 'a year ago'],
    [720, '1 year ago'],
    [730, '2 years ago'],
  ];

  for (const [days, expected] of cases) {
    it(`${days} days ago is "${expected}"`, () => {
      const date = new Date(present.getTime() - days * DAY);
      assert.equal(getElapsedSince(date, present), expected);
    });
  }
});
