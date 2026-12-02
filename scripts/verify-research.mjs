import assert from 'node:assert/strict';
import { bibliography, caseStudies, decade, legalTopics, source, studies, technologies, verificationItems } from '../app/research.ts';
import { additionalScenarios } from '../app/exercises.ts';

assert.equal(new Set(bibliography.map(item => item.id)).size, bibliography.length, 'Reference IDs must be unique');
assert.equal(new Set(caseStudies.map(item => item.id)).size, caseStudies.length, 'Case IDs must be unique');
assert.deepEqual(decade.map(item => item.year), Array.from({ length: 10 }, (_, i) => 2016 + i));
assert.equal(decade[0].complaints, 298728);
assert.equal(decade.at(-1).complaints, 1008597);
assert.equal(decade.at(-1).lossBillions, 20.877);
for (const row of decade) {
  assert(Number.isSafeInteger(row.complaints) && row.complaints > 0);
  assert(row.lossBillions > 0);
  assert(source(row.source).kind === 'Government report');
}
for (let i = 1; i < bibliography.length; i++) {
  const a = bibliography[i - 1], b = bibliography[i];
  assert((a.author.localeCompare(b.author) || a.year.localeCompare(b.year) || a.title.localeCompare(b.title)) <= 0, 'Bibliography must remain alphabetized');
}
const ids = [...legalTopics.flatMap(item => item.refs), ...technologies.flatMap(item => item.refs), ...studies.map(item => item.ref), ...verificationItems.map(item => item.ref), ...additionalScenarios.map(item => item.ref)];
ids.forEach(id => assert(source(id)));
for (const item of bibliography) {
  assert(new URL(item.url).protocol === 'https:');
  assert(!/wikipedia|reddit|chatgpt|twitter|facebook/i.test(item.url));
}
for (const item of caseStudies) {
  assert(bibliography.some(ref => ref.url === item.source));
  for (const field of ['status', 'mechanism', 'impact', 'lesson', 'limit']) assert(item[field]?.length > 20, `${item.id} needs ${field}`);
  for (const field of ['location', 'target', 'channel', 'aiEvidence']) assert(item[field]?.length > 10, `${item.id} needs ${field}`);
  assert.equal(item.sequence.length, 3);
  assert(item.sequence.every(step => step.title.length > 5 && step.detail.length > 50));
}
for (const scenario of additionalScenarios) {
  assert.equal(scenario.turns.length, 3);
  for (const turn of scenario.turns) assert.equal(turn.choices.length, turn.feedback.length);
}
assert.throws(() => source('missing-reference'));
console.log(`Verified ${bibliography.length} references, ${caseStudies.length} case/campaign records, ${studies.length} study summaries, ten annual data points and exercise references.`);
