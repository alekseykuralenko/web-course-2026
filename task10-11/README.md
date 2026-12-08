# Лабораторная №10–11. Zen-Money: сервер на Express + SQLite и клиент

Учёт доходов и расходов. `server/` хранит данные в SQLite и отдаёт REST API, `client/` показывает интерфейс и ходит к серверу через `fetch`.

## Запуск (сначала сервер, потом клиент)

1. Сервер (порт 3001):
   ```
   cd server
   npm install
   npm start
   ```
2. Клиент: открыть `client/index.html` через Live Server в VS Code (правая кнопка → Open with Live Server). Сервер при этом должен работать.

## Структура

```
task10-11/
  server/   db.js, validation.js, server.js, routes/, check-api.js, README.md
  client/   index.html, style.css, api.js, ui.js, main.js
```

База `server/database.sqlite` создаётся автоматически при первом запуске сервера: создаются таблицы и несколько стартовых категорий. В репозиторий файл не коммитится (`.gitignore`).

Страница на GitHub Pages: https://alekseykuralenko.github.io/web-course-2026/task10-11/client/ — интерфейс открывается, но данные появятся только если сервер запущен на этом же компьютере.
