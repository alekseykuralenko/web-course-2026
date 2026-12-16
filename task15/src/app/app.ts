import { Component } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GameService } from './game.service';

@Component({
  selector: 'app-root',
  imports: [FormsModule, NgFor, NgIf],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  /** Значение поля ввода (двустороннее связывание через [(ngModel)]). */
  attemptInput = '';
  /** Сообщение игроку и признак того, что это ошибка. */
  message = '';
  isError = false;

  /** Сервис внедряется через конструктор (Dependency Injection). */
  constructor(public game: GameService) {}

  onSubmit(): void {
    const result = this.game.submit(this.attemptInput.trim());
    this.message = result.message;
    this.isError = !result.ok;
    if (result.ok) {
      this.attemptInput = '';
    }
  }

  onRestart(): void {
    this.game.newGame();
    this.attemptInput = '';
    this.message = '';
    this.isError = false;
  }
}
