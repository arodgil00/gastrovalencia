import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type { Lang } from './ui';

const CACHE_PATH = path.resolve(process.cwd(), 'src/data/blog-translations-cache.json');

function loadCache(): Record<string, string> {
	try {
		if (fs.existsSync(CACHE_PATH)) {
			return JSON.parse(fs.readFileSync(CACHE_PATH, 'utf-8'));
		}
	} catch {
		// Si el archivo aún no existe o está vacío, empezamos con objeto limpio
	}
	return {};
}

function saveCache(cache: Record<string, string>) {
	try {
		fs.mkdirSync(path.dirname(CACHE_PATH), { recursive: true });
		fs.writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2), 'utf-8');
	} catch {
		// Ignorar errores de escritura en entornos de solo lectura
	}
}

async function fetchGoogleTranslation(text: string, targetLang: string): Promise<string> {
	const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=es&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
	const res = await fetch(url);
	if (!res.ok) return text;
	const data = await res.json();
	if (!Array.isArray(data) || !Array.isArray(data[0])) return text;
	return data[0].map((chunk: any) => chunk[0] || '').join('');
}

export async function translateText(text: string, lang: Lang): Promise<string> {
	if (!text || lang === 'es') return text;

	// Google Translate usa 'ca' para catalán/valenciano
	const targetLang = lang === 'va' ? 'ca' : lang;
	const hash = crypto.createHash('md5').update(text).digest('hex');
	const cacheKey = `${lang}:${hash}`;

	const cache = loadCache();
	if (cache[cacheKey]) {
		return cache[cacheKey];
	}

	try {
		// Dividimos por párrafos para respetar títulos, citas y listas Markdown
		const blocks = text.split(/\n\n+/);
		const translatedBlocks: string[] = [];

		for (const block of blocks) {
			const trimmed = block.trim();
			if (!trimmed) continue;

			// Si es una lista con varios elementos, traducimos línea a línea
			if (/^[-*]\s+/m.test(trimmed)) {
				const lines = trimmed.split('\n');
				const translatedLines: string[] = [];
				for (const line of lines) {
					const m = line.match(/^([-*]\s+)(.*)$/);
					if (m) {
						const tLine = await fetchGoogleTranslation(m[2], targetLang);
						translatedLines.push(`${m[1]}${tLine}`);
					} else {
						translatedLines.push(await fetchGoogleTranslation(line, targetLang));
					}
				}
				translatedBlocks.push(translatedLines.join('\n'));
				continue;
			}

			// Preservar prefijos de encabezado (## ) o cita (> )
			const prefixMatch = trimmed.match(/^(#{1,6}\s+|>\s+)(.*)$/s);
			if (prefixMatch) {
				const translatedBody = await fetchGoogleTranslation(prefixMatch[2], targetLang);
				translatedBlocks.push(`${prefixMatch[1]}${translatedBody}`);
			} else {
				const translatedBody = await fetchGoogleTranslation(trimmed, targetLang);
				translatedBlocks.push(translatedBody);
			}
		}

		const result = translatedBlocks.join('\n\n');
		cache[cacheKey] = result;
		saveCache(cache);
		return result;
	} catch {
		return text;
	}
}

export function renderSimpleMarkdown(md: string): string {
	const formatInline = (str: string) =>
		str
			.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
			.replace(/\*(.+?)\*/g, '<em>$1</em>')
			.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

	return md
		.split(/\n\n+/)
		.map((block) => {
			const trimmed = block.trim();
			if (!trimmed) return '';
			if (trimmed.startsWith('### ')) return `<h3>${formatInline(trimmed.slice(4))}</h3>`;
			if (trimmed.startsWith('## ')) return `<h2>${formatInline(trimmed.slice(3))}</h2>`;
			if (trimmed.startsWith('> ')) {
				return `<blockquote><p>${formatInline(trimmed.replace(/^>\s?/gm, ''))}</p></blockquote>`;
			}
			if (/^[-*]\s+/m.test(trimmed)) {
				const items = trimmed
					.split('\n')
					.map((line) => `<li>${formatInline(line.replace(/^[-*]\s+/, ''))}</li>`)
					.join('');
				return `<ul>${items}</ul>`;
			}
			return `<p>${formatInline(trimmed)}</p>`;
		})
		.join('\n');
}