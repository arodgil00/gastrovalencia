import fs from 'node:fs';
import path from 'node:path';

const LOCALES_DIR = path.resolve('src/data/locales');
const CSV_PATH = path.resolve('valoraciones.csv');
const HEADERS = [
    'ID',
    'Nombre',
    'Zona',
    'Categoría',
    'Puntuación',
    'Destacado',
    'PrecioNivel',
    'Almuerzo',
    'Descripción'
];

// Escapa valores según estándar CSV (RFC 4180)
function escapeCsv(val) {
    if (val === null || val === undefined) return '';
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
}

// Parsea CSV respetando comillas, comas internas y saltos de línea
function parseCsv(content) {
    const clean = content.replace(/^\uFEFF/, '');
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < clean.length; i++) {
        const ch = clean[i];
        const next = clean[i + 1];

        if (inQuotes) {
            if (ch === '"' && next === '"') {
                field += '"';
                i++;
            } else if (ch === '"') {
                inQuotes = false;
            } else {
                field += ch;
            }
        } else {
            if (ch === '"') {
                inQuotes = true;
            } else if (ch === ',') {
                row.push(field);
                field = '';
            } else if (ch === '\n' || (ch === '\r' && next === '\n')) {
                if (ch === '\r') i++;
                row.push(field);
                if (row.some((cell) => cell.trim() !== '')) rows.push(row);
                row = [];
                field = '';
            } else {
                field += ch;
            }
        }
    }

    if (field.length > 0 || row.length > 0) {
        row.push(field);
        if (row.some((cell) => cell.trim() !== '')) rows.push(row);
    }

    if (rows.length < 2) return [];
    const headerRow = rows[0].map((h) => h.trim());

    return rows.slice(1).map((r) => {
        const obj = {};
        headerRow.forEach((h, idx) => {
            obj[h] = (r[idx] ?? '').trim();
        });
        return obj;
    });
}

function parseBool(val) {
    return ['true', '1', 'si', 'sí', 'x'].includes(String(val || '').toLowerCase().trim());
}

function exportar() {
    const files = fs.readdirSync(LOCALES_DIR).filter((f) => f.endsWith('.json')).sort();
    const lines = [HEADERS.join(',')];
    let total = 0;

    for (const file of files) {
        const fullPath = path.join(LOCALES_DIR, file);
        const items = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
        if (!Array.isArray(items)) continue;

        for (const item of items) {
            if (!item) continue;

            const nota = item.puntuacion ?? item.puntuacio ?? '';
            const isTop = Boolean(
                item.destacado === true ||
                item.destacado === 'true' ||
                item.sello === true ||
                item.top === true
            );
            const precioNivel = item.precioNivel ?? item.precio ?? '';
            const almuerzo =
                typeof item.almuerzo === 'boolean'
                    ? item.almuerzo
                        ? 'true'
                        : 'false'
                    : (item.almuerzo ?? '');

            const row = [
                item.id ?? '',
                item.nombre ?? '',
                item.zona ?? '',
                Array.isArray(item.categorias) ? item.categorias.join(' | ') : '',
                nota,
                isTop ? 'true' : 'false',
                precioNivel,
                almuerzo,
                item.descripcion ?? ''
            ];

            lines.push(row.map(escapeCsv).join(','));
            total++;
        }
    }

    fs.writeFileSync(CSV_PATH, '\uFEFF' + lines.join('\n') + '\n', 'utf8');
    console.log(`✅ Exportados ${total} locales a valoraciones.csv`);
}

function importar() {
    if (!fs.existsSync(CSV_PATH)) {
        console.error('❌ No existe valoraciones.csv en la raíz del proyecto.');
        process.exit(1);
    }

    const records = parseCsv(fs.readFileSync(CSV_PATH, 'utf8'));
    const files = fs.readdirSync(LOCALES_DIR).filter((f) => f.endsWith('.json')).sort();

    // Carga todos los JSON en memoria e indexa cada local por ID (y nombre como respaldo)
    const fileData = new Map();
    const indexById = new Map();
    const indexByName = new Map();

    for (const file of files) {
        const fullPath = path.join(LOCALES_DIR, file);
        const items = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
        if (!Array.isArray(items)) continue;

        fileData.set(file, { fullPath, items, changed: false });

        for (const item of items) {
            if (!item) continue;
            if (item.id !== undefined && item.id !== '') {
                indexById.set(String(item.id), { file, item });
            }
            if (item.nombre) {
                indexByName.set(item.nombre.trim().toLowerCase(), { file, item });
            }
        }
    }

    let localesModificados = 0;

    for (const row of records) {
        const idKey = (row['ID'] || '').trim();
        const nameKey = (row['Nombre'] || '').trim().toLowerCase();
        const entry = (idKey && indexById.get(idKey)) || (nameKey && indexByName.get(nameKey));

        if (!entry) {
            console.warn(`⚠️ Local no encontrado en los JSON: ${row['ID'] || row['Nombre']}`);
            continue;
        }

        const { file, item } = entry;
        const meta = fileData.get(file);
        let itemChanged = false;

        // 1. Nombre
        if (row['Nombre'] !== undefined && row['Nombre'] !== '' && row['Nombre'] !== item.nombre) {
            item.nombre = row['Nombre'];
            itemChanged = true;
        }

        // 2. Zona
        if (row['Zona'] !== undefined && row['Zona'] !== (item.zona ?? '')) {
            item.zona = row['Zona'];
            itemChanged = true;
        }

        // 3. Categoría (separadas por |)
        if (row['Categoría'] !== undefined) {
            const nuevasCats = row['Categoría']
                .split('|')
                .map((c) => c.trim())
                .filter(Boolean);
            const catsActuales = Array.isArray(item.categorias) ? item.categorias : [];
            if (JSON.stringify(nuevasCats) !== JSON.stringify(catsActuales)) {
                item.categorias = nuevasCats;
                itemChanged = true;
            }
        }

        // 4. Puntuación (vacío = pendiente de visitar -> null)
        const rawNota = (row['Puntuación'] || '').replace(',', '.').trim();
        const parsedNota = rawNota === '' ? null : parseFloat(rawNota);
        const nuevaNota = parsedNota !== null && !Number.isNaN(parsedNota) ? parsedNota : null;
        const notaActual = item.puntuacion ?? item.puntuacio ?? null;

        if (nuevaNota !== notaActual) {
            item.puntuacion = nuevaNota;
            if ('puntuacio' in item) delete item.puntuacio;
            itemChanged = true;
        }

        // 5. Destacado (Spot Top)
        const nuevoTop = parseBool(row['Destacado']);
        const topActual = Boolean(
            item.destacado === true ||
            item.destacado === 'true' ||
            item.sello === true ||
            item.top === true
        );

        if (nuevoTop !== topActual) {
            item.destacado = nuevoTop;
            if ('sello' in item) delete item.sello;
            if ('top' in item) delete item.top;
            itemChanged = true;
        }

        // 6. PrecioNivel
        if (row['PrecioNivel'] !== undefined) {
            const rawPrecio = row['PrecioNivel'].trim();
            const nuevoPrecio =
                rawPrecio === ''
                    ? undefined
                    : !Number.isNaN(Number(rawPrecio))
                      ? Number(rawPrecio)
                      : rawPrecio;
            if (nuevoPrecio !== item.precioNivel) {
                if (nuevoPrecio === undefined) {
                    delete item.precioNivel;
                } else {
                    item.precioNivel = nuevoPrecio;
                }
                itemChanged = true;
            }
        }

        // 7. Almuerzo
        if (row['Almuerzo'] !== undefined) {
            const rawAlm = row['Almuerzo'].trim();
            let nuevoAlm;
            if (rawAlm === '') {
                nuevoAlm = undefined;
            } else if (['true', 'false', '1', '0', 'si', 'sí', 'no'].includes(rawAlm.toLowerCase())) {
                nuevoAlm = parseBool(rawAlm);
            } else {
                nuevoAlm = rawAlm;
            }

            if (nuevoAlm !== item.almuerzo) {
                if (nuevoAlm === undefined) {
                    delete item.almuerzo;
                } else {
                    item.almuerzo = nuevoAlm;
                }
                itemChanged = true;
            }
        }

        // 8. Descripción
        if (row['Descripción'] !== undefined && row['Descripción'] !== (item.descripcion ?? '')) {
            item.descripcion = row['Descripción'];
            itemChanged = true;
        }

        if (itemChanged) {
            meta.changed = true;
            localesModificados++;
        }
    }

    const formatJson = (data) =>
        JSON.stringify(data, null, 2).replace(
            /\[\n\s+([^\[\]\{\}]+?)\n\s+\]/g,
            (_, inner) => `[${inner.replace(/\s*\n\s*/g, ' ')}]`
        ) + '\n';

    for (const [file, meta] of fileData.entries()) {
        fs.writeFileSync(meta.fullPath, formatJson(meta.items), 'utf8');
        if (meta.changed) {
            console.log(`💾 Actualizado: src/data/locales/${file}`);
        }
    }

    console.log(`✅ Importación completada (${localesModificados} locales actualizados).`);
}

const cmd = process.argv[2];
if (cmd === 'export') {
    exportar();
} else if (cmd === 'import') {
    importar();
} else {
    console.log('Uso: node scripts/notas.mjs [export | import]');
}