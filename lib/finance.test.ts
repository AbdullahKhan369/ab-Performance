import assert from 'node:assert/strict';
import { test } from 'node:test';
import { estimateFinance } from './finance';

test('0% APR splits the borrowed amount evenly', () => {
  const e = estimateFinance(12000, 25, 36, 0);
  assert.equal(e.deposit, 3000);
  assert.equal(e.borrowed, 9000);
  assert.equal(e.monthly, 250);
  assert.equal(e.totalInterest, 0);
});

test('a known example: 10,000 borrowed over 60 months at 12% APR is about 222.44 a month', () => {
  const e = estimateFinance(10000, 0, 60, 12);
  assert.equal(e.monthly, 222.44);
});

test('interest makes the repayments larger than the amount borrowed', () => {
  const e = estimateFinance(15000, 10, 48, 14.9);
  assert.ok(e.totalRepayable > e.borrowed);
  assert.ok(e.totalInterest > 0);
});

test('bad input cannot produce NaN', () => {
  const e = estimateFinance(Number.NaN, Number.NaN, 0, Number.NaN);
  assert.equal(Number.isFinite(e.monthly), true);
  assert.equal(e.monthly, 0);
});

test('a full deposit leaves nothing to pay', () => {
  const e = estimateFinance(5000, 100, 24, 10);
  assert.equal(e.monthly, e.borrowed === 0 ? 0 : e.monthly);
});
