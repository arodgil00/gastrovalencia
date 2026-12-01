import fs from 'node:fs/promises';
import path from 'node:path';

const LOCALES_DIR = path.resolve('src/data/locales');
const PAUSA_MS = 180; // Pausa breve entre peticiones para evitar bloqueos

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function traducirTexto(texto, idiomaDestino) {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=es&tl=${idiomaDestino}&dt=t&q=${encodeURIComponent(texto)}`;
    const respuesta = await fetch(url);

    if (!respuesta.ok) {
        throw new Error(`Error HTTP ${respuesta.status}`);
    }

    const datos = await respuesta.json();
    return datos[0].map((fragmento) => fragmento[0]).join('').trim();
}

async function procesarArchivos() {
    const archivos = (await fs.readdir(LOCALES_DIR)).filter((f) => f.endsWith('.json'));
    let totalTraducidos = 0;

    console.log(`📂 Revisando ${archivos.length} archivos en src/data/locales/...\n`);

    for (const archivo of archivos) {
        const rutaArchivo = path.join(LOCALES_DIR, archivo);
        const contenido = await fs.readFile(rutaArchivo, 'utf-8');
        const locales = JSON.parse(contenido);

        if (!Array.isArray(locales)) continue;

        let modificado = false;

        for (let i = 0; i < locales.length; i++) {
            const local = locales[i];
            const descEs = local.descripcion?.trim();

            if (!descEs) continue;

            const faltaVa = !local.descripcion_va || local.descripcion_va.trim() === '';
            const faltaEn = !local.descripcion_en || local.descripcion_en.trim() === '';

            if (!faltaVa && !faltaEn) continue;

            try {
                if (faltaVa) {
                    local.descripcion_va = await traducirTexto(descEs, 'ca');
                    await esperar(PAUSA_MS);
                }

                if (faltaEn) {
                    local.descripcion_en = await traducirTexto(descEs, 'en');
                    await esperar(PAUSA_MS);
                }

                modificado = true;
                totalTraducidos++;
                console.log(`✅ [${archivo}] ${local.nombre || local.id}`);
            } catch (error) {
                console.warn(`⚠️ No se pudo traducir "${local.nombre || local.id}" (${error.message}). Se reintentará en la próxima ejecución.`);
            }
        }

        if (modificado) {
            await fs.writeFile(rutaArchivo, JSON.stringify(locales, null, 2) + '\n', 'utf-8');
            console.log(`💾 Guardado: ${archivo}\n`);
        }
    }

    console.log(`🎉 Proceso terminado. Locales nuevos traducidos: ${totalTraducidos}.`);
}

procesarArchivos();