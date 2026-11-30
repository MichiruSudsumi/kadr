# КАДР API — контракт бэкенда

Бэкенд для существующего локального React-приложения «КАДР» (хаб продакшена мультфильмов).
Фронтенд уже существует и НЕ должен пересобираться. Реализуй только серверный API по этому контракту.

## Назначение

1. Оплата подписки PRO (месяц / навсегда) через платёжного провайдера (ЮKassa) — с демо-режимом, когда ключи провайдера не заданы.
2. Прокси генерации к API kie.ai — ключ пользователя передаётся на сервер только в заголовке запроса и нигде не хранится; сервер форвардит запрос к kie.ai, уходя от CORS-ограничений браузера.
3. Серверное хранение истории генераций (вместо localStorage).

## Базовый URL

Отдельный деплой: `https://<deployed-host>` (URL вернёт платформа после публикации).
Префикс всех путей: `/api`. Формат тел и ответов — JSON (`Content-Type: application/json`).
Ошибки: `{ "error": "<код>", "message": "<по-русски, понятно>" }` с подходящим HTTP-статусом (400 / 401 / 402 / 404 / 500).

## CORS

Разрешить origins (включая preflight OPTIONS, заголовки `Content-Type`, `Authorization`, `X-Client-Id` и методы GET/POST/DELETE):
- `http://localhost:5173` (Vite dev)
- `http://localhost:4173` (Vite preview)
- `http://localhost:7100` (Kimi Work preview)

Ответы на preflight — с конкретным allow-origin (не `*`) для указанных origin.

## Модели данных

```jsonc
// License (ключ — email в нижнем регистре)
{ "email": "max@studio.ru", "plan": "month | lifetime", "active": true,
  "activatedAt": 1795948542433, "expiresAt": 1798540542433 /* null для lifetime */ }

// Generation (ключ — id; изоляция по clientId)
{ "id": "gen-...", "clientId": "uuid-приложения", "prompt": "...", "model": "Kling 2.1",
  "style": "Стилизованный 3D", "ratio": "16:9", "createdAt": 1795948542433,
  "status": "queued | done | failed", "resultUrl": "https://..." /* null, пока нет */ }

// Payment
{ "paymentId": "pay-...", "email": "max@studio.ru", "plan": "month | lifetime",
  "amount": 990, "currency": "RUB", "status": "pending | succeeded | failed",
  "demo": false, "confirmationUrl": "https://..." /* от провайдера */ }
```

## Эндпоинты

### GET /api/health
→ 200 `{ "ok": true, "service": "kadr-api", "demoMode": true|false }`
`demoMode: true`, когда ключи платёжного провайдера не заданы.

### POST /api/payments/create
Тело: `{ "plan": "month" | "lifetime", "email": "max@studio.ru" }`
- `month` → 990 RUB, `lifetime` → 9900 RUB. Email — обязателен, валидный.
- Провайдер настроен (env `YOOKASSA_SHOP_ID`, `YOOKASSA_SECRET_KEY`): создать платёж ЮKassa,
  вернуть 200 `{ paymentId, confirmationUrl, demo: false }`.
- Провайдер не настроен: создать демо-платёж, вернуть 200 `{ paymentId, confirmationUrl: null, demo: true }`.
- Ошибки: 400 невалидный email/plan.

### POST /api/payments/demo-confirm
Тело: `{ "paymentId": "pay-..." }`. Работает только для платежей с `demo: true`:
помечает платёж succeeded и активирует лицензию по email.
→ 200 `{ "paymentId": "...", "status": "succeeded", "license": { ...License } }`
Ошибки: 404 нет такого платежа; 409 платёж не в demo-режиме (его подтверждает webhook).

### POST /api/payments/webhook
Webhook платёжного провайдера (ЮKassa: объект `payment` с `status: succeeded`, `metadata.email`, `metadata.plan`).
При `succeeded` активирует лицензию. Проверка подлинности — по секрету провайдера из env.
→ 200 `{ "received": true }`. Идемпотентно (повторная доставка не ломает лицензию).

### GET /api/license?email=max@studio.ru
→ 200 `{ "email": "...", "active": true|false, "plan": "month" | "lifetime" | null,
  "expiresAt": 1798540542433 | null }`. Нет лицензии → `active: false` (не 404).

### POST /api/generate
Заголовки: `Authorization: Bearer <ключ пользователя kie.ai>`, `X-Client-Id: <uuid>`.
Тело: `{ "prompt": "...", "model": "Kling 2.1 | Runway Gen-4 | Luma Dream Machine | Veo 3.1",
  "style": "...", "ratio": "16:9 | 9:16 | 1:1 | 21:9" }`.
Поведение:
- prompt обязателен (не пустой), модель — из списка; иначе 400.
- Нет `Authorization` → 401 `{ "error": "no_kie_key", ... }`.
- Сервер форвардит запрос в kie.ai API (реальный endpoint выбранной модели; привести в ответе README,
  какой endpoint используется). Ключ НЕ логируется и НЕ сохраняется.
- Upstream 401/403 → пробросить 401 `{ "error": "kie_auth", "message": "Ключ kie.ai отклонён" }`.
- Успех → создать запись Generation (status `queued`, `resultUrl: null`), вернуть 200
  `{ "generation": { ...Generation } , "upstream": <ответ kie.ai> }`.
- Upstream недоступен → 502 `{ "error": "kie_unavailable" }`, запись не создаётся.

### GET /api/generations?clientId=<uuid>
→ 200 `{ "items": [ ...Generation ] }` — только записи этого clientId, новые первыми, лимит 200.

### DELETE /api/generations/:id?clientId=<uuid>
Удаляет только запись, принадлежащую этому clientId.
→ 200 `{ "deleted": true, "id": "..." }`; 404 если чужая/нет такой.

## Хранение

Долговременное серверное хранение (SQLite или БД платформы) для License, Payment, Generation.
Никаких in-memory подстановок и localStorage — данные должны переживать перезапуск сервиса.

## Секреты

Только через env/механизм платформы: `YOOKASSA_SHOP_ID`, `YOOKASSA_SECRET_KEY`, webhook-secret.
В коде, ответах и логах секретов быть не должно. Ключ пользователя kie.ai — per-request, не хранится.

## Приёмочные кейсы (прогнать перед сдачей)

1. `GET /api/health` → 200 ok.
2. `POST /api/payments/create` month + lifetime → 200, `demo: true` при незаданных ключах.
3. `POST /api/payments/demo-confirm` → лицензия активна; `GET /api/license?email=...` → `active: true`.
4. `POST /api/payments/demo-confirm` для несуществующего id → 404.
5. `POST /api/generate` без Authorization → 401 `no_kie_key`.
6. `POST /api/generate` с заведомо невалидным ключом → 401 `kie_auth` (проброс upstream-ошибки), записей в истории нет.
7. `POST /api/generate` с валидным ключом → 200, запись появляется; `GET /api/generations?clientId=...` её возвращает;
   `DELETE /api/generations/:id?clientId=...` → 200; повторный GET — без записи.
8. Preflight OPTIONS с `Origin: http://localhost:7100`, `Access-Control-Request-Method: POST`,
   `Access-Control-Request-Headers: content-type, authorization, x-client-id` → 200/204 с корректными allow-* заголовками.
9. `GET /api/license?email=not-a-user@example.com` → 200 `active: false`.
10. Webhook с повторной доставкой одного `payment.id` → лицензия остаётся корректной (идемпотентность).

## Ограничения

- Реальное списание работает только при заданных ключах ЮKassa; без них — демо-режим (честно сигнализировать через `demoMode`).
- Аккаунтов пользователей нет: лицензия — по email, история генераций — по `X-Client-Id` (uuid генерирует фронтенд и хранит в localStorage).
