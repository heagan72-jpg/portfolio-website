// Run with: npm test
import assert from 'node:assert/strict';
import test from 'node:test';
import { answer } from './chatBrain.js';
import { projectsData as projects, codingMasteryData as languages } from '../data/projectsData.js';

const ask = (q, topic) => answer(q, { projects, languages, home: { bioText: 'BIO' } }, topic);

test('finds a project by name and links to it', () => {
  assert.equal(ask('tell me about the kitchen app').actions[0].to, '/projects#wilyman-kitchen-web');
  assert.equal(ask('what is lovi?').actions[0].to, '/projects#lovi');
  assert.equal(ask('what is gutly?').actions[0].to, '/projects#gutly');
  assert.equal(ask('what was the carnival?').actions[0].to, '/projects#global-carnival');
});
test('answers tool questions from the skills list only', () => {
  assert.match(ask('do you know React?').reply, /^Yes, React/);
  assert.match(ask('Do you know C++?').reply, /^Yes, C\+\+ is/);
  assert.match(ask('do you know Rust?').reply, /^Rust isn't on Heagan's list/);
});
test('suggested questions reach the right topic', () => {
  assert.match(ask('Who is Heagan?').reply, /BIO/);
  assert.match(ask('Who are you?').reply, /^I'm Apex.*BIO/s);
  assert.match(ask('Where do you study?').reply, /Software Engineering/);
  assert.match(ask('What tools do you use?').reply, /^Heagan works with/);
  assert.match(ask('What other tools do you use?').reply, /^Heagan works with/);
  assert.match(ask('Show me your projects').reply, /^Here are Heagan's 3 software/);
  assert.match(ask('What else have you made?').reply, /^Here are Heagan's 3 software/);
  assert.match(ask('Show me your software').reply, /^Here are Heagan's 3 software/);
  assert.match(ask('How can I contact you?').reply, /WhatsApp/);
  assert.match(ask('how much do you charge?').reply, /WhatsApp/);
  assert.match(ask('Why Ferrari and F1?').reply, /Ferrari/);
  assert.match(ask('What do you do?').reply, /^I'm Apex.*BIO/s);
});
test('every suggested question gets a real answer', () => {
  const seen = new Set(['Who is Heagan?']);
  for (const q of seen) {
    const result = ask(q, 'lovi');
    assert.doesNotMatch(result.reply, /only answer/, q);
    result.followUps.forEach((f) => seen.add(f));
  }
  assert.ok(seen.size > 6);
  assert.match(ask('does Heagan know Rust?').reply, /^Rust isn't/);
});
test('understands small typing mistakes', () => {
  assert.equal(ask('waht is gutlly').actions[0].to, '/projects#gutly');
  assert.match(ask('show me your porjects').reply, /^Here are Heagan's 3 software/);
  assert.match(ask('how do I contcat you').reply, /WhatsApp/);
});
test('answers follow-up questions about the project just discussed', () => {
  assert.equal(ask('what is lovi?').topic, 'lovi');
  assert.match(ask('Can I try it?', 'lovi').actions[0].href, /^https:/);
  assert.match(ask('Can I try it?', 'scds').reply, /no public link/);
  assert.match(ask('Tell me more', 'gutly').reply, /^• /);
  assert.match(ask('what is gutly?', 'lovi').reply, /poop/);
  assert.match(ask('is this the capital of France', 'lovi').reply, /only answer/);
});
test('hands over the CV', () => {
  assert.equal(ask('can I see your CV?').actions[0].href, '/heagan-cv.pdf');
});
test('carries out commands', () => {
  assert.equal(ask('switch to dark mode').theme, 'dark');
  assert.equal(ask('take me to your projects').go, '/#projects');
});
test('declines off-topic questions, even when they contain "hi" inside a word', () => {
  assert.match(ask('is this the capital of France').reply, /only answer/);
  assert.match(ask('').reply, /only answer/);
  assert.doesNotMatch(ask('do you know how to cook?').reply, /how to cook/);
});
