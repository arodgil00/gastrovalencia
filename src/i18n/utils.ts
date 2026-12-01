import { ui, defaultLang, type Lang } from './ui';
import categoriasMapa from '../data/categorias.json';

type CategoryTranslations = Partial<Record<Lang, string>>;
const categoriasDict = categoriasMapa as Record<string, CategoryTranslations>;

export function getLangFromUrl(url: URL): Lang {
    const [, firstSegment] = url.pathname.split('/');
    if (firstSegment === 'va' || firstSegment === 'en') {
        return firstSegment;
    }
    return defaultLang;
}

export function useTranslations(lang: Lang) {
    return function t(key: string, vars?: Record<string, string | number>): string {
        let text = ui[lang]?.[key] || ui[defaultLang]?.[key] || key;
        if (vars) {
            for (const [k, v] of Object.entries(vars)) {
                text = text.replace(`{${k}}`, String(v));
            }
        }
        return text;
    };
}

// Devuelve el nombre traducido de una categoría directamente desde categorias.json
export function getCategoryLabel(catKey: string, lang: Lang): string {
    const entry = categoriasDict[catKey];
    if (!entry) return catKey;
    return entry[lang] || entry[defaultLang] || catKey;
}

// Devuelve todo el mapa de categorías traducido al idioma activo (útil para Leaflet)
export function getTranslatedCategories(lang: Lang): Record<string, string> {
    const result: Record<string, string> = {};
    for (const catKey of Object.keys(categoriasDict)) {
        result[catKey] = getCategoryLabel(catKey, lang);
    }
    return result;
}

// Cambia el idioma manteniendo la página actual y sus filtros (?cat=...)
export function getLocalizedPath(url: URL, targetLang: Lang): string {
    const segments = url.pathname.split('/').filter(Boolean);
    if (segments.length > 0 && (segments[0] === 'va' || segments[0] === 'en')) {
        segments.shift();
    }
    const cleanPath = segments.length > 0 ? `/${segments.join('/')}` : '/';
    const localizedPath =
        targetLang === defaultLang
            ? cleanPath
            : cleanPath === '/'
              ? `/${targetLang}/`
              : `/${targetLang}${cleanPath}`;

    return `${localizedPath}${url.search}`;
}

// Genera enlaces internos con el prefijo del idioma activo
export function translatePath(path: string, lang: Lang): string {
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    if (lang === defaultLang) return cleanPath;
    return cleanPath === '/' ? `/${lang}/` : `/${lang}${cleanPath}`;
}