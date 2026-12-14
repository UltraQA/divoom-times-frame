# Divoom Times Frame Builder

Локальный проект для разработки, предпросмотра и безопасной загрузки экранов на Divoom Times Frame через LAN API.

Проект объединяет интерактивный редактор экранов 800×1280, Device Preview, библиотеку виджетов, публичные источники рыночных данных, backup/readback pipeline и заготовки Pixel Stockholm.

Проект рассчитан на локальную сеть. Публичный доступ к Divoom API, NAS и редактору не требуется и не рекомендуется.

## Устройство

| Параметр | Значение |
|---|---|
| Модель | `timesframe` |
| Host | `192.168.0.74` |
| Port | `9000` |
| Canvas | `800×1280` |
| Рабочий ClockId | `60004` |

Параметры задаются через `.env`. Адрес выше — локальная конфигурация, а не публичный endpoint.

## Возможности редактора

- перемещение и изменение размера виджетов;
- сетка и Device Preview с firmware-калибровкой;
- включение, скрытие, блокировка и удаление слоёв;
- редактирование Divoom font ID и `size`;
- координаты, размеры и интервалы обновления;
- выбор экрана, стиля и фона;
- отдельный каталог виджетов с фильтрами и preview;
- часы, дата, сеть, NAS, акции, валюты и Market Summary;
- пользовательские виджеты и локальная библиотека;
- JSON export, draft и сохранение проекта.

`Device Preview` остаётся приближением: Divoom не возвращает полную rasterization-модель текста. Перед финальной загрузкой экран нужно проверять на устройстве.

## Быстрый старт

Требования: macOS или Linux, Node.js 20+, доступ к Times Frame по LAN и Twelve Data API key для акций/индексов.

```bash
npm install
cp .env.example .env
```

Проверь `.env`:

```dotenv
DIVOOM_DEVICE_HOST=192.168.0.74
DIVOOM_DEVICE_PORT=9000
DIVOOM_DEVICE_MODEL=timesframe
DIVOOM_TIMEOUT_MS=10000
TWELVE_DATA_API_KEY=
```

Read-only проверка устройства:

```bash
npm run device:check
```

Команда читает metadata и не меняет текущий экран.

## Запуск портала

```bash
npm run editor:start
```

Открой `http://127.0.0.1:5177`.

Рекомендуемый workflow:

1. Выбрать экран, фон и стиль.
2. Включить `Device Preview`.
3. Настроить слои и виджеты.
4. Проверить панель валидации.
5. Нажать `Сохранить изменения`.
6. Нажать `Применить на устройство` и подтвердить обязательный backup.
7. Проверить readback и фактический экран.

Добавление и перемещение виджетов не записывает данные на устройство. Запись выполняется только отдельным действием применения.

## Безопасная загрузка

Pipeline применения:

1. создаёт backup текущего ClockId;
2. сохраняет экспорт редактора;
3. собирает финальный raster 800×1280 с фоном, image-сценами и календарём;
4. формирует payload Divoom API с живыми native-часами и датой;
5. отправляет изменения с уникальным именем asset для обхода cache;
6. читает конфигурацию обратно;
7. выполняет off/on display;
8. повторно выбирает рабочий ClockId;
9. сообщает результат и пути к backup/raster.

Image-сцены и календарь запекаются в raster. Календарь на устройстве остаётся
статичным до следующего запуска обновления; часы и дата продолжают работать
как native-виджеты устройства.

Ручные команды:

```bash
npm run device:backup-clock
npm run device:apply-editor-pipeline -- path/to/editor-export.json
```

Старые ClockId не следует удалять без отдельного решения и backup.

## Источники данных

| Виджет | Источник | Состояние |
|---|---|---|
| FX | ECB Data API | публичный daily reference rate |
| Crypto | CoinGecko | публичный API с rate limits |
| Акции | Twelve Data | нужен `TWELVE_DATA_API_KEY` |
| Индексы | Twelve Data | нужен `TWELVE_DATA_API_KEY` |
| NAS | локальная заглушка | endpoint ещё не подключён |
| Сеть | локальный источник | требует отдельной настройки |

Данные содержат `source`, `updatedAt` и stale-состояние. Ошибка провайдера не превращает последнее значение в ноль.

```bash
npm run data:preview
npm run data:fetch-public
npm run data:watch
```

`data/latest.json` локальный и не публикуется в Git. `data:fetch-public` выполняет
один безопасный снимок и сохраняет его атомарно. `data:watch` поддерживает снимок
в актуальном состоянии: акции, индексы, валюты и криптовалюты обновляются раз в
5 часов. При ошибке провайдера сохраняется последнее известное значение с
пометкой stale/error.

## MCP

Используется `mcp-divoom-lan` версии `0.1.5`:

```bash
npm run mcp:start
npm run mcp:smoke
```

MCP работает через stdio и обращается только к LAN API устройства. Версия `mcp-divoom-lan@0.3.0` в npm не опубликована.

## Рендер статичного preview

```bash
npm run screen:render
```

Swift-рендер использует локальные ассеты и `data/latest.json`. Он не заменяет проверку на реальном firmware.

## Структура проекта

```text
.
├── editor/                  # HTML/CSS/JS Screen Builder
├── src/                     # API, data fetching, pipeline и renderer
├── themes/                  # фоны и материалы Pixel Stockholm
├── widgets/                 # payloads и layout drafts
├── config/                  # widget contracts и data sources
├── assets/                  # локальные шрифты и изображения
├── data/                    # локальные snapshots, saves и backups
├── SCREEN_CREATION_RULES.md # правила создания экранов
├── .env.example             # шаблон конфигурации
└── package.json             # scripts и зависимости
```

## Основные npm-команды

```text
npm run device:check                         read-only проверка устройства
npm run editor:start                         запуск портала
npm run data:preview                         просмотр локальных данных
npm run data:fetch-public                    загрузка публичных данных
npm run data:watch                           обновление данных по интервалам (погода — 30 минут)
npm run screen:render-data                   собрать data-фон из data/latest.json
npm run screen:render-export                 собрать 800×1280 preview из последнего editor export
npm run device:update-pixel-stockholm-live-data  применить data-фон к ClockId 60004
npm run device:backup-clock                  backup ClockId 60004
npm run device:apply-editor-pipeline        безопасное применение экспорта
npm run device:create-pixel-stockholm-static создание static screen
npm run device:create-pixel-stockholm-data-v1 создание data screen
npm run device:update-pixel-stockholm-data  обновление data screen
npm run screen:render                        локальный Swift preview
npm run mcp:smoke                            smoke test MCP
npm run mcp:start                            запуск MCP server
```

## Безопасность

Никогда не публикуй `.env`, API keys, приватные SSH-ключи, локальные backup, личные snapshots, пароли и cookies.

Перед commit проверяй:

```bash
git status --short --ignored
git diff --cached
```

Если API key попал в Git или был опубликован, его нужно немедленно отозвать и выпустить заново.

## Правила разработки

- финальные действия на устройстве требуют отдельного подтверждения;
- перед каждой загрузкой нужен backup;
- после загрузки нужен readback;
- старые экраны не удаляются без явного решения;
- перед новым экраном фиксируются canvas, координаты, font ID, firmware `size`, цвета и источники данных;
- после загрузки учитываются кэш устройства, off/on и повторный выбор ClockId;
- изменения шрифтов проверяются в browser preview и на устройстве.

Подробные правила: [`SCREEN_CREATION_RULES.md`](SCREEN_CREATION_RULES.md).

## Troubleshooting

### `mcp-divoom-lan@0.3.0` не устанавливается

Используй версию из `package.json`:

```bash
npm install
npm run mcp:start
```

### Портал показывает старый интерфейс

Перезапусти сервер и обнови страницу без кэша (`Cmd+Shift+R`).

### Экран не обновился

Проверь результат pipeline, выполни power cycle дисплея, повторно выбери `ClockId 60004` и сделай `Device/GetLocalClockInfo`.

### `Permission denied (publickey)` при push

Проверь SSH:

```bash
ssh -T git@github.com
```

Нужен SSH public key, добавленный в GitHub account.

## Статус проекта

Проект находится в активной разработке и ориентирован на локальный development workflow для одного Times Frame. NAS telemetry, pixel-perfect firmware rasterization и анимационные widget payloads остаются отдельными этапами.
