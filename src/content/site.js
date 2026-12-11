import { es } from './es.js';
import { en } from './en.js';

export const CONTENT = { es, en };
export const LANGS = ['es', 'en'];

export const WHATSAPP_NUMBER = '5493517705849';
export const WHATSAPP_DISPLAY = '+54 9 351 770 5849';
export const INSTAGRAM_HANDLE = 'adurixdev';
export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_HANDLE}/`;
export const TIME_ZONE = 'America/Argentina/Cordoba';

export const waLink = (message) =>
  `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(message)}`;

/* ------------------------------------------------------------------ *
 *  Projects: real captures of the live sites (see src/assets/work)
 * ------------------------------------------------------------------ */
const files = import.meta.glob('../assets/work/*.{avif,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
});
const img = (name) => ({
  avif: files[`../assets/work/${name}.avif`],
  webp: files[`../assets/work/${name}.webp`],
});

const shots = (id) => ({
  desktop: img(`${id}-desktop`), // 1600 × 1000
  desktopSm: img(`${id}-desktop-sm`), // 960 × 600
  scroll: img(`${id}-scroll`), // 1440 wide, tall page capture
  phone: img(`${id}-phone`), // 600 × 1298
  phoneScroll: img(`${id}-phone-scroll`), // 600 × 4000
});

// Language-independent data for each case study, keyed by the id used in the copy.
export const PROJECTS = {
  blackburger: {
    url: 'https://blackburgervcp.com',
    domain: 'blackburgervcp.com',
    stage: '#ffc21a',
    stageInk: '#0c0c0d',
    scrollRatio: 1440 / 3000,
    shots: shots('blackburger'),
    isNew: true,
  },
  santos: {
    url: 'https://santosfood.club',
    domain: 'santosfood.club',
    stage: '#083821',
    stageInk: '#ffffff',
    scrollRatio: 1440 / 2700,
    shots: shots('santos'),
  },
  cosquin: {
    url: 'https://cosquinjovenproducciones.com',
    domain: 'cosquinjovenproducciones.com',
    stage: '#c40d12',
    stageInk: '#ffffff',
    scrollRatio: 1440 / 3000,
    shots: shots('cosquin'),
  },
  xbox: {
    url: 'https://mundoxbox.store',
    domain: 'mundoxbox.store',
    stage: '#107c10',
    stageInk: '#ffffff',
    scrollRatio: 1440 / 3000,
    shots: shots('xbox'),
  },
};

/* ------------------------------------------------------------------ *
 *  Instagram pieces (@adurixdev): stories, posts and reels, optimised
 *  from /instagram into src/assets/social.
 * ------------------------------------------------------------------ */
const social = import.meta.glob('../assets/social/**/*.{webp,mp4}', {
  eager: true,
  query: '?url',
  import: 'default',
});
const piece = (path) => social[`../assets/social/${path}`];

// Calls to action under a story. `site` opens a project, `chat` opens WhatsApp about
// a topic, `jump` scrolls to a section of this page.
const site = (id) => ({ kind: 'site', id });
const chat = (topic) => ({ kind: 'chat', topic });
const jump = (id) => ({ kind: 'jump', id });

const still = (name, cta) => ({ kind: 'image', src: piece(`stories/${name}.webp`), cta });
const clip = (name, cta) => ({ kind: 'video', src: piece(`video/${name}.mp4`), poster: piece(`posters/${name}.webp`), cta });

// Same highlights as the Instagram profile, in the same order.
export const HIGHLIGHTS = [
  {
    id: 'work',
    tone: 'blue',
    icon: 'grid',
    slides: [
      clip('proyectos', jump('work')),
      still('trabajos-1', site('blackburger')),
      still('trabajos-2', site('santos')),
      still('trabajos-3', site('cosquin')),
      still('trabajos-4', site('xbox')),
    ],
  },
  {
    id: 'blackburger',
    tone: 'photo',
    photo: piece('covers/black-burger.webp'),
    slides: [clip('pedido-online', site('blackburger')), clip('black-burger', site('blackburger'))],
  },
  {
    id: 'zero',
    tone: 'ink',
    text: '0%',
    slides: [clip('sin-comisiones', jump('orders')), clip('tu-local', jump('orders'))],
  },
  {
    id: 'services',
    tone: 'blue',
    icon: 'layers',
    slides: [0, 1, 2, 3].map((i) => still(`servicios-${i + 1}`, { kind: 'service', index: i })),
  },
  { id: 'process', tone: 'blue', icon: 'flow', slides: [still('proceso-1', jump('contact'))] },
  {
    id: 'reviews',
    tone: 'green',
    icon: 'quote',
    slides: [still('opiniones-1', site('santos')), still('opiniones-2', site('cosquin')), still('opiniones-3', site('xbox'))],
  },
  {
    id: 'faq',
    tone: 'paper',
    icon: 'question',
    slides: [still('preguntas-1', chat()), still('preguntas-2', chat()), still('preguntas-3', chat())],
  },
  {
    id: 'studio',
    tone: 'ink',
    icon: 'mark',
    slides: [clip('logo', jump('studio')), still('estudio-1', jump('studio')), still('estudio-2', jump('studio'))],
  },
  { id: 'contact', tone: 'blue', icon: 'whatsapp', slides: [clip('contacto', chat())] },
];

// Columns of the Instagram wall.
const post = (name) => ({ kind: 'image', ratio: '4 / 5', src: piece(`posts/${name}.webp`) });
const story = (name) => ({ kind: 'image', ratio: '9 / 16', src: piece(`stories/${name}.webp`) });
const reel = (name) => ({ kind: 'video', ratio: '9 / 16', src: piece(`wall/${name}.mp4`), poster: piece(`posters/${name}.webp`) });

export const WALL = [
  [post('servicios'), reel('black-burger'), post('santos'), story('opiniones-2')],
  [reel('pedido-online'), post('lanzamiento'), reel('sin-comisiones'), post('xbox')],
  [post('blackburger'), reel('proyectos'), post('cosquin'), story('estudio-2')],
];

/* ------------------------------------------------------------------ *
 *  Hero demo: a real order on blackburgervcp.com
 * ------------------------------------------------------------------ */
const demo = import.meta.glob('../assets/demo/*.{webp,mp4}', { eager: true, query: '?url', import: 'default' });
export const DEMO = {
  src: demo['../assets/demo/pedido.mp4'],
  poster: demo['../assets/demo/pedido-poster.webp'],
};
