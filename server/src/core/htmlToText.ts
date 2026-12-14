/**
 * Конвертер «грязного» HTML справки 1С в текст/Markdown-подобное представление.
 *
 * Требования: ТЗ-справка-и-БСП §3.5.
 *
 * Ключевые свойства реализации:
 *   - ОДИН линейный проход по строке (без рекурсивных/вложенных квантификаторов),
 *     поэтому файл со строкой в 62 807 символов обрабатывается за O(n);
 *   - теги читаются посимвольно, а не регуляркой `<[^>]*>` на весь текст,
 *     потому что в данных встречается обрезанный тег `<ut>` (см. §6.5);
 *   - неизвестные теги не «съедаются» вместе с текстом, а снимаются,
 *     а их имена собираются в статистику (для §6.5).
 *
 * ИНВАРИАНТ: функция никогда не бросает исключений на мусорном входе.
 */

/** Теги, которые удаляются вместе с содержимым. */
const DROP_WITH_CONTENT = new Set(['script', 'style', 'head', 'title', 'noscript']);

/** Теги, которые удаляются, но содержимое сохраняется. */
const VOID_DROP = new Set([
  'link',
  'meta',
  'html',
  'body',
  'img',
  'hr',
  'input',
  'col',
  'colgroup',
  'map',
  'area',
]);

/** Заголовки: уровень → префикс. */
const HEADINGS: Record<string, string> = {
  h1: '#',
  h2: '##',
  h3: '###',
  h4: '####',
  h5: '#####',
  h6: '######',
};

/** Блочные теги — перевод строки до и после. */
const BLOCK = new Set([
  'p',
  'div',
  'ul',
  'ol',
  'table',
  'tr',
  'blockquote',
  'dl',
  'dt',
  'dd',
  'pre',
  'center',
  'tbody',
  'form',
  'section',
  'article',
  'header',
  'footer',
  'menu',
]);

/** Строчные теги, которые просто снимаются. */
const INLINE_DROP = new Set([
  'span',
  'font',
  'tt',
  'u',
  'sub',
  'sup',
  'code',
  'nobr',
  'cut',
  'ut',
  'small',
  'big',
  'var',
  's',
  'strike',
  'del',
  'ins',
  'abbr',
  'cite',
  'label',
  'address',
  'q',
]);

/**
 * Именованные HTML-сущности.
 *
 * Взят минимально достаточный набор; числовые (`&#123;`) раскрываются
 * отдельно. Неизвестные сущности оставляются как есть — лучше показать
 * `&weird;`, чем потерять текст.
 */
const ENTITIES: Record<string, string> = {
  nbsp: '\u00a0',
  laquo: '«',
  raquo: '»',
  mdash: '—',
  ndash: '–',
  quot: '"',
  amp: '&',
  lt: '<',
  gt: '>',
  apos: "'",
  copy: '©',
  reg: '®',
  trade: '™',
  hellip: '…',
  bull: '•',
  middot: '·',
  deg: '°',
  plusmn: '±',
  times: '×',
  divide: '÷',
  euro: '€',
  pound: '£',
  yen: '¥',
  sect: '§',
  para: '¶',
  dagger: '†',
  permil: '‰',
  larr: '←',
  rarr: '→',
  uarr: '↑',
  darr: '↓',
  ne: '≠',
  le: '≤',
  ge: '≥',
  shy: '\u00ad',
  thinsp: '\u2009',
  ensp: '\u2002',
  emsp: '\u2003',
  rsquo: '\u2019',
  lsquo: '\u2018',
  ldquo: '\u201c',
  rdquo: '\u201d',
};

/** Раскрывает HTML-сущности. */
export function decodeEntities(text: string): string {
  if (!text.includes('&')) return text;
  return text.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]{1,31});/g, (whole, body: string) => {
    if (body[0] === '#') {
      const hex = body[1] === 'x' || body[1] === 'X';
      const code = parseInt(hex ? body.slice(2) : body.slice(1), hex ? 16 : 10);
      if (!Number.isFinite(code) || code <= 0 || code > 0x10ffff) return whole;
      // Суррогаты и не-символы отбрасываем.
      if (code >= 0xd800 && code <= 0xdfff) return whole;
      try {
        return String.fromCodePoint(code);
      } catch {
        return whole;
      }
    }
    return ENTITIES[body] ?? whole;
  });
}

export interface Heading {
  /** Уровень 1…6. */
  level: number;
  /** Текст заголовка без разметки. */
  text: string;
  /** Смещение в итоговом тексте (в символах). */
  start: number;
}

export interface ConvertResult {
  /** Очищенный текст. */
  text: string;
  /** Заголовки в порядке появления. */
  headings: Heading[];
  /** Ссылки, встретившиеся в тексте (в порядке появления, с дублями). */
  hrefs: string[];
  /** Теги, которые встречались, но не обрабатываются особыми правилами. */
  unknownTags: string[];
}

/**
 * Маркер начала заголовка внутри собранного текста.
 *
 * Проблема: префикс `###` нужен ПЕРЕД текстом заголовка, но текст становится
 * известен только при закрывающем теге. Собирать хвост «назад» — хрупко
 * (приходится угадывать, где начался заголовок при вложенности).
 *
 * Решение: вставляем в поток служебный символ-маркер (U+0001), который
 * не встречается в HTML-справке, и на этапе финализации заменяем
 * `\u0001<level>` → `\n\n<префикс> `. Так смещения считаются один раз,
 * после нормализации, и код остаётся линейным.
 */
const HEADING_MARK = '\u0001';

/** Маркер пункта списка, для которого ещё не было текста. */
const LI_PENDING = '\u0002';

/** Состояние сборки текста. */
class Builder {
  private parts: string[] = [];
  private length = 0;
  /** Сколько переводов строки накопилось «в ожидании». */
  private pendingNewlines = 0;
  /** Не выводить перевод строки, если текст ещё пуст. */
  private started = false;

  /** Заголовки в порядке открытия: уровень + позиция. */
  private headingStack: Array<{ level: number; from: number }> = [];
  /** Позиции (в собранном тексте) объявленных заголовков. */
  private headingMarks: Array<{ level: number; pos: number }> = [];
  /** Невидимые для пользователя служебные части (маркеры) не считаем длиной? */
  readonly hrefs: string[] = [];

  get pos(): number {
    return this.length + this.pendingNewlines;
  }

  newline(count = 1): void {
    this.pendingNewlines = Math.max(this.pendingNewlines, count);
  }

  /** Служебный символ: не сдвигает видимую длину, но есть в потоке. */
  private marker(ch: string): void {
    this.flushNewlines();
    this.parts.push(ch);
    this.started = true;
  }

  text(value: string): void {
    if (value === '') return;
    // Текст после маркера пункта закрывает его: `- ` станет реальным.
    this.flushNewlines();
    this.parts.push(value);
    this.length += value.length;
    this.started = true;
  }

  private flushNewlines(): void {
    if (this.pendingNewlines === 0) return;
    if (!this.started) {
      this.pendingNewlines = 0;
      return;
    }
    const nl = '\n'.repeat(this.pendingNewlines);
    this.parts.push(nl);
    this.length += nl.length;
    this.pendingNewlines = 0;
  }

  /** Пункт списка: `- ` выводится только если за ним будет текст. */
  listItem(): void {
    // Один перевод строки, а не два: закрывающий </li> намеренно
    // игнорируется, поэтому следующий <li> начинает новую строку списка.
    this.newline(1);
    this.marker(LI_PENDING);
  }

  openHeading(level: number): void {
    this.newline(2);
    this.headingStack.push({ level, from: this.pos });
    // Маркер пишем сразу: префикс сформируется при финализации.
    this.marker(HEADING_MARK + level);
    this.headingMarks.push({ level, pos: -1 });
  }

  closeHeading(level: number): void {
    // Ищем незакрытый заголовок такого уровня (порядок тегов не гарантирован).
    let idx = -1;
    for (let i = this.headingStack.length - 1; i >= 0; i--) {
      const entry = this.headingStack[i];
      if (entry && entry.level === level) {
        idx = i;
        break;
      }
    }
    if (idx < 0) return;
    this.headingStack.length = idx;
    this.newline(2);
  }

  finish(): { text: string; headings: Heading[] } {
    this.flushNewlines();
    let out = this.parts.join('');

    // Пустые пункты списка (`<li>` без текста) — убираем вместе с маркером.
    out = out.replace(new RegExp(`${LI_PENDING}(?=\\s*(?:\\n|$))`, 'g'), '');
    out = out.split(LI_PENDING).join('- ');

    // Заголовки: `\u0001<level>` → `\n\n<префикс> `.
    out = out.replace(
      new RegExp(`${HEADING_MARK}([1-6])`, 'g'),
      (_m, lv: string) => `\n\n${'#'.repeat(Number(lv))} `,
    );

    // Схлопываем 3+ переводов строки в 2 (§3.5 п.10).
    out = out.replace(/\n{3,}/g, '\n\n');
    // Убираем хвостовые пробелы на строках и висячие `- ` без текста.
    out = out.replace(/[ \t\u00a0]+$/gm, '');
    // Обрезаем пробелы по краям, сохраняя переводы строки внутри.
    out = out.trim();

    // Теперь смещения заголовков известны точно.
    const headings: Heading[] = [];
    const re = /^(#{1,6}) (.+)$/gm;
    let m: RegExpExecArray | null;
    while ((m = re.exec(out)) !== null) {
      headings.push({
        level: (m[1] as string).length,
        text: (m[2] as string).trim(),
        start: m.index,
      });
    }

    return { text: out, headings };
  }
}

/** Схлопывает пробельные символы (кроме перевода строки) в один пробел. */
function collapseSpaces(s: string): string {
  return s.replace(/[ \t\u00a0]+/g, ' ');
}

/** Извлекает значение атрибута из строки атрибутов тега. */
function attr(attrs: string, name: string): string | null {
  // Ограниченный по длине шаблон: значения атрибутов короткие.
  const re = new RegExp(
    `(?:^|\\s)${name}\\s*=\\s*(?:"([^"]{0,4096})"|'([^']{0,4096})'|([^\\s"'>]{1,4096}))`,
    'i',
  );
  const m = re.exec(attrs);
  if (!m) return null;
  return m[1] ?? m[2] ?? m[3] ?? null;
}

/**
 * Ищет закрывающий тег, начиная с позиции from.
 * Возвращает {start, end} — позиции тега в исходной строке, либо null.
 */
function findClose(html: string, tag: string, from: number): { start: number; end: number } | null {
  const needle = `</${tag}`;
  let i = from;
  const lower = html.toLowerCase();
  while (i < html.length) {
    const at = lower.indexOf(needle, i);
    if (at < 0) return null;
    // После имени тега должен идти '>' или пробел.
    const after = html[at + needle.length];
    if (after === '>' || after === ' ' || after === '\t' || after === '\n' || after === '\r') {
      const gt = html.indexOf('>', at);
      if (gt < 0) return null;
      return { start: at, end: gt + 1 };
    }
    i = at + needle.length;
  }
  return null;
}

export interface ConvertOptions {
  /** Сохранять выделение `<b>/<strong>` как `**`, `<i>/<em>` как `*`. */
  keepEmphasis?: boolean;
}

/**
 * Преобразует HTML в текст.
 *
 * Соответствие правилам ТЗ §3.5:
 *   1) head/script/style/link/meta удаляются      — DROP_WITH_CONTENT, VOID_DROP
 *   2) h1…h6 → `#`…`######`                        — HEADINGS
 *   3) br → перевод строки
 *   4) p/div/ul/ol → перевод строки до и после     — BLOCK
 *   5) li → префикс `- `
 *   6) b/strong/i/em → `**`/`*`
 *   7) a name=... удаляется
 *   8) a href=... → текст + ссылка в список
 *   9) сущности раскрываются                       — decodeEntities
 *  10) 3+ переводов строки → 2                     — Builder.finish
 *  11) без катастрофического бэктрекинга           — линейный скан
 */
export function htmlToText(html: string, options: ConvertOptions = {}): ConvertResult {
  const keepEmphasis = options.keepEmphasis ?? true;
  const b = new Builder();
  const unknown = new Set<string>();

  let i = 0;
  const n = html.length;

  while (i < n) {
    const lt = html.indexOf('<', i);
    if (lt < 0) {
      b.text(decodeEntities(html.slice(i)));
      break;
    }

    // Текст до тега.
    if (lt > i) b.text(decodeEntities(html.slice(i, lt)));

    // Комментарии и DOCTYPE/CDATA — пропускаем.
    if (html.startsWith('<!--', lt)) {
      const end = html.indexOf('-->', lt + 4);
      i = end < 0 ? n : end + 3;
      continue;
    }
    if (html.startsWith('<!', lt)) {
      const end = html.indexOf('>', lt + 2);
      i = end < 0 ? n : end + 1;
      continue;
    }
    if (html.startsWith('<?', lt)) {
      const end = html.indexOf('>', lt + 2);
      i = end < 0 ? n : end + 1;
      continue;
    }

    const gt = html.indexOf('>', lt + 1);
    if (gt < 0) {
      // Незакрытый `<` в конце — считаем обычным текстом.
      b.text(decodeEntities(html.slice(lt)));
      break;
    }

    const raw = html.slice(lt + 1, gt);
    i = gt + 1;

    const isClose = raw.startsWith('/');
    const body = isClose ? raw.slice(1) : raw;

    // Имя тега: буквы/цифры. `<ut>` в данных — обрезанный `<cut>`,
    // встретится как обычный неизвестный тег и будет снят.
    const nameMatch = /^([a-zA-Z][a-zA-Z0-9]*)/.exec(body);
    if (!nameMatch) {
      // Мусор `<...>` (например `<3`) — оставляем текстом, не теряем.
      b.text(decodeEntities(`<${raw}>`));
      continue;
    }
    const tag = (nameMatch[1] as string).toLowerCase();
    const attrs = body.slice(nameMatch[1] !== undefined ? nameMatch[1].length : 0);

    // --- блоки с удалением содержимого целиком ---
    if (DROP_WITH_CONTENT.has(tag)) {
      if (!isClose) {
        const close = findClose(html, tag, i);
        if (close) {
          i = close.end;
        }
      }
      continue;
    }

    // --- заголовки ---
    const level = HEADINGS[tag] ? Number(tag.slice(1)) : 0;
    if (level > 0) {
      if (isClose) {
        b.closeHeading(level);
      } else {
        b.openHeading(level);
      }
      continue;
    }

    // --- br ---
    if (tag === 'br') {
      b.newline(1);
      continue;
    }

    // --- li ---
    if (tag === 'li') {
      // Закрывающий </li> игнорируем: перевод строки даст следующий <li>
      // или блок, иначе получим лишнюю пустую строку после каждого пункта.
      if (!isClose) b.listItem();
      continue;
    }

    // --- ссылки ---
    if (tag === 'a') {
      if (isClose) continue;
      const href = attr(attrs, 'href');
      if (href) b.hrefs.push(href);
      // <a name="..."> — якорь без смысловой нагрузки, просто снимаем.
      continue;
    }

    // --- выделение ---
    if (tag === 'b' || tag === 'strong') {
      if (keepEmphasis) b.text('**');
      continue;
    }
    if (tag === 'i' || tag === 'em') {
      if (keepEmphasis) b.text('*');
      continue;
    }

    // --- блочные ---
    if (BLOCK.has(tag)) {
      b.newline(2);
      continue;
    }

    // --- просто снимаемые ---
    if (VOID_DROP.has(tag) || INLINE_DROP.has(tag)) {
      // Картинка — это иконка-индикатор в тексте. Её имя полезно,
      // но чаще бесполезно, поэтому только собираем в ссылки.
      if (tag === 'img' && !isClose) {
        const src = attr(attrs, 'src');
        if (src) b.hrefs.push(src);
      }
      continue;
    }
    if (tag === 'td' || tag === 'th') {
      b.text(' ');
      continue;
    }

    // Неизвестный тег: запоминаем для статистики и снимаем.
    if (!isClose) unknown.add(tag);
  }

  const { text, headings } = b.finish();

  return {
    text,
    headings,
    hrefs: b.hrefs,
    unknownTags: [...unknown].sort(),
  };
}

/** Извлекает заголовок `<h1>` — отдельно, для поля `title`. */
export function extractTitle(text: string): string | null {
  const m = /^# (.+)$/m.exec(text);
  return m && m[1] !== undefined ? m[1].trim() : null;
}

/**
 * Возвращает список заголовков (только текст) — для поля `sections`.
 * Заголовок первого уровня (название объекта) в разделы не включается.
 */
export function sectionTitles(headings: readonly Heading[]): string[] {
  const out: string[] = [];
  let seenH1 = false;
  for (const h of headings) {
    if (h.level === 1 && !seenH1) {
      seenH1 = true;
      continue;
    }
    out.push(h.text);
  }
  return out;
}

export interface SectionResult {
  /** Текст раздела без строки заголовка. */
  content: string;
  /** Фактический заголовок (может отличаться регистром от запроса). */
  title: string;
  level: number;
  /** Заголовки, которые есть в документе (для SECTION_NOT_FOUND). */
  available: string[];
}

/**
 * Выделяет раздел по заголовку (ТЗ §3.6).
 *
 * Сопоставление: регистронезависимое, допускает частичное совпадение
 * (запрос — подстрока заголовка). Раздел тянется до следующего заголовка
 * того же или более высокого уровня.
 */
export function extractSection(
  text: string,
  headings: readonly Heading[],
  query: string,
): SectionResult | null {
  const needle = query.trim().toLowerCase();
  const available = sectionTitles(headings);

  if (needle === '') return null;

  // Точное совпадение приоритетнее частичного.
  let hit = headings.find((h) => h.text.trim().toLowerCase() === needle);
  if (!hit) hit = headings.find((h) => h.text.toLowerCase().includes(needle));
  if (!hit) return null;

  const bodyStart = text.indexOf('\n', hit.start);
  const from = bodyStart < 0 ? text.length : bodyStart + 1;

  // Следующий заголовок того же или более высокого уровня.
  let to = text.length;
  for (const h of headings) {
    if (h.start <= hit.start) continue;
    if (h.level <= hit.level) {
      to = h.start;
      break;
    }
  }

  return {
    content: text.slice(from, to).trim(),
    title: hit.text,
    level: hit.level,
    available,
  };
}
