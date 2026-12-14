# История изменений

Формат — [Keep a Changelog](https://keepachangelog.com/ru/1.1.0/),
версии по [SemVer](https://semver.org/lang/ru/).

## [3.0.0] — 2025-12-14

Плагин поглотил репозиторий сервера целиком. Отдельный `mcp-1c-xml`
больше не нужен.

### Добавлено

- `server/src/` — исходники TypeScript (24 файла).
- `server/build.mjs`, `server/tsconfig.json` — сборка внутри плагина.
- `server/dist/` — полная компиляция `tsc` плюс бандл и пять
  самодостаточных тестов (`smoke`, `metadata`, `help-bsp`, `e2e`, `edge`).
- `server/package.json`, `server/package-lock.json` — зависимости сборки.
- `server/README.md`, `server/CONNECT.md`, `server/HANDOFF.md`,
  `server/examples/` — документация сервера.
- Скрипты плагина `server:build` и `server:test`.

### Изменено

- Сервер переехал с `server/mcp-1c-xml.mjs` на `server/dist/mcp-1c-xml.mjs`
  (соответствует структуре исходного репозитория).
- `package.json`: версия 3.0.0, добавлены `scripts`.

### Исправлено

- **Сборка падала с `Unexpected end of file in JSON`**, если рядом с
  плагином (выше по дереву) лежал пустой или битый `package.json`:
  esbuild поднимается вверх в поисках манифеста и спотыкался о чужой файл.
  `build.mjs` теперь задаёт `absWorkingDir`, запирая разрешение модулей
  внутри каталога сервера.
- **`persist.ts` принимал чужой `package.json` за свой**: поиск каталога
  кэша поднимался на 4 уровня и останавливался на первом найденном
  манифесте. Теперь кандидат проверяется на имя пакета `mcp-1c-xml`
  и валидность JSON; иначе поиск продолжается.
- Шаг `tsc` в `build.mjs` больше не роняет сборку, если не установлены
  `devDependencies`: бандл и тесты к этому моменту уже собраны, выдаётся
  предупреждение.

### Удалено

- Плоская раскладка `server/mcp-1c-xml.mjs` и `server/data/`
  (заменена полным деревом `server/`).

## [2.1.0] — 2025-12-11

### Добавлено

- `CHANGELOG.md`.

### Изменено

- Поднята версия; поведение без изменений с 2.0.0.

## [2.0.0] — 2025-12-11

Первая рабочая версия: подключение MCP-сервера `mcp-1c-xml`.

### Добавлено

- Configuration-only bundle: подключение `@deepseek-ai/dsh-mcp-client`
  с `transport: stdio` и `failOnStartupError: true`.
- Чтение путей из `$DSH_HOME/1c-mcp-xml.json` через `!!js`-выражение
  (универсальный плагин, машинно-специфичные пути вне пакета).
- `locale/ru.json`, `locale/en.json`, `docs/DETAIL.md`, `docs/preview.svg`,
  `icon.svg`.

### Исправлено

- `require` недоступен в области вычисления `!!js`: Loader исполняется как
  ES-модуль, и попытки вызвать `require` падали с
  `ReferenceError: require is not defined` уже после установки.
  Файловая система берётся через `process.getBuiltinModule('node:fs')`.

[3.0.0]: #300--2025-12-14
[2.1.0]: #210--2025-12-11
[2.0.0]: #200--2025-12-11
