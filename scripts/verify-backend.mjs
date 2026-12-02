import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { validateReferenceWav } from '../app/lib/voice-demo.ts';
const base = process.env.TEST_BASE_URL || 'http://localhost:3000';

function reference(seconds = 5) {
  const bytes = Buffer.alloc(44 + 24000 * 2 * seconds);
  bytes.write('RIFF'); bytes.writeUInt32LE(bytes.length - 8, 4); bytes.write('WAVEfmt ', 8);
  bytes.writeUInt32LE(16, 16); bytes.writeUInt16LE(1, 20); bytes.writeUInt16LE(1, 22);
  bytes.writeUInt32LE(24000, 24); bytes.writeUInt32LE(48000, 28); bytes.writeUInt16LE(2, 32); bytes.writeUInt16LE(16, 34);
  bytes.write('data', 36); bytes.writeUInt32LE(bytes.length - 44, 40);
  return bytes;
}
assert.equal(validateReferenceWav(reference()).seconds, 5);
assert.throws(() => validateReferenceWav(reference(2)), /between 3 and 20/);
assert.throws(() => validateReferenceWav(reference(21)), /between 3 and 20/);
assert.throws(() => validateReferenceWav(Buffer.from('not audio')));
const truncated = reference(); truncated.writeUInt32LE(9_000_000, 40);
assert.throws(() => validateReferenceWav(truncated), /incomplete/);
const stereo = reference(); stereo.writeUInt16LE(2, 22);
assert.throws(() => validateReferenceWav(stereo));

const all = await (await fetch(`${base}/api/cases`)).json();
assert.equal(all.total, 6);
for (const record of all.records) {
  assert.equal(record.sequence.length, 3);
  assert(record.aiEvidence.length > 50);
  const response = await fetch(`${base}/api/cases/${record.id}`);
  assert.equal(response.status, 200);
  assert.deepEqual((await response.json()).record, record);
}
assert.equal((await fetch(`${base}/api/cases/missing`)).status, 404);
assert.equal((await fetch(`${base}/api/cases?topic=unknown`)).status, 400);
assert.equal((await fetch(`${base}/api/cases?q=${'x'.repeat(121)}`)).status, 400);
assert.equal((await (await fetch(`${base}/api/cases?q=missouri`)).json()).total, 1);
assert.equal((await (await fetch(`${base}/api/cases?q=not-a-real-case`)).json()).total, 0);
const voices = await (await fetch(`${base}/api/cases?topic=voice-cloning`)).json();
assert.equal(voices.total, 5);
assert(voices.records.every(item => item.technologies.includes('voice-cloning')));

const availability = await fetch(`${base}/api/voice`);
assert.equal(availability.status, 200);
assert.equal(availability.headers.get('cache-control'), 'no-store');
const status = await availability.json();
assert.equal(status.scenarios.length, 3);
assert.equal((await fetch(`${base}/api/voice`, { method: 'POST' })).status, 403);
assert.equal((await fetch(`${base}/api/voice`, { method: 'POST', headers: { Origin: 'https://elsewhere.example' } })).status, 403);
assert.equal((await fetch(`${base}/api/voice`, { method: 'POST', headers: { Origin: base, 'Content-Type': 'application/json' }, body: '{}' })).status, 415);
assert.equal((await fetch(`${base}/api/voice`, { method: 'POST', headers: { Origin: base, 'Content-Type': 'multipart/form-data; boundary=missing' }, body: 'invalid' })).status, 400);
function form(audio, overrides = {}) {
  const data = new FormData();
  data.set('reference', new File([audio], 'reference.wav', { type: 'audio/wav' }));
  Object.entries({ transcript: 'This is a synthetic test voice. I am reading a short sentence for a classroom audio demonstration.', consent: 'true', scenario: 'verification', ...overrides }).forEach(([key, value]) => data.set(key, value));
  return data;
}
for (const [audio, overrides] of [[reference(), { consent: 'false' }], [reference(), { scenario: 'custom-prompt' }], [reference(), { transcript: '' }], [Buffer.from('broken'), {}]]) {
  const result = await fetch(`${base}/api/voice`, { method: 'POST', headers: { Origin: base }, body: form(audio, overrides) });
  assert.equal(result.status, 400, await result.text());
}
const oversized = await fetch(`${base}/api/voice`, { method: 'POST', headers: { Origin: base }, body: form(Buffer.alloc(4 * 1024 * 1024)) });
assert.equal(oversized.status, 413);

if (process.argv.includes('--generate')) {
  assert(status.available, status.reason);
  const input = await readFile('.local/qa/synthetic-reference.wav');
  validateReferenceWav(input);
  const started = Date.now();
  const result = await fetch(`${base}/api/voice`, { method: 'POST', headers: { Origin: base }, body: form(input) });
  if (!result.ok) throw new Error(`Generation ${result.status}: ${await result.text()}`);
  assert.equal(result.headers.get('content-type'), 'audio/wav');
  assert.match(result.headers.get('x-audio-disclosure'), /AI-generated/);
  const audio = Buffer.from(await result.arrayBuffer());
  assert.equal(audio.toString('ascii', 0, 4), 'RIFF');
  assert(audio.length > 48000);
  await writeFile('.local/qa/ai-generated-clone.wav', audio);
  console.log(`Real Qwen Base clone: ${audio.length} bytes, ${((Date.now() - started) / 1000).toFixed(1)}s; output in .local/qa/ai-generated-clone.wav.`);
}
console.log('Verified catalog list/detail/search/filter endpoints, invalid query handling, voice consent/scenario/upload validation and no-store responses.');
