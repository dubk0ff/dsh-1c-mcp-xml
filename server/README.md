# mcp-1c-xml — MCP-сервер для анализа конфигурации 1С

MCP-сервер, дающий LLM-агенту доступ к конфигурации 1С, выгруженной в XML,
**без запуска платформы 1С**. Фокус — доработки, вынесенные в расширения.

**Статус:** версия **1.2.0**. 11 инструментов, реализованы и проверены
на реальных данных (4,74 ГБ, 75 342 файла).

**Что нового в 1.2.0:**
* два новых инструмента: `read_help` (справка объекта, формы, подсистемы)
  и `classify_bsp` (модуль БСП / собственный модуль расширения / переопределение);
* `list_metadata_objects` получил параметр `with_help_only`;
* `read_metadata_object` умеет читать вложенные подсистемы
  (`Subsystems/A/Subsystems/B`);
* исправлено разрешение адреса подсистемы без каталога (только XML-файл);
* краткая форма адреса (`read_help path: "Печать"`) теперь ищет и подсистемы,
  а неоднозначность даёт `AMBIGUOUS` вместо выбора наугад.

**Что нового в 1.1.0:**
* исправлен дефект `list_procedures` — возвращал 1 процедуру вместо 448;
* `search_code` сообщает, что `total` — нижняя оценка (`note`, `total_is_lower_bound`);
* три новых инструмента: `read_metadata_object`, `find_object`, `get_override_context`;
* персистентный (дисковый) кэш — тёплый старт ускоряется до **85×**;
* CLI-флаги `--no-cache`, `--rebuild-cache`, `--cache-dir`.

**Поставка — один файл** `dist/mcp-1c-xml.mjs` (1,46 МБ).
`node_modules` не требуются: зависимости (`@modelcontextprotocol/sdk`, `zod`)
встроены в бандл бандером esbuild.

---

## Быстрый старт

Для запуска готовой поставки достаточно **Node.js ≥ 20** и одного файла:

```bash
node mcp-1c-xml.mjs --root <база> --extension <расширение>
```

### Кэш

Сервер кэширует результаты дорогих операций на диск (каталог `cache/` рядом
с сервером). Первый запуск собирает кэш лениво, последующие старты его
переиспользуют.

| Операция | Холодный старт | Тёплый старт |
|---|---|---|
| `list_metadata_objects` | 6 945 мс | **82 мс** |
| `list_metadata_objects(kind)` | 1 098 мс | **22 мс** |
| Обход дерева (19 303 объекта) | 6 371 мс | **73 мс** |

Проверка валидности кэша — **79 мс** (читается только `Configuration.xml`
и `meta.json`, обход дерева не выполняется).

**Инвалидация:** кэш пересобирается при изменении версии конфигурации,
режима совместимости, формата выгрузки или `mtime` файла `Configuration.xml`.

| Флаг | Действие |
|---|---|
| `--no-cache` | не читать и не писать кэш (поведение 1.0.0) |
| `--rebuild-cache` | игнорировать существующий кэш, собрать заново |
| `--cache-dir <path>` | переопределить каталог кэша |

> Правка отдельного `.bsl` **без** перевыгрузки конфигурации кэш не
> инвалидирует — осознанный компромисс ради скорости проверки (обход дерева
> занял бы 8,5 с и свёл бы выигрыш на нет).

### Сборка из исходников

```bash
npm install
node build.mjs        # single-file бандл + компиляция тестов
```

`build.mjs` создаёт:
* `dist/mcp-1c-xml.mjs` — бандл для поставки (1,46 МБ);
* `dist/__tests__/{smoke,metadata,help-bsp}.mjs`, `{e2e,edge}.cjs` —
  **самодостаточные** тесты, работают без `node_modules`;
* `dist/data/bsp-prefixes.json` — ресурс префиксов БСП (ищется рядом с бандлом);
* `dist/**/*.js` — компиляция `tsc` для разработки.

Подключение к MCP-клиенту:

```json
{
  "mcpServers": {
    "1c-ext": {
      "command": "node",
      "args": [
        "D:/DeepSeek/MCP/mcp-1c-xml/dist/mcp-1c-xml.mjs",
        "--root", "D:/DeepSeek/MCP/Конфигурация",
        "--extension", "D:/DeepSeek/MCP/ВКП_МаркировкаАстрон",
        "--extension", "D:/DeepSeek/MCP/ЭС_ВКП",
        "--extension", "D:/DeepSeek/MCP/EDiN_ЭДО"
      ]
    }
  }
}
```

> Для **DSH** формат другой — `cordis.patch.yml` с конструкцией `insert:`.
> См. [CONNECT.md](CONNECT.md).

### CLI

| Опция | Назначение |
|---|---|
| `--root <path>` | Корень основной конфигурации |
| `--extension <path>` | Корень расширения (можно повторять) |
| `--roots <p1,p2>` | Список путей; роли определяются автоматически |
| `--help`, `--version` | Справка / версия |

Переменная окружения `MCP_1C_CONFIG_ROOT` — альтернатива `--root`.

---

## Инструменты

### 1. `workspace_info`

Состав рабочего пространства: корни, роли, версии, назначение расширений,
префиксы имён, режим совместимости, **признак поддержки** и список поставщиков `.cf`.

```
вход:  {}
выход: { roots: [ { role, name, version, purpose, name_prefix,
                    on_support, parent_configurations[], support_note,
                    compatibility_mode, export_format, ... } ] }
```

### 2. `list_metadata_objects`

Навигация по объектам метаданных.

```
вход:  { root?, kind?, name_contains?, origin?, with_help_only?, limit?, offset? }
выход: { total, returned, items: [ { root, kind, name, file_path } ] }
```

`origin` — `borrowed` (заимствован из базы) или `own` (собственный объект расширения).
Определяется по `<ExtendedConfigurationObject>`, **не** по `ObjectBelonging`.

`with_help_only` (1.2.0) — оставить только объекты со встроенной справкой
(есть `<Объект>/Ext/Help.xml`). Индекс справки строится один раз и кэшируется.

### 3. `list_overrides` — **ядро**

Что расширение меняет в базовой конфигурации.

```
вход:  { extension?, method_name?, annotation?, resolve_base?, limit?, offset? }
выход: { base_root, per_extension, total, overrides: [ {
           annotation, method_name, ext_path, ext_line, ext_total_lines,
           base_path, base_line, base_total_lines, base_declaration,
           resolved, reason, behavior_note,
           object_kind, object_name, form_name } ] }
```

**Правило разрешения:** относительный путь расширения от его корня совпадает
с относительным путём базы. Проверено: **52/52** на реальных данных.

Метод **никогда не выбирается произвольно**: если путь не совпал или объявление
не найдено — `resolved: false` с причиной (`base_not_found`, `method_not_found`,
`base_root_missing`).

### 4. `read_module`

Текст модуля `.bsl` с нумерацией строк.

```
вход:  { root, path, from_line?, to_line?, around_line?, context_lines?, max_bytes? }
выход: { total_lines, from_line, to_line, content, truncated,
         next_call_hint, encoding, eol }
```

BOM срезается, CRLF нормализуется в LF. Для модулей > 1 МБ без диапазона
отдаётся начало и подсказка продолжения. Читаются только `.bsl`.

### 5. `search_code`

Поиск по коду: `substring` | `word` | `regex`.

```
вход:  { query, mode?, root?, path_prefix?, only_overrides?,
         case_sensitive?, context_lines?, limit?, offset? }
выход: { hits: [ { root, file_path, line, match_text,
                   context_before[], context_after[], is_override } ],
         total, scanned_files, truncated, stopped_early }
```

`only_overrides: true` сужает поиск до модулей расширений с переопределениями.

### 6. `list_procedures`

Оглавление модуля с аннотациями переопределения.

```
вход:  { root, path, include_annotations? }
выход: { total, incomplete, parse_note,
         procedures: [ { name, line, end_line, is_function, is_export,
                         compilation_directive, annotation,
                         annotation_target, parameters[] } ] }
```

Различает **аннотации переопределения** (`&Вместо`) и **директивы компиляции**
(`&НаКлиенте`, `&НаСервере`).

**Поле `incomplete`** — признак того, что оглавление может быть неполным
(модуль оборван, есть объявление без `КонецПроцедуры`). При `incomplete: true`
поле `parse_note` содержит пояснение.

---

### 7. `read_metadata_object`

Разобранное описание объекта метаданных из XML.

```
вход:  { root, path, include? }
       path: '<Kind>/<Имя>.xml' либо просто '<Имя>'
выход: { kind, name, synonym, origin, extended_object_uuid,
         attributes[], tabular_sections[] (с вложенными реквизитами),
         forms[], commands[], register_records[], counts }
```

Типы нормализованы: `СправочникСсылка.Номенклатура`, `Число(15,3)`,
`Строка(250)`. Если имя неоднозначно — ошибка `AMBIGUOUS_OBJECT`
со списком кандидатов.

---

### 8. `find_object`

Поиск объекта по имени, когда вид заранее неизвестен.

```
вход:  { name, exact?, roots?, kinds?, with_overrides?, limit? }
выход: { total, returned, scanned_kinds, truncated,
         items: [ { root, root_role, kind, name, file_path,
                    origin, has_overrides, override_count } ] }
```

Возвращает **все** вхождения: объект может быть и в базе, и в расширениях.
Быстрее, чем `list_metadata_objects` без `kind` (обходит каталоги видов,
а не всё дерево).

---

### 9. `get_override_context`

Всё о переопределении метода за один вызов.

```
вход:  { method_name, extension?, context_lines? }
выход: { method_name, found, points: [ {
           extension, annotation, method_name, behavior_note,
           object_kind, object_name, form_name,
           ext: { path, line, total_lines },
           base: { resolved, reason, path, line, total_lines, declaration },
           ext_code, base_code } ] }
```

Заменяет связку `list_overrides` + два `read_module`. При нескольких точках
возвращает **все**, не выбирая произвольно.

---

### 10. `read_help`

Встроенная справка объекта 1С — как текст, как HTML или как оглавление.

```
вход:  { root?, path, lang?, format?, section?, max_chars? }
       format: text (по умолчанию) | html | sections
       max_chars: 200…200 000, по умолчанию 20 000
выход: { root, path, address_kind, help_path, lang, lang_source,
         available_langs, format, title, sections: [строка],
         section?, section_items?, content, total_chars, returned_chars,
         truncated, links: [ { kind, raw, target?, resolved? } ], code, message? }
```

**Адреса:**

| Форма | Пример |
|---|---|
| объект | `Documents/РеализацияТоваровУслуг` |
| форма | `Documents/РеализацияТоваровУслуг/Forms/ФормаДокумента` |
| подсистема (в т.ч. вложенная) | `Subsystems/СтандартныеПодсистемы/Subsystems/Печать` |
| краткое имя | `РеализацияТоваровУслуг` (неоднозначное → `AMBIGUOUS`) |

**Раскладка справки** (проверено на всех 3 653 объектах выгрузки):
`<Объект>/Ext/Help.xml` — указатель (только `<Page>ru</Page>`),
`<Объект>/Ext/Help/ru.html` — текст. `<Объект>/Help.xml` не существует
ни у одного объекта.

`links[].kind`: `help` (ссылка на другой объект метаданных, `target` —
путь вида `Documents/Имя`, `resolved` — существует ли каталог), `anchor`,
`external`, `other`.

**Коды в ответе** (не исключения): `OK`, `HAS_NO_HELP` (объект есть,
справки нет — это норма, не ошибка), `HELP_LANG_NOT_FOUND`,
`SECTION_NOT_FOUND` (в `message` перечислены реальные заголовки).

---

### 11. `classify_bsp`

Чем является модуль по отношению к БСП, либо список подсистем БСП.

```
вход:  mode: classify | subsystems, root?, path?, search?, with_help_only?
```

**`mode: "classify"`** (по умолчанию):

```
выход: { mode: "classify", path, root, root_role, verdict, confidence,
         evidence: [ { rule, detail } ],
         bsp: { is_bsp_module, is_bsp_integration_point,
                bsp_subsystems_referenced, markers_found: [ { marker, count, lines } ] },
         bsp_version: null, bsp_version_source: "unavailable", bsp_version_note,
         module: { has_module, lines, module_files }, warnings }
```

`verdict`: `bsp_module`, `bsp_integration`, `bsp_subsystem`, `bsp_likely`,
`extension_override`, `extension_own`, `typical_or_unknown`.
Значения `typical` нет вовсе: **отсутствие маркеров ничего не доказывает** —
неизвестное честно называется `typical_or_unknown` с `confidence: "unknown"`.

`confidence`: `proven` (доказано правилом 1–2: путь переопределения или
префикс расширения) либо `unknown`.

**`mode: "subsystems"`** — подсистемы БСП в базе:

```
выход: { mode: "subsystems", root, total, present_total, with_dir_total,
         with_help_total, returned, items: [ { name, path, has_xml,
         has_dir, has_help, help_path } ] }
```

Проверено на выгрузке: **69** подсистем в `<ChildObjects>`, XML-файл есть
у всех 69, свой каталог — у 30, справка — у 24.

`bsp_version` всегда `null`: версия БСП хранится в данных информационной
базы и в XML-выгрузке отсутствует. В `bsp_version_note` указано, как её
получить в базе: `СтандартныеПодсистемыСервер.ВерсияБиблиотеки()`.

---

## Коды ошибок

| Код | Когда |
|---|---|
| `CONFIG_NOT_FOUND` | Путь не существует |
| `CONFIG_INVALID` | Нет `Configuration.xml` |
| `OBJECT_NOT_FOUND` | Объект/модуль/корень не найден |
| `AMBIGUOUS_ROOT` | Корень не указан, а их несколько |
| `AMBIGUOUS_OBJECT` | Имя объекта подходит нескольким видам |
| `NOT_AN_EXTENSION` | Инструмент расширения вызван для базы |
| `EXTENSION_INVALID` | Каталог не является расширением |
| `PATH_FORBIDDEN` | Попытка выйти за пределы корня |
| `INVALID_ARGUMENT` | Неверный вход (в т.ч. не-`.bsl` в `read_module`) |
| `AMBIGUOUS` | Краткое имя справки подходит нескольким объектам |
| `HELP_LANG_NOT_FOUND` | `Help.xml` есть, а файла нужного языка нет (ответ, не исключение) |
| `SECTION_NOT_FOUND` | Раздела нет в справке (ответ, не исключение) |

---

## Проверка работоспособности

```bash
npm run build              # собрать бандл и тесты

npm run test:smoke         # ядро, 52/52 переопределений
npm run test:metadata      # парсер XML, модули, процедуры
npm run test:help-bsp      # справка и БСП, 19 разделов (1.2.0)
npm run test:e2e           # через MCP-протокол, 13 групп
npm run test:edge          # краевые случаи, 27 проверок
npm run bench              # замер производительности
```

Все пять наборов при запуске на реальных данных дают
**«ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ»**.

Ожидаемые значения в тестах — **фактический замер** по выгрузке, а не цифры
из ТЗ. Там, где ТЗ расходится с данными, в тесте стоит комментарий
«ТЗ утверждает иначе» и проверяется факт.

**Важно про окружение.** Тесты `e2e` и `edge` запускают сервер дочерним
процессом. В ограниченном окружении (sandbox) это даёт `spawn EPERM` —
ограничение среды, **не** дефект сервера. В таком случае используйте
`test:smoke`: он проверяет ту же логику без вложенных процессов.

---

## Проверка готового бандла

Бандл самодостаточен — его можно проверить без `node_modules`:

```bash
node dist/mcp-1c-xml.mjs --version
node dist/mcp-1c-xml.mjs --help
```

---

## Производительность

Замерено на 4,74 ГБ / 75 342 файла (4 ядра, SSD, Windows 11):

| Операция | Время |
|---|---|
| `workspace_info` | 2–5 мс |
| `list_metadata_objects` (первый обход вида) | 350–970 мс |
| `list_metadata_objects` (из кэша) | **6–7 мс** |
| `list_overrides` (52 точки, с разрешением) | 350–1100 мс |
| `read_module` (диапазон 100 строк) | 30–50 мс |
| `read_module` (модуль 103 211 строк) | 200–390 мс |
| `search_code` (`only_overrides`) | 220–620 мс |
| `list_procedures` (модуль 17 728 строк) | 16–46 мс |
| `search_code` (вся база, `limit=50`) | 8–20 с |
| `read_help` (справка объекта) | 3–15 мс |
| `classify_bsp` (обычный модуль) | 10–60 мс |
| `classify_bsp` (модуль 103 211 строк) | 200–400 мс |
| `classify_bsp` (`mode=subsystems`, 69 подсистем) | ~50 мс |

**Оптимизации, давшие основной выигрыш:**

1. **Параллельный обход каталогов** — 12,2 с → 2,6 с на полном дереве.
2. **Обход только нужного вида** при указанном `kind` — 11,5 с → 0,6 с.
3. **Проверка роли до обхода дерева** в `only_overrides` — 46 с → 0,2 с
   (переопределения есть только в расширениях, базу сканировать не нужно).
4. **Кэш на время сессии** — данные read-only, поэтому обход выполняется один раз.

---

## Архитектура

```
src/
├── index.ts              MCP-сервер, 11 инструментов, CLI
├── core/
│   ├── workspace.ts      корни, роли, Configuration.xml, детект поддержки
│   ├── overrides.ts      сканер аннотаций + разрешение базового метода  [ядро]
│   ├── metadata.ts       парсер XML объектов (реквизиты, формы, движения, типы)
│   ├── modules.ts        чтение модулей с диапазоном, оглавление процедур
│   ├── search.ts         поиск по коду
│   ├── help.ts           адресация справки, Help.xml, html→text, ссылки  [1.2.0]
│   ├── htmlToText.ts     конвертер HTML справки в текст без зависимостей  [1.2.0]
│   ├── bsp.ts            классификация БСП, маркеры, подсистемы         [1.2.0]
│   ├── persist.ts        дисковый кэш (атомарная запись, версия формата)
│   ├── cache.ts          кэш дорогих операций
│   ├── findObject.ts     разрешение объекта по имени/пути
│   └── fsUtils.ts        потоковое чтение, безопасные пути, обход дерева
├── data/bsp-prefixes.json  префиксы модулей БСП (60)
├── shared/types.ts       типы, коды ошибок, семантика аннотаций
└── __tests__/            smoke, metadata, help-bsp, e2e, edge, bench
```

**Режим:** строго read-only. Ничего не пишется в корни.
`stdout` занят JSON-RPC, диагностика идёт в `stderr`.

---

## Ограничения

* **Не разбираются** `.cf` и `ParentConfigurations.bin` (бинарные, до 1,5 ГБ) —
  только обнаруживаются. Состояние поддержки не определяется
  (`support_state` не возвращается вовсе).
* **Не разбирается** `Ext/Template.xml` (до 114 МБ).
* Формат EDT (`.mdo`/`.md`) и выгрузка одним XML-файлом не поддерживаются.
* Расширение с базой **не сливается** в единое дерево.
* Индекса (SQLite) **нет** — вместо него кэш в памяти на время сессии.
  Пересборка при перезапуске: первый обход вида ~0,5 с.

---

## Известные особенности данных

Проверено на предоставленном наборе:

* **Формат выгрузки 2.20**, режимы совместимости различаются:
  база `Version8_3_27`, расширения `Version8_3_24` и `Version8_3_14`.
* **Layout: XML объекта всегда плоский** — `<Корень>/<Вид>/<Имя>.xml`.
  Схемы `<Вид>/<Имя>/<Имя>.xml` **не существует** (0 вложенных XML из 48 187).
* Каталог рядом с XML означает **наличие кода**, а не признак расширения.
* `<ChildObjects>` встречается **несколько раз** в одном XML; формы лежат
  в отдельном блоке после табличных частей.
* Модули — только отдельные `.bsl`, UTF-8 **с BOM**, переводы строк **CRLF**.
* Имена объектов имеют несогласованный регистр: `юи_`, `ЮИ_`, `юим`, `ЮИМ`.
* База на поддержке у **3 поставщиков**; `.cf` не читаются.
* **Справка:** `Help.xml` лежит в `<Объект>/Ext/Help.xml`, текст —
  в `<Объект>/Ext/Help/<язык>.html`. Проверено: 3 653 `Help.xml` и 3 653
  `ru.html` — ровно 1:1, у всех `<Page>ru</Page>`. В расширениях справки
  **нет вообще** (0 файлов в трёх расширениях).
* **Подсистемы:** XML подсистемы плоский (`Subsystems/Имя.xml`), вложенные
  лежат в `Subsystems/Родитель/Subsystems/Имя.xml`. В
  `Subsystems/СтандартныеПодсистемы/Subsystems/` — 69 XML, из них свой
  каталог есть у 30, справка — у 24.
