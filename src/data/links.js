export const SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' }
];
export const SECTION_IDS = SECTIONS.map((s) => s.id);

// Made from cv/cv.html
export const CV = '/heagan-cv.pdf';

// Small copies of the event photos, for places that show them small. Uploaded photos have none and are used as they are.
export const thumb = (src) => src?.replace(/^\/assets\/(natal|spotlight|global_carnival|scds)\/(\w+)\.jpg$/, '/assets/thumb/$1/$2.webp');

export const SOCIALS = [
  { label: 'GitHub', url: 'https://github.com/heagan72-jpg' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/heagan-wilyman-5069b5185/' },
  { label: 'Instagram', url: 'https://www.instagram.com/heagan_wilyman/' }
];

// PGVG is a campus name that visitors do not know. Texts that explain it as "(PGVG)" keep it.
// shortcut: the cloud text misspells Sportlight. Remove that part once it is corrected in the admin page.
export const plain = (text = '') => text.replaceAll('Spotlight Community', 'Sportlight Community').replaceAll('PGVG team', 'photo, video and design team').replace(/head of PGVG/i, 'head of the photo, video and design team').replace(/PGVG member/i, 'photo, video and design team');

// "2026 • ROLE: HEAD OF PGVG" in the database reads better as "2026, head of PGVG"
const KEEP_CAPS = ['PGVG', 'ISA', 'MPU', 'SCDS'];
export const roleLine = (project) =>
  plain([project.subtitle, project.yearRole].filter(Boolean).join(', ')
    .replace(/\s*•\s*(ROLE:\s*)?/gi, ', ')
    .replace(/\b[A-Z]{2,}\b/g, (word) => (KEEP_CAPS.includes(word) ? word : word.toLowerCase())));

// Links come from the database, so only real web addresses are rendered
export const isWebUrl = (url) => /^https?:\/\//i.test(url || '');

export const CATEGORIES = [{ id: 'software', label: 'Software' }, { id: 'creative', label: 'Photo and video' }];

// The software work leads, because that is what most visitors come for
export const softwareFirst = (projects) =>
  [...projects].sort((a, b) => (b.category === 'software') - (a.category === 'software'));
