export const defaultLang = 'es' as const;

export type Lang = 'va' | 'es' | 'en';

// Orden exacto de izquierda a derecha para el Header
export const flagLanguages: { code: Lang; label: string; flag: string }[] = [
    { code: 'va', label: 'Valencià', flag: '/flag_valenciano.png' },
    { code: 'es', label: 'Castellano', flag: '/flag_castellano.png' },
    { code: 'en', label: 'English', flag: '/flag_ingles.png' }
];

type TranslationEntry = Record<Lang, string>;
type SectionDictionary = Record<string, Record<string, TranslationEntry>>;

const sections: SectionDictionary = {
    header: {
        'nav.intro': {
            es: 'INTRO',
            va: 'INTRO',
            en: 'INTRO'
        },
        'nav.mapa': {
            es: 'MAPA GASTRONÓMICO',
            va: 'MAPA GASTRONÒMIC',
            en: 'GASTRONOMIC MAP'
        },
        'nav.blog': {
            es: 'BLOG',
            va: 'BLOG',
            en: 'BLOG'
        },
        'nav.nosotros': {
            es: 'NOSOTROS',
            va: 'NOSALTRES',
            en: 'ABOUT US'
        }
    },

    portada_planes: {
        'home.planes.title': {
            es: '¿Qué te apetece hacer hoy?',
            va: 'Què et ve de gust fer hui?',
            en: 'What do you feel like doing today?'
        },
        'home.planes.subtitle': {
            es: 'Explora {count} locales filtrando directamente por plan',
            va: 'Explora {count} locals filtrant directament per pla',
            en: 'Explore {count} spots by filtering directly by plan'
        },
        'home.plan.esmorzaret.title': {
            es: 'Esmorzaret',
            va: 'Esmorzaret',
            en: 'Esmorzaret'
        },
        'home.plan.esmorzaret.desc': {
            es: 'Bocadillos, gasto y cremaet de culto',
            va: 'Entrepans, gasto i cremaet de culte',
            en: 'Cult sandwiches, tapas & cremaet'
        },
        'home.plan.tapeo.title': {
            es: 'Tapeo',
            va: 'Tapeig',
            en: 'Tapas'
        },
        'home.plan.tapeo.desc': {
            es: 'Barras con alma, bravas y producto',
            va: 'Barres amb ànima, braves i producte',
            en: 'Soulful bars, patatas bravas & local produce'
        },
        'home.plan.cafeterias.title': {
            es: 'Cafeterías',
            va: 'Cafeteries',
            en: 'Cafés'
        },
        'home.plan.cafeterias.desc': {
            es: 'Café de especialidad y buenos dulces',
            va: "Cafè d'especialitat i bons dolços",
            en: 'Specialty coffee & great pastries'
        },
        'home.plan.turistico.title': {
            es: 'Turístico',
            va: 'Turístic',
            en: 'Must-Visit'
        },
        'home.plan.turistico.desc': {
            es: 'Arrocerías, imprescindibles y restaurantes',
            va: 'Arrosseries, imprescindibles i restaurants',
            en: 'Paella spots, local icons & restaurants'
        },
        'home.plan.asiatico.title': {
            es: 'Asiático',
            va: 'Asiàtic',
            en: 'Asian'
        },
        'home.plan.asiatico.desc': {
            es: 'Sushi, ramen, hot pot, curries y street food',
            va: 'Sushi, ramen, hot pot, curris i street food',
            en: 'Sushi, ramen, hot pot, curries & street food'
        },
        'home.plan.latinoamericano.title': {
            es: 'Latinoamericano',
            va: 'Llatinoamericà',
            en: 'Latin American'
        },
        'home.plan.latinoamericano.desc': {
            es: 'Ceviches, tacos, arepas y sabor con raíz',
            va: 'Ceviches, tacos, arepes i sabor amb arrel',
            en: 'Ceviches, tacos, arepas & bold flavors'
        },
        'home.local.singular': {
            es: 'local',
            va: 'local',
            en: 'spot'
        },
        'home.local.plural': {
            es: 'locales',
            va: 'locals',
            en: 'spots'
        }
    },

    portada_secciones: {
        'home.spottop.title': {
            es: 'Selección Spot Top',
            va: 'Selecció Spot Top',
            en: 'Spot Top Selection'
        },
        'home.fichajes.title': {
            es: 'Últimos fichajes',
            va: 'Últims fitxatges',
            en: 'Latest Additions'
        },
        'home.new': {
            es: 'Nuevo',
            va: 'Nou',
            en: 'New'
        },
        'home.vermas': {
            es: 'Descubre cómo se ha cocinado este proyecto →',
            va: "Descobreix com s'ha cuinat aquest projecte →",
            en: 'Discover how this project was cooked up →'
        },
        'home.nosotros.title': {
            es: 'El Proyecto',
            va: 'El Projecte',
            en: 'The Project'
        },
        'home.nosotros.text': {
            es: 'Gastro Valencia nace para reunir en un único mapa los bares de barrio, almuerzos y restaurantes que realmente merecen la pena en la ciudad, probados a pie de barra y sin reseñas pagadas.',
            va: 'Gastro Valencia naix per a reunir en un únic mapa els bars de barri, esmorzars i restaurants que realment paguen la pena a la ciutat, provats a peu de barra i sense ressenyes pagades.',
            en: 'Gastro Valencia brings together on a single map the neighborhood bars, traditional lunches, and restaurants truly worth visiting in the city—tested at the counter with zero paid reviews.'
        },
        'home.buzon.title': {
            es: '¿Nos falta algún imprescindible?',
            va: 'Ens falta algun imprescindible?',
            en: 'Are we missing a must-visit spot?'
        },
        'home.buzon.subtitle': {
            es: 'Envíanos el nombre de ese bar de barrio con un almuerzo de categoría.',
            va: "Envia'ns el nom d'eixe bar de barri amb un esmorzar de categoria.",
            en: 'Send us the name of that neighborhood bar with a top-notch lunch.'
        },
        'home.buzon.name': {
            es: 'Nombre del Bar y Zona',
            va: 'Nom del Bar i Zona',
            en: 'Bar Name & Neighborhood'
        },
        'home.buzon.reason': {
            es: '¿Cuál es su especialidad?',
            va: 'Quina és la seua especialitat?',
            en: 'What is their specialty?'
        },
        'home.buzon.submit': {
            es: 'Enviar Recomendación',
            va: 'Enviar Recomanació',
            en: 'Send Recommendation'
        }
    },

    mapa: {
        'map.title': {
            es: 'MAPA GASTRONÓMICO',
            va: 'MAPA GASTRONÒMIC',
            en: 'GASTRONOMIC MAP'
        },
        'map.subtitle': {
            es: 'TU PRÓXIMO BAR LO ENCONTRARÁS AQUÍ',
            va: 'EL TEU PRÒXIM BAR EL TROBARÀS ACÍ',
            en: 'YOUR NEXT FAVORITE BAR IS RIGHT HERE'
        },
        'map.filter': {
            es: 'FILTRAR:',
            va: 'FILTRAR:',
            en: 'FILTER:'
        },
        'map.search': {
            es: '🔍 Buscar local o zona...',
            va: '🔍 Buscar local o zona...',
            en: '🔍 Search spot or area...'
        },
        'map.all': {
            es: 'Todos',
            va: 'Tots',
            en: 'All'
        },
        'map.moreCats': {
            es: '➕ Otras categorías ({count})',
            va: '➕ Altres categories ({count})',
            en: '➕ More categories ({count})'
        },
        'map.geoText': {
            es: '📍 ¿Quieres ver en tu zona cuáles son los mejores lugares? Danos permiso para conocer tu ubicación.',
            va: '📍 Vols vore a la teua zona quins són els millors llocs? Dóna’ns permís per a conéixer la teua ubicació.',
            en: '📍 Want to see the best spots in your area? Allow us to access your location.'
        },
        'map.geoYes': {
            es: 'Sí, busca bares cerca de mí',
            va: 'Sí, busca bars prop de mi',
            en: 'Yes, find bars near me'
        },
        'map.geoNo': {
            es: 'No',
            va: 'No',
            en: 'No'
        },
        'map.geoSearching': {
            es: 'Buscando...',
            va: 'Buscant...',
            en: 'Searching...'
        },
        'map.showing': {
            es: 'Mostrando',
            va: 'Mostrant',
            en: 'Showing'
        },
        'map.places': {
            es: 'locales',
            va: 'locals',
            en: 'spots'
        },
        'map.lunch': {
            es: 'Almuerzo',
            va: 'Esmorzar',
            en: 'Esmorzaret'
        },
        'map.review': {
            es: '📄 Leer reseña en el blog',
            va: '📄 Llegir ressenya al blog',
            en: '📄 Read blog review'
        },
        'map.openMaps': {
            es: '📍 Abrir en Google Maps',
            va: '📍 Obrir a Google Maps',
            en: '📍 Open in Google Maps'
        },
        'map.recTitle': {
            es: '¿Nos falta un bar? ¡Mándanoslo!',
            va: 'Ens falta un bar? Envia’ns-el!',
            en: 'Missing a bar? Send it to us!'
        },
        'map.recSubtitle': {
            es: 'Si conoces un local imprescindible que deba estar en el mapa, dinos cuál es y lo probaremos.',
            va: 'Si coneixes un local imprescindible que haja d’estar al mapa, digues-nos quin és i el provarem.',
            en: 'If you know an essential spot that belongs on the map, tell us and we will try it.'
        },
        'map.recReason': {
            es: '¿Cuál es su especialidad o por qué destaca?',
            va: 'Quina és la seua especialitat o per què destaca?',
            en: 'What is their specialty or why does it stand out?'
        }
    },

    footer: {
        'footer.rights': {
            es: 'Todos los derechos reservados.',
            va: 'Tots els drets reservats.',
            en: 'All rights reserved.'
        },
        'footer.legal': {
            es: 'Aviso Legal',
            va: 'Avís Legal',
            en: 'Legal Notice'
        },
        'footer.privacy': {
            es: 'Política de Privacidad',
            va: 'Política de Privacitat',
            en: 'Privacy Policy'
        },
        'footer.cookies': {
            es: 'Política de Cookies',
            va: 'Política de Cookies',
            en: 'Cookie Policy'
        }
    }
};

// Compilación automática al formato Record<Lang, Record<string, string>>
export const ui: Record<Lang, Record<string, string>> = {
    es: {},
    va: {},
    en: {}
};

for (const section of Object.values(sections)) {
    for (const [key, translations] of Object.entries(section)) {
        ui.es[key] = translations.es;
        ui.va[key] = translations.va;
        ui.en[key] = translations.en;
    }
}