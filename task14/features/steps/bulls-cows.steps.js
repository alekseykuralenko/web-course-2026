import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { generateSecretNumber, checkAttempt, isValidAttempt } from '../../src/bullsCows/model.js';

// «Дано» — готовим начальное состояние
Given('компьютер загадал число {string}', function (secret) {
  this.secret = secret;
});

// «Когда» — совершаем действие
When('я делаю ход {string}', function (attempt) {
  this.result = checkAttempt(this.secret, attempt);
});

When('я ввожу {string}', function (input) {
  this.input = input;
});

When('компьютер загадывает число', function () {
  this.generated = generateSecretNumber();
});

// «Тогда» — проверяем результат
Then('я получаю {int} быков и {int} коров', function (bulls, cows) {
  assert.deepEqual(this.result, { bulls, cows });
});

Then('ввод считается {word}', function (verdict) {
  const expected = verdict === 'корректным';
  assert.equal(isValidAttempt(this.input), expected);
});

Then('в нём 4 цифры и все они разные', function () {
  assert.match(this.generated, /^\d{4}$/);
  assert.equal(new Set(this.generated).size, 4);
});
