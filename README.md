# URL Shortener (Лабораторна робота № 6)

Сервіс скорочення посилань: Express.js 5 + PostgreSQL + Docker.

## Запуск
1. Встановіть Docker Desktop.
2. `cp .env.sample .env` і задайте пароль у `POSTGRES_PASSWORD`.
3. `docker compose up --build`
4. Документація API: http://localhost:8080/docs
5. Перевірка: http://localhost:8080/health

## Зупинка
- `docker compose down` — зупинка зі збереженням даних
- `docker compose down --volumes` — зупинка з видаленням даних

## Специфікація
Файл `openapi.yaml` — єдине джерело правди про API.