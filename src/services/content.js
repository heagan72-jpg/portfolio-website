// Rules for the editable content, kept apart from React and Firebase so they can be tested.

// The saved items, plus built-in ones that were neither saved nor deleted
export const withDefaults = (saved, defaults, hidden = []) =>
  [...saved, ...defaults.filter((d) => !hidden.includes(d.id) && !saved.some((s) => s.id === d.id))];

// Turns a name into an address like "global-carnival", and refuses one that would replace another item
export function newId(name, existing) {
  const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  if (!id) throw new Error('The name needs at least one letter from A to Z or a number.');
  if (existing.some((item) => item.id === id)) throw new Error(`"${name}" already exists. Edit that one, or use another name.`);
  return id;
}

// Firestore refuses records over 1 MiB, and photos are stored inside the record
export function checkSize(data) {
  if (new Blob([JSON.stringify(data)]).size > 1_000_000) throw new Error('The photos are too large to save together. Remove one or two, then save again.');
}

export const saveError = (err) => ({
  'permission-denied': 'Not saved. This account is not allowed to change the site. Check that its UID is in firestore.rules.',
  unavailable: 'Not confirmed. The cloud did not answer. Check your connection, then save again.',
  'resource-exhausted': 'Not saved. The daily limit of the free plan is used up. Try again tomorrow.'
}[err.code] || `Not saved. ${err.message}`);
