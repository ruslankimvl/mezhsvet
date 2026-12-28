# Межсвет

Браузерная ММО: общий мир на границе вечного заката и лунной ночи. Компьютер и телефон, вход по ссылке.

## Запуск

- На своём компьютере: `npm install`, затем `npm run dev`.
- В интернете: `npx wrangler login`, затем `npm run deploy`. Команда напечатает адрес игры.
- Через GitHub: в панели Cloudflare откройте Workers & Pages, Create, Import a repository. Команда сборки не нужна, команда запуска `npx wrangler deploy`.

## Устройство

- `src/worker.js`: сервер (Cloudflare Worker и один Durable Object с SQLite). Мир считается 10 раз в секунду, до 70 игроков.
- `public/shared.js`: карта, классы, вещи, чудовища, задания. Общие правила для сервера и клиента.
- `public/client.js`, `gfx.js`, `models.js`, `fx.js`, `sound.js`: игра в браузере.
- `demo/build.py`: одиночная пробная версия одним файлом.
- `test/bots.mjs`, `test/boss.mjs`: боты для проверки. Для второго нужен `.dev.vars` со строкой `DEV=1`, только локально.
