import assert from 'node:assert/strict';
import { test } from 'node:test';

import { commonPasswords } from '../dist/common.js';
import {
  createPasswordEstimator,
  loadPasswordEstimator,
  PASSWORD_MIN_SCORE,
} from '../dist/index.js';

const estimate = await loadPasswordEstimator();

test('a common password is weak, however it is written', () => {
  for (const password of [
    'password',
    'Password1!',
    'P@ssw0rd1!',
    'drowssap1',
    'Iloveyou123!',
    'PASSWORD2024',
  ]) {
    assert.ok(estimate(password).score < 2, password);
  }

  assert.equal(estimate('Password1!').reason, 'common');
});

test('repeats, sequences, rows of keys and dates are weak', () => {
  for (const [password, reason] of [
    ['Aaaaaaaa1!', 'repeat'],
    ['abcabcabc', 'sequence'],
    ['Abcdefgh1!', 'sequence'],
    ['987654321', 'sequence'],
    ['Asdfghjkl1', 'sequence'],
    ['24.12.1990', 'date'],
  ]) {
    const result = estimate(password);

    assert.ok(result.score < 2, password);
    assert.ok(
      [reason, 'repeat', 'common'].includes(result.reason),
      `${password}: ${result.reason}`,
    );
  }
});

test('the person’s own data is weak, whole or in parts', () => {
  const personal = ['Ana Popescu', 'ana.popescu@example.com', 'Example Shop'];

  for (const password of ['Popescu77!', 'popescu.ana1', 'ANAPOPESCU!', 'p0pescu123']) {
    const result = estimate(password, personal);

    assert.ok(result.score < 2, password);
    assert.equal(result.reason, 'personal');
  }

  // With enough besides it, it stays strong.
  assert.ok(estimate('Popescu-vesel-trombon-58', personal).score >= 3);
});

test('long and random passwords are strong', () => {
  for (const password of [
    'xK7#mQ2pLw9',
    'Corect-Cal-Baterie9',
    'mărul verde cade iarna',
    'велосипед на крыше 7',
  ]) {
    assert.deepEqual(estimate(password), { score: 4, reason: null }, password);
  }
});

test('a short one is weak for being short', () => {
  assert.deepEqual(estimate('x7#q'), { score: 1, reason: 'short' });
  assert.equal(estimate('').score, 0);
});

test('a project’s words and rows of keys count', () => {
  const ours = createPasswordEstimator({
    common: commonPasswords,
    words: ['chisinau', 'пароль'],
    rows: ['йцукенгшщзхъ'],
  });

  assert.ok(estimate('Chisinau2024!').score >= 3);
  assert.ok(ours('Chisinau2024!').score < 2);
  assert.ok(ours('Chișinău2024!').score < 2);
  assert.ok(ours('Пароль123!').score < 2);
  assert.ok(ours('Йцукенгш1!').score < 2);
});

test('the same password scores the same, with nothing kept between calls', () => {
  const first = estimate('Popescu77!', ['Popescu']);

  estimate('Password1!');
  assert.deepEqual(estimate('Popescu77!', ['Popescu']), first);
  assert.notDeepEqual(estimate('Popescu77!'), first);
});

test('a long password is scored at once', () => {
  for (const password of [
    'a'.repeat(5000),
    'qwerty'.repeat(800),
    'a1B!'.repeat(1000),
    '🙂'.repeat(300),
  ]) {
    const start = performance.now();

    estimate(password);
    assert.ok(performance.now() - start < 250, password.slice(0, 8));
  }
});

test('the list has no word twice and none its rules find', () => {
  assert.equal(commonPasswords.length, 5000);
  assert.equal(new Set(commonPasswords).size, 5000);
  assert.ok(commonPasswords.every((word) => /^[a-z0-9]{4,}$/.test(word)));
});

test('the lowest score to accept parts a weak password from a fair one', () => {
  assert.ok(estimate('Password1!').score < PASSWORD_MIN_SCORE);
  assert.ok(estimate('Correct-Horse-Battery9').score >= PASSWORD_MIN_SCORE);
});
