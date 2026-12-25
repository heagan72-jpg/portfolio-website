// How each app was made, shown on the projects page. Every statement here can be checked in the app's own code.
export const STORIES = {
  lovi: [
    ['The problem', 'Couples who live far apart end up with one app to call, another to play, and another for photos. I wanted one place that feels like being in the same room.'],
    ['What I built', 'Two people pair their accounts and share one home: a 3D room they walk around in, games for two phones, a music player, a photobooth, and a place for letters and time capsules.'],
    ['The hardest part', "Keeping two phones in step. Their clocks can be seconds apart, so “play now” means two different moments. Lovi measures how far each phone is from the server's clock, and both work from that shared time. For music, whoever pressed a button last leads and the other phone follows."],
    ['How I know it holds', 'Twenty automated test files act out what goes wrong in real life: both people writing at the same moment, a phone going offline, the app closing before a photo is saved.']
  ],
  gutly: [
    ['The problem', 'Gut health is worth tracking, but few people want to fill in a medical form about it every day.'],
    ['What I built', 'An app that installs from the browser and makes logging a visit take a few taps. The logs become a calendar, a streak and a score, and friends can battle each other. It is written in plain JavaScript, without a framework.'],
    ['The hardest part', "Reminders that help without nagging. “Today” starts at a different time for every user, so the server works out each person's own date and hour first. It stays quiet if they already logged that day, and never sends more than one daily reminder."],
    ['Friends, without oversharing', 'Friends can see which days you logged and how many times, and nothing else. The times, the types and your notes stay private, and you can switch the calendar off.'],
    ['A decision I made', 'One simple score instead of a wall of charts: 40% what you logged, 35% how often, and 25% how regular the timing is.']
  ],
  'wilyman-kitchen-web': [
    ['The problem', 'A bakery runs on orders, pre-orders, baking schedules and customer details. The staff needed all of them in one place.'],
    ['What I built', 'An admin site in React with a staff sign-in, a dashboard, a form for each baking batch, and a customer directory.']
  ]
};

// What each project is, in a few words, for people who have never heard its name
export const SUMMARY = {
  'wilyman-kitchen-web': 'Admin site for a bakery',
  lovi: 'Shared home for long-distance couples',
  gutly: 'Poop counter and gut health tracker',
  'global-carnival': 'Photos and video of a campus culture festival',
  scds: 'Photos and video of student council events',
  spotlight: 'Photos and video of a community service project',
  'natal-ppim': 'Photos and a short film of a Christmas celebration'
};

// Gutly dresses up for Christmas until New Year, so its pictures and mascot here do too
export const XMAS = new Date() < new Date(2027, 0, 1);
export const MASCOT = XMAS ? '/assets/gutly/xmas/mascot-santa.webp' : '/assets/gutly/mascot-brown.webp';

// Every project keeps its own look across the site. The looks are in looks.css.
const TONES = { 'wilyman-kitchen-web': 'kitchen', lovi: 'lovi', gutly: XMAS ? 'gutly is-xmas' : 'gutly', spotlight: 'sport', 'global-carnival': 'carnival', scds: 'council', 'natal-ppim': 'natal' };
export const toneOf = (id) => `tone tone-${TONES[id] || 'plain'}`;

// Which projects each skill was really used in, by the skill's logo key. "site" is this website.
export const USED_IN = {
  html: ['wilyman-kitchen-web', 'gutly', 'site'],
  css: ['lovi', 'gutly', 'site'],
  js: ['lovi', 'gutly', 'site'],
  react: ['wilyman-kitchen-web', 'lovi', 'site'],
  tailwind: ['site'],
  vite: ['lovi', 'gutly', 'site'],
  firebase: ['lovi', 'gutly', 'site']
};
