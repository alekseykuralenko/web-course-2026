import { describe, it, expect } from 'vitest';
import { generateSecretNumber, checkAttempt, isValidAttempt } from './model.js';

describe('checkAttempt (подсчёт быков и коров)', () => {
  it('обычный случай: 1 бык и 2 коровы', () => {
    // секрет 1234, попытка 1325: «1» на месте (бык), «3» и «2» есть, но не на своих местах (2 коровы), «5» нет
    expect(checkAttempt('1234', '1325')).toEqual({ bulls: 1, cows: 2 });
  });

  it('обычный случай: 2 быка и 2 коровы', () => {
    // «1» и «2» на месте, «4» и «3» поменялись местами
    expect(checkAttempt('1234', '1243')).toEqual({ bulls: 2, cows: 2 });
  });

  it('обычный случай: только быки, без коров', () => {
    // «1» и «2» стоят на своих местах, «5» и «6» в секрете нет
    expect(checkAttempt('1234', '1256')).toEqual({ bulls: 2, cows: 0 });
  });

  it('краевой случай: полное совпадение — 4 быка, 0 коров', () => {
    expect(checkAttempt('5071', '5071')).toEqual({ bulls: 4, cows: 0 });
  });

  it('краевой случай: все цифры угаданы, но ни одна не на месте — 0 быков, 4 коровы', () => {
    expect(checkAttempt('1234', '4321')).toEqual({ bulls: 0, cows: 4 });
  });

  it('нет совпадений: 0 быков и 0 коров', () => {
    expect(checkAttempt('1234', '5678')).toEqual({ bulls: 0, cows: 0 });
  });

  it('секретное число с нулём в начале считается корректно', () => {
    expect(checkAttempt('0123', '0132')).toEqual({ bulls: 2, cows: 2 });
  });
});

describe('isValidAttempt (проверка ввода)', () => {
  it('принимает ровно 4 разные цифры', () => {
    expect(isValidAttempt('1234')).toBe(true);
    expect(isValidAttempt('0987')).toBe(true);
  });

  it('отклоняет неверную длину', () => {
    expect(isValidAttempt('')).toBe(false);
    expect(isValidAttempt('123')).toBe(false);
    expect(isValidAttempt('12345')).toBe(false);
  });

  it('отклоняет повторяющиеся цифры', () => {
    expect(isValidAttempt('1123')).toBe(false);
    expect(isValidAttempt('1111')).toBe(false);
  });

  it('отклоняет нецифровые символы', () => {
    expect(isValidAttempt('12a4')).toBe(false);
    expect(isValidAttempt('12 4')).toBe(false);
    expect(isValidAttempt('-123')).toBe(false);
  });
});

describe('generateSecretNumber (загаданное число)', () => {
  it('всегда выдаёт строку из 4 разных цифр (проверяем 200 раз)', () => {
    for (let i = 0; i < 200; i++) {
      const secret = generateSecretNumber();
      expect(isValidAttempt(secret)).toBe(true);
    }
  });
});
