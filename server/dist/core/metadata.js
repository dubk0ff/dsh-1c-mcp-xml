/**
 * Парсер метаданных объекта из XML.
 *
 * Извлекает свойства, реквизиты, табличные части, формы, команды.
 * Нормализует типы реквизитов в читаемую строку.
 *
 * Требования: MCP-server-functions.md §3.2, §3.3.
 * Layout: XML объекта ВСЕГДА лежит плоско — <Корень>/<Вид>/<Имя>.xml (TZ v3.1 §1.5).
 */
import { readFile } from 'node:fs/promises';
import * as path from 'node:path';
import { xmlSynonym, xmlTag } from './workspace.js';
import { collectFiles } from './fsUtils.js';
/** Нормализует <Type> реквизита в читаемую строку. */
export function normalizeType(typeBlock) {
    const parts = [];
    const typeRe = /<v8:Type>([^<]+)<\/v8:Type>/g;
    let m;
    while ((m = typeRe.exec(typeBlock)) !== null) {
        const raw = (m[1] ?? '').trim();
        if (raw === '')
            continue;
        // Определяемый тип / ссылочный: cfg:CatalogRef.Номенклатура → СправочникСсылка.Номенклатура
        const refMatch = /^cfg:([A-Za-z]+)\.(.+)$/.exec(raw);
        if (refMatch) {
            parts.push(normalizeRefType(refMatch[1] ?? '', refMatch[2] ?? ''));
            continue;
        }
        if (raw === 'xs:string') {
            parts.push(withQualifiers('Строка', typeBlock, 'v8:StringQualifiers', 'v8:Length'));
        }
        else if (raw === 'xs:decimal') {
            // В выгрузке 1С точность дробной части называется v8:FractionDigits
            // (не v8:Scale). Принимаем оба написания для совместимости.
            const digits = qualifier(typeBlock, 'v8:NumberQualifiers', 'v8:Digits');
            const fraction = qualifier(typeBlock, 'v8:NumberQualifiers', 'v8:FractionDigits') ??
                qualifier(typeBlock, 'v8:NumberQualifiers', 'v8:Scale');
            parts.push(digits !== null || fraction !== null
                ? `Число(${digits ?? '?'},${fraction ?? '?'})`
                : 'Число');
        }
        else if (raw === 'xs:boolean') {
            parts.push('Булево');
        }
        else if (raw === 'xs:dateTime') {
            parts.push('Дата');
        }
        else if (raw === 'v8:ValueStorage') {
            parts.push('ХранилищеЗначения');
        }
        else if (raw.startsWith('v8:')) {
            parts.push(raw.slice(3));
        }
        else {
            parts.push(raw);
        }
    }
    const uniq = [...new Set(parts)];
    return uniq.length > 0 ? uniq.join(', ') : null;
}
function qualifier(block, group, tag) {
    const g = new RegExp(`<${group}>([\\s\\S]*?)</${group}>`).exec(block);
    if (!g || g[1] === undefined)
        return null;
    return xmlTag(g[1], tag);
}
function withQualifiers(base, block, group, tag) {
    const len = qualifier(block, group, tag);
    return len !== null ? `${base}(${len})` : base;
}
/** Преобразует имя типа 1С в русское читаемое представление. */
function normalizeRefType(prefix, name) {
    const map = {
        CatalogRef: 'СправочникСсылка',
        DocumentRef: 'ДокументСсылка',
        EnumRef: 'ПеречислениеСсылка',
        ChartOfAccountsRef: 'ПланСчетовСсылка',
        ChartOfCharacteristicTypesRef: 'ПланВидовХарактеристикСсылка',
        ExchangePlanRef: 'ПланОбменаСсылка',
        BusinessProcessRef: 'БизнесПроцессСсылка',
        TaskRef: 'ЗадачаСсылка',
        InformationRegisterRef: 'РегистрСведенийСсылка',
        AccumulationRegisterRef: 'РегистрНакопленияСсылка',
        DefinedType: 'ОпределяемыйТип',
    };
    return `${map[prefix] ?? prefix}.${name}`;
}
/** Извлекает все блоки <Attribute ...>...</Attribute> указанного уровня. */
function extractElements(xml, tag) {
    const out = [];
    const re = new RegExp(`<${tag}\\s[^>]*>([\\s\\S]*?)</${tag}>`, 'g');
    let m;
    while ((m = re.exec(xml)) !== null)
        out.push(m[1] ?? '');
    return out;
}
function attributeFrom(block, ownerKind, tabular) {
    const props = xmlTag(block, 'Properties') ?? block;
    const name = xmlTag(props, 'Name');
    if (!name)
        return null;
    const typeBlock = xmlTag(props, 'Type') ?? '';
    return {
        owner_kind: ownerKind,
        tabular_name: tabular,
        name,
        type_repr: typeBlock ? normalizeType(typeBlock) : null,
        synonym: xmlSynonym(props),
    };
}
/** Разбирает XML одного объекта метаданных. */
export function parseMetadataObject(xml, kind, relPath, rootId, rootRole) {
    // Properties корневого объекта — первый блок Properties верхнего уровня.
    const rootPropsMatch = /<Properties>([\s\S]*?)<\/Properties>/.exec(xml);
    const rootProps = rootPropsMatch?.[1] ?? '';
    const name = xmlTag(rootProps, 'Name') ?? path.basename(relPath, '.xml');
    const extendedUuid = xmlTag(rootProps, 'ExtendedConfigurationObject');
    const belonging = xmlTag(rootProps, 'ObjectBelonging');
    // Признак заимствования — ExtendedConfigurationObject, НЕ ObjectBelonging
    // (проверено: ObjectBelonging=Adopted встречается и у собственных объектов).
    const origin = rootRole === 'extension' ? (extendedUuid ? 'borrowed' : 'own') : null;
    // --- Реквизиты верхнего уровня ---
    const attributes = [];
    for (const block of extractElements(xml, 'Attribute')) {
        const a = attributeFrom(block, 'Attribute', null);
        if (a)
            attributes.push(a);
    }
    for (const block of extractElements(xml, 'Dimension')) {
        const a = attributeFrom(block, 'Dimension', null);
        if (a)
            attributes.push(a);
    }
    for (const block of extractElements(xml, 'Resource')) {
        const a = attributeFrom(block, 'Resource', null);
        if (a)
            attributes.push(a);
    }
    // --- Табличные части и их реквизиты ---
    const tabular_sections = [];
    const tsRe = /<TabularSection\s[^>]*>([\s\S]*?)<\/TabularSection>/g;
    let ts;
    while ((ts = tsRe.exec(xml)) !== null) {
        const block = ts[1] ?? '';
        const propsMatch = /<Properties>([\s\S]*?)<\/Properties>/.exec(block);
        const props = propsMatch?.[1] ?? '';
        const tsName = xmlTag(props, 'Name');
        if (!tsName)
            continue;
        const tsAttrs = [];
        for (const aBlock of extractElements(block, 'Attribute')) {
            const a = attributeFrom(aBlock, 'Attribute', tsName);
            if (a)
                tsAttrs.push(a);
        }
        tabular_sections.push({
            name: tsName,
            synonym: xmlSynonym(props),
            attributes: tsAttrs,
        });
    }
    // --- Формы и команды ---
    // ВАЖНО: <ChildObjects> встречается НЕСКОЛЬКО раз — по одному на группу
    // (реквизиты, табличные части, формы, команды, макеты). При этом блоки
    // вложенных TabularSection содержат СВОИ <ChildObjects>, которые нужно
    // исключить. Поэтому вырезаем все <TabularSection>…</TabularSection>
    // и ищем формы в оставшемся тексте.
    const withoutTabular = xml.replace(/<TabularSection\s[^>]*>[\s\S]*?<\/TabularSection>/g, '');
    const forms = [];
    const commands = [];
    const formRe = /<Form>([^<]+)<\/Form>/g;
    let f;
    while ((f = formRe.exec(withoutTabular)) !== null) {
        const formName = (f[1] ?? '').trim();
        if (formName)
            forms.push({ name: formName, has_module: false });
    }
    const cmdRe = /<Command>([^<]+)<\/Command>/g;
    let c;
    while ((c = cmdRe.exec(withoutTabular)) !== null) {
        const cmd = (c[1] ?? '').trim();
        if (cmd)
            commands.push(cmd);
    }
    // --- Движения документа ---
    const register_records = [];
    const rr = /<RegisterRecords>([\s\S]*?)<\/RegisterRecords>/.exec(xml);
    if (rr?.[1]) {
        const re = /<xr:Item[^>]*>([^<]+)<\/xr:Item>/g;
        let i;
        while ((i = re.exec(rr[1])) !== null) {
            const v = (i[1] ?? '').trim();
            if (v)
                register_records.push(v);
        }
    }
    return {
        root: rootId,
        root_role: rootRole,
        kind,
        name,
        synonym: xmlSynonym(rootProps),
        origin,
        extended_object_uuid: extendedUuid,
        file_path: relPath,
        module_count: 0,
        form_count: forms.length,
        attributes,
        tabular_sections,
        forms,
        commands,
        register_records,
        vendor_guess: guessVendor(name),
    };
}
/** Гипотеза о разработчике по префиксу имени объекта. */
export function guessVendor(name) {
    const known = ['ВКП_', 'ЮИ_', 'ЮИМ_', 'юим', 'ЭС_', 'EDiN_'];
    for (const p of known) {
        if (name.startsWith(p))
            return p;
    }
    return null;
}
/** Загружает и разбирает один объект по относительному пути. */
export async function loadObject(root, kind, relPath, cache) {
    const key = `${root.root_id}\u0000${relPath}`;
    const cached = cache.get(key);
    if (cached)
        return cached;
    let xml;
    try {
        xml = await readFile(path.join(root.path, relPath.split('/').join(path.sep)), 'utf8');
    }
    catch {
        return null;
    }
    const obj = parseMetadataObject(xml, kind, relPath, root.root_id, root.role);
    cache.set(key, obj);
    return obj;
}
/**
 * Перечисляет объекты корня по XML-файлам.
 * XML объекта лежит ПЛОСКО: <Корень>/<Вид>/<Имя>.xml — вложенных схем нет.
 */
export async function listObjectFiles(root) {
    const all = await collectFiles(root.path, '.xml');
    const out = [];
    for (const rel of all) {
        const parts = rel.split('/');
        // Нужно ровно 2 сегмента: <Вид>/<Имя>.xml. Глубже — служебные файлы.
        if (parts.length !== 2)
            continue;
        const [kind, file] = parts;
        if (kind === 'Ext')
            continue;
        const name = file.replace(/\.xml$/i, '');
        if (name === 'Configuration' || name === 'ConfigDumpInfo')
            continue;
        out.push({ kind, name, relPath: rel });
    }
    return out;
}
//# sourceMappingURL=metadata.js.map