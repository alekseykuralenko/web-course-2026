# Zen-Money: сервер

Express + SQLite (`better-sqlite3`), порт 3001.

## Установка и запуск

```
npm install
npm start
```

База `database.sqlite` создаётся сама при первом запуске, пустая таблица категорий заполняется стартовыми категориями.

## Роуты

| Метод | Роут | Что делает |
|---|---|---|
| GET | `/categories` | все категории |
| POST | `/categories` | создать категорию (`name`, `type`) |
| GET | `/transactions` | операции; фильтры `?category_id=`, `?type=`, `?from=&to=` работают в SQL (`WHERE`) |
| POST | `/transactions` | создать операцию (`amount`, `category_id`, `date`, `comment`) |
| PUT | `/transactions/:id` | обновить операцию |
| DELETE | `/transactions/:id` | удалить операцию |

Ошибки приходят в виде `{ "error": "..." }`: `400` — неверные данные, `404` — не найдено, `500` — ошибка сервера.

## Файлы

- `server.js` — запуск, `express.json()`, `cors()`, подключение роутов
- `db.js` — подключение к базе, создание таблиц, стартовые категории
- `validation.js` — проверка входных данных и сборка условий `WHERE`
- `routes/categories.js`, `routes/transactions.js` — обработчики роутов
- `check-api.js` — скрипт, который вызывает все роуты и печатает ответы

## Проверка роутов

Запустить сервер, в другом терминале выполнить `node check-api.js`. Результат запуска:

```
GET /categories -> 200
[{"id":1,"name":"Еда","type":"expense"},{"id":2,"name":"Транспорт","type":"expense"},{"id":3,"name":"Развлечения","type":"expense"},{"id":4,"name":"Зарплата","type":"income"},{"id":5,"name":"Подработка","type":"income"}]

POST /categories -> 201
{"id":6,"name":"Тест 1796762420820","type":"expense"}

POST /transactions -> 201
{"id":1,"amount":250.5,"category_id":1,"date":"2026-12-08","comment":"Проверка API","category_name":"Еда","type":"expense"}

GET /transactions?type=expense&from=2026-12-01&to=2026-12-31 -> 200
[{"id":1,"amount":250.5,"category_id":1,"date":"2026-12-08","comment":"Проверка API","category_name":"Еда","type":"expense"}]

PUT /transactions/1 -> 200
{"id":1,"amount":300,"category_id":1,"date":"2026-12-09","comment":"Изменено","category_name":"Еда","type":"expense"}

DELETE /transactions/1 -> 200
{"message":"Операция удалена","id":1}

--- проверка ошибок ---
POST /transactions -> 400
{"error":"Сумма должна быть числом больше 0"}

POST /transactions -> 400
{"error":"Такой категории не существует"}

DELETE /transactions/999999 -> 404
{"error":"Операция не найдена"}

GET /transactions?type=wrong -> 400
{"error":"type должен быть 'income' или 'expense'"}

```
