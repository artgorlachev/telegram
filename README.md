# Telegram Settlement — Mini App + Bot

Готовый монорепозиторий для Telegram Mini App (WebApp) и Telegram Bot. Игра: idle/clicker + стратегия развития поселения от Каменного века до Будущего. Прогресс хранится на сервере (SQLite + Prisma), есть оффлайн-прогресс, валидация действий и ограничение кликов.

## Структура

```
/apps
  /web    — фронтенд (React + Vite + Tailwind)
  /server — бэкенд (Node + Express + Prisma)
  /bot    — Telegram Bot (Telegraf)
/packages
  /game-data — общие конфиги игры (ресурсы, эпохи, здания, технологии)
```

## 1. Требования

- Node.js 20+
- npm 9+
- Telegram Bot Token (через BotFather)
- ngrok (или аналог) для публичного URL

## 2. Установка

```bash
npm install
```

## 3. Настройка .env

Создайте `.env` файлы на основе `.env.example`:

```
/apps/server/.env
/apps/web/.env
/apps/bot/.env
```

### apps/server/.env

```
PORT=3001
DATABASE_URL="file:./dev.db"
BOT_TOKEN="YOUR_TELEGRAM_BOT_TOKEN"
JWT_SECRET="CHANGE_ME"
ADMIN_TOKEN="CHANGE_ME_ADMIN"
```

### apps/web/.env

```
VITE_API_URL="http://localhost:3001"
VITE_ENABLE_ADMIN="false"
VITE_DEV_FAKE="false"
```

### apps/bot/.env

```
BOT_TOKEN="YOUR_TELEGRAM_BOT_TOKEN"
WEBAPP_URL="https://your-ngrok-url.ngrok.app"
SERVER_URL="http://localhost:3001"
```

## 4. Prisma миграции

```bash
npm --workspace apps/server run prisma:migrate
```

## 5. Запуск

### Вариант 1: локально

В разных терминалах:

```bash
npm --workspace apps/server run dev
npm --workspace apps/web run dev
npm --workspace apps/bot run dev
```

### Вариант 2: Docker Compose (опционально)

```bash
docker compose up --build
```

## 6. Подключение Telegram (ngrok)

1. Запустите фронтенд: `npm --workspace apps/web run dev`.
2. Запустите ngrok (пример):

```bash
ngrok http 5173
```

3. В BotFather укажите полученный HTTPS URL как WebApp URL.
4. Обновите `WEBAPP_URL` в `apps/bot/.env`.

## 7. API

- `POST /api/auth/telegram` — авторизация по initData.
- `GET /api/state` — получить состояние.
- `POST /api/action` — действие (click/build/research/assign_workers/advance_era/reset).
- `POST /api/reset` — сброс.
- `GET /api/profile` — профиль (JWT).
- `GET /api/bot/profile` — профиль для бота (заголовок `x-bot-token`).
- `GET /api/admin/users` — админ просмотр (заголовок `x-admin-token`).
- `POST /api/state/export` — экспорт состояния (JWT).
- `POST /api/state/import` — импорт состояния (JWT).

## 8. Игровая модель

- Ресурсы: 12 штук (еда, дерево, камень, глина, шкуры, металл, уголь, энергия, наука, золото, население, влияние).
- Клик даёт еду + дерево и усиливается эпохой.
- Пассивный доход зависит от зданий и рабочих.
- Оффлайн-прогресс: начисление до 8 часов.
- Переход эпохи требует технологии, ресурсы и население.

## 9. Тесты

Минимальные тесты для расчетов:

```bash
npm --workspace apps/server run test
```

## 10. Примечания

- Источник истины — сервер: клиент отправляет действия, сервер валидирует ресурсы.
- Защита от накрутки: окно кликов `6 кликов / 2 секунды`.
- Переключение RU/EN есть в настройках.
- Админ-панель включается через `VITE_ENABLE_ADMIN=true` во фронтенде.
- Локальный демо-режим без Telegram: `VITE_DEV_FAKE=true` (использует мок-данные).

---

Если нужно расширить баланс или добавить новые здания/технологии — редактируйте `packages/game-data/src/index.ts`.
