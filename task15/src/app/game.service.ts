import { Injectable } from '@angular/core';

/** Одна попытка игрока и её результат. */
export interface Attempt {
  attempt: string;
  bulls: number;
  cows: number;
}

/** Результат отправки хода: ok = ход принят, message = что показать игроку. */
export interface SubmitResult {
  ok: boolean;
  message: string;
}

/**
 * Сервис хранит состояние игры и всю логику «Быков и коров».
 * В React это было бы состояние (useState) в родительском компоненте,
 * а в Angular оно вынесено в отдельный класс и внедряется в компонент через DI.
 */
@Injectable({ providedIn: 'root' })
export class GameService {
  private secret = '';
  history: Attempt[] = [];
  isGameOver = false;

  constructor() {
    this.newGame();
  }

  /** Количество сделанных (корректных) попыток. */
  get attemptsCount(): number {
    return this.history.length;
  }

  /** Начать новую игру: загадать число и очистить историю. */
  newGame(): void {
    this.secret = this.generateSecretNumber();
    this.history = [];
    this.isGameOver = false;
  }

  /** Принять ход игрока: проверить ввод, посчитать быков и коров, записать в историю. */
  submit(attempt: string): SubmitResult {
    if (this.isGameOver) {
      return { ok: false, message: 'Игра окончена. Начните новую.' };
    }
    if (!this.isValidAttempt(attempt)) {
      return { ok: false, message: 'Введите ровно 4 разные цифры!' };
    }
    if (this.history.some((h) => h.attempt === attempt)) {
      return { ok: false, message: 'Вы уже вводили это число!' };
    }

    const { bulls, cows } = this.checkAttempt(this.secret, attempt);
    this.history.push({ attempt, bulls, cows });

    if (bulls === 4) {
      this.isGameOver = true;
      return {
        ok: true,
        message: `Поздравляем! Вы угадали число ${this.secret} за ${this.attemptsCount} попыток!`,
      };
    }
    return { ok: true, message: '' };
  }

  private generateSecretNumber(): string {
    const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    let secret = '';
    for (let i = 0; i < 4; i++) {
      const randomIndex = Math.floor(Math.random() * digits.length);
      secret += digits.splice(randomIndex, 1)[0];
    }
    return secret;
  }

  private checkAttempt(secret: string, attempt: string): { bulls: number; cows: number } {
    let bulls = 0;
    let cows = 0;
    for (let i = 0; i < 4; i++) {
      if (attempt[i] === secret[i]) {
        bulls++;
      } else if (secret.includes(attempt[i])) {
        cows++;
      }
    }
    return { bulls, cows };
  }

  private isValidAttempt(attempt: string): boolean {
    if (!/^\d{4}$/.test(attempt)) return false;
    return new Set(attempt.split('')).size === 4;
  }
}
