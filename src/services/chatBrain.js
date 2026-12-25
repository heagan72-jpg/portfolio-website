// Answers visitor questions from the site's own content, so replies stay true when the content is edited.
// Returns { reply, actions, followUps, go?, theme?, topic? }. go and theme are carried out by the chat.
// topic is the project just discussed; the chat passes it back, so "can I try it?" knows what "it" is.

import { CV, isWebUrl, plain } from '../data/links.js';

const words = (text) => text.toLowerCase().split(/[^a-z0-9+#]+/).filter(Boolean);
const list = (items) => new Intl.ListFormat('en').format(items);

// Words too common to identify a project by
const GENERIC = new Set(['web', 'admin', 'project', 'projects', 'service', 'student', 'the', 'of', 'and', 'data', 'science', 'community', 'app', 'website', 'global', 'council', 'wilyman', 'heagan']);

const INTENTS = {
  contact: ['contact', 'email', 'hire', 'reach', 'whatsapp', 'linkedin', 'message', 'collaborate', 'collaboration', 'freelance', 'available', 'price', 'cost', 'charge', 'rate', 'resume', 'cv', 'github', 'instagram', 'need', 'internship', 'job'],
  projects: ['project', 'projects', 'built', 'build', 'made', 'portfolio', 'tour', 'apps', 'software', 'work'],
  photos: ['photo', 'photos', 'photography', 'video', 'videography', 'camera', 'pgvg', 'media', 'events', 'shoot'],
  skills: ['skill', 'skills', 'stack', 'tools', 'tool', 'language', 'languages', 'technologies', 'tech', 'code', 'coding', 'programming'],
  study: ['study', 'studies', 'studying', 'university', 'uni', 'college', 'school', 'degree', 'course', 'malaysia'],
  racing: ['f1', 'ferrari', 'formula', 'race', 'racing', 'car', 'leclerc', 'track', 'lap', 'driver'],
  about: ['who', 'you', 'yourself', 'about', 'heagan', 'wilyman', 'name', 'introduce', 'apex'],
  hello: ['hi', 'hello', 'hey', 'yo', 'morning', 'evening', 'halo'],
  thanks: ['thanks', 'thank', 'thx', 'cool', 'nice', 'great', 'awesome', 'bye']
};
// "you" and "who" appear in most questions, so they only count when nothing more specific matches
const WEAK = new Set(['who', 'you', 'about', 'name', 'heagan', 'wilyman', 'work', 'car']);

const toProjects = { label: 'See projects', to: '/#projects' };
const toSkills = { label: 'See the tools', to: '/#skills' };
const toContact = { label: 'Send a message', to: '/#contact' };
// An action with an image is shown as a photo card
const projectLink = (p) => ({ label: p.name, note: p.subtitle, image: p.images?.[0] || p.image, to: `/projects#${p.id}` });

// True for one wrong, missing, extra or swapped letter
function nearly(a, b) {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const [x, y] = [a.slice(i), b.slice(i)];
  return x.slice(1) === y.slice(1) || x === y.slice(1) || x.slice(1) === y || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}
const INTENT_WORDS = Object.values(INTENTS).flat();
// Short words have too many neighbours to correct safely
const fixTypos = (tokens, known) => tokens.map((t) => (t.length < 5 || known.includes(t) ? t : known.find((w) => w.length > 4 && nearly(t, w)) || t));

// Questions about the project already being discussed
function followUp(message, project) {
  const more = { actions: [projectLink(project)], topic: project.id, followUps: ['What else has Heagan made?', 'How can I contact Heagan?'] };
  if (/\b(try|live|link|demo|open it|use it)\b/i.test(message)) {
    return isWebUrl(project.liveUrl)
      ? { ...more, reply: `Yes, ${project.name} is online. It opens in a new tab.`, actions: [{ label: `Open ${project.name}`, href: project.liveUrl }, projectLink(project)] }
      : { ...more, reply: `${project.name} has no public link, but its page has all the pictures.` };
  }
  if (/\b(more|details?|features?|results?|what can it do|what does it do)\b/i.test(message) && project.keyResults?.some(Boolean)) {
    return { ...more, reply: project.keyResults.filter(Boolean).map((r) => `• ${r}`).join('\n') };
  }
  if (/\bwhen\b|\bwhat year\b/i.test(message) && project.yearRole) return { ...more, reply: `${project.name}: ${project.yearRole}.` };
  return null;
}

const topIntent = (tokens) => {
  let best = null;
  let bestScore = 0;
  for (const [intent, keys] of Object.entries(INTENTS)) {
    const score = tokens.reduce((n, t) => n + (keys.includes(t) ? (WEAK.has(t) ? 0.4 : 1) : 0), 0);
    if (score > bestScore) [best, bestScore] = [intent, score];
  }
  return best;
};

export function answer(message, { projects = [], languages = [], home = {} }, topic) {
  const nameWords = projects.flatMap((p) => words(`${p.name} ${p.id}`)).filter((w) => !GENERIC.has(w));
  const tokens = fixTypos(words(message), [...INTENT_WORDS, ...GENERIC, ...nameWords, ...languages.flatMap((l) => words(l.name))]);
  const has = (...options) => options.some((o) => tokens.includes(o));
  const software = projects.filter((p) => p.category === 'software');
  const creative = projects.filter((p) => p.category === 'creative');
  const toolNames = languages.map((l) => l.name);

  if (has('dark', 'light') && has('mode', 'theme', 'switch', 'turn', 'change')) {
    const theme = has('dark') ? 'dark' : 'light';
    return { reply: `Done, you're in ${theme} mode.`, theme, actions: [], followUps: ['Show me the projects'] };
  }

  const project = projects.find((p) => words(`${p.name} ${p.id}`).some((w) => w.length > 3 && !GENERIC.has(w) && tokens.includes(w)));
  if (project) {
    return {
      reply: [plain(project.overview), project.techStack?.length && `Skills used: ${list(project.techStack)}.`].filter(Boolean).join('\n\n'),
      actions: [projectLink(project)],
      topic: project.id,
      followUps: [project.keyResults?.some(Boolean) && 'Tell me more', isWebUrl(project.liveUrl) && 'Can I try it?', 'What else has Heagan made?'].filter(Boolean)
    };
  }
  const current = projects.find((p) => p.id === topic);
  const further = current && followUp(message, current);
  if (further) return further;

  if (/\b(take me|go to|bring me|scroll|jump)\b/i.test(message)) {
    const target = [['projects', toProjects], ['skills', toSkills], ['contact', toContact], ['about', { to: '/#about' }]]
      .find(([intent]) => tokens.some((t) => INTENTS[intent].includes(t)));
    if (target) return { reply: 'On our way!', go: target[1].to, actions: [], followUps: ['Show me the projects', 'How can I contact Heagan?'] };
  }

  const known = languages.filter((l) => [l.id, l.logoKey, ...words(`${l.name} ${l.shortName || ''}`)].some((w) => w && w !== 'programming' && tokens.includes(w)));
  if (known.length) {
    return {
      reply: `Yes, ${list(known.map((l) => l.name))} ${known.length > 1 ? 'are' : 'is'} part of Heagan's toolkit.`,
      actions: [toSkills],
      followUps: ['What other tools does Heagan use?', 'Show me the projects']
    };
  }
  const asked = message.match(/\b(?:(?:do you|does heagan) (?:know|use)|experience (?:with|in)|can you (?:use|code in))\s+([\w.#+ -]{2,30})/i);
  // Only short names count as a tool, so "do you know how to cook" is treated as off-topic
  if (asked && toolNames.length && asked[1].trim().split(/\s+/).length <= 2 && !/^(how|what|where|who|why|when|if|the|my|your|heagan)\b/i.test(asked[1])) {
    return { reply: `${asked[1].trim()} isn't on Heagan's list yet. The tools so far: ${list(toolNames)}.`, actions: [toSkills], followUps: ['Show me the projects', 'Where does Heagan study?'] };
  }

  if (has('cv', 'resume')) return { reply: "Here is Heagan's CV, on one page.", actions: [{ label: 'Open the CV', href: CV }, toContact], followUps: ['Show me the projects', 'How can I contact Heagan?'] };

  switch (topIntent(tokens)) {
    case 'contact':
      return { reply: 'WhatsApp is the quickest way to reach Heagan. Write a note in the contact form and it opens ready to send.', actions: [toContact, { label: 'Open LinkedIn', href: 'https://www.linkedin.com/in/heagan-wilyman-5069b5185/' }], followUps: ['What does Heagan do?', 'Show me the projects'] };
    case 'projects':
      return {
        reply: `Here are Heagan's ${software.length} software and ${creative.length} photo and video projects. Pick one to open it.`,
        actions: [...software, ...creative].map(projectLink),
        followUps: ['What tools does Heagan use?', 'How can I contact Heagan?']
      };
    case 'photos':
      return { reply: `Heagan shoots and edits campus events with the photography, videography and graphic design team. Pick an event to see the pictures.`, actions: creative.map(projectLink), followUps: ['Show me the software', 'How can I contact Heagan?'] };
    case 'skills':
      return { reply: toolNames.length ? `Heagan works with ${list(toolNames)}.` : 'The tools are listed in the Skills section.', actions: [toSkills], followUps: ['Show me the projects', 'Does Heagan know React?'] };
    case 'study':
      return { reply: 'Heagan studies Software Engineering.', actions: [{ label: 'Read about Heagan', to: '/#about' }], followUps: ['Why Ferrari and F1?', 'What tools does Heagan use?'] };
    case 'racing':
      return { reply: "Heagan is a Ferrari fan, which is why I wear the race suit. Scroll up a little, press the arrow above me and I'll race you back to the top.", actions: [], followUps: ['Where does Heagan study?', 'Show me the projects'] };
    case 'about':
      return { reply: `I'm Apex, the AI helper on this page. ${home.bioText ? `Here is Heagan, first-hand:\n\n“${home.bioText}”` : 'Wilyman Heagan is a software engineering student.'}`, actions: [toProjects], followUps: ['Where does Heagan study?', 'What tools does Heagan use?'] };
    case 'hello':
      return { reply: "Hey, good to see you! Want a quick tour of Heagan's work?", actions: [toProjects], followUps: ['Who is Heagan?', 'What tools does Heagan use?'] };
    case 'thanks':
      return { reply: 'Any time! If you want to work with Heagan, send a message.', actions: [toContact], followUps: ['Show me the projects'] };
    default:
      return { reply: "I can only answer questions about Heagan's work, studies and tools. Try one of these.", actions: [], followUps: ['Show me the projects', 'What tools does Heagan use?', 'Where does Heagan study?', 'How can I contact Heagan?'] };
  }
}
