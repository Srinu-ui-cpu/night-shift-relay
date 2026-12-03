import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const episodes = new URL('./dist/episodes.mjs', import.meta.url);
const player = new URL('./dist/player.mjs', import.meta.url);

test('generated cases have one solution and reveal it after the audience gets the clues', async () => {
  assert.ok(existsSync(episodes), 'Missing episode engine');
  const { buildEpisode } = await import(episodes);
  const formats = new Set();
  const results = new Set();
  for (let seed = 0; seed < 6000; seed++) {
    const episode = buildEpisode(seed);
    const { format, candidates, target, answer } = episode;
    formats.add(format);
    results.add(JSON.stringify([format, candidates, target]));
    const totals = candidates.map(row => row.values.reduce((sum, value) => sum + value, 0));
    const times = candidates.map(row => row.values[0] - row.values[1]);
    const correct = candidates.flatMap(({ label, values }, index) => {
      const fits = {
        route: () => totals[index] === Math.min(...totals),
        balance: () => totals[index] === target,
        clock: () => times[index] === Math.min(...times),
        checksum: () => totals[index] % 7 === target,
        filter: () => values.every(value => value >= target[0] && value <= target[1]),
        schedule: () => values[0] === Array.from({ length: target[0] * target[1] }, (_, i) => i + 1).find(n => n % target[0] === 0 && n % target[1] === 0),
      }[format]();
      return fits ? [label] : [];
    });
    assert.deepEqual(correct, [answer], `${format}, case ${seed}`);
    const think = episode.beats.findIndex(beat => beat.phase === 'THINK');
    const reveal = episode.beats.findIndex(beat => beat.phase === 'REVEAL');
    assert.ok(think > 0 && reveal > think);
    assert.ok(episode.beats[think].ms >= 5000);
    assert.match(episode.beats[reveal].text, new RegExp(answer));
    assert.ok(episode.beats.every(beat => beat.text.length <= 175));
  }
  assert.equal(formats.size, 6);
  assert.ok(results.size >= 5520, `${results.size} distinct evidence boards`);
  assert.deepEqual(buildEpisode(52), buildEpisode(52));
});

test('playback advances on its own and pauses or skips without duplicate timers', async () => {
  assert.ok(existsSync(player), 'Missing playback scheduler');
  const { createPlayer } = await import(player);
  const scheduled = new Map();
  const trace = [];
  let counter = 0;
  const series = createPlayer({
    makeEpisode: seed => ({ seed, beats: [{ text: 'opening' }, { text: 'closing' }] }),
    initialSeed: 20,
    showBeat: (episode, index) => { trace.push([episode.seed, index]); return 20; },
    setTimer: callback => { scheduled.set(++counter, callback); return counter; },
    clearTimer: id => scheduled.delete(id),
  });
  const tick = () => {
    assert.equal(scheduled.size, 1);
    const [id, callback] = scheduled.entries().next().value;
    scheduled.delete(id);
    callback();
  };
  series.play();
  series.play();
  tick();
  tick();
  series.pause();
  assert.equal(scheduled.size, 0);
  series.next();
  assert.equal(scheduled.size, 0);
  series.play();
  tick();
  assert.deepEqual(trace, [[20, 0], [20, 1], [21, 0], [22, 0], [22, 1]]);
});

test('pausing freezes the clock and resuming keeps the same line and remaining time', async () => {
  const { createPlayer } = await import(player);
  let now = 0;
  let wait;
  let displayed = 0;
  const series = createPlayer({
    makeEpisode: seed => ({ seed, beats: [{ text: 'a' }, { text: 'b' }] }),
    initialSeed: 0,
    showBeat: () => { displayed++; return 2000; },
    now: () => now,
    setTimer: (_, delay) => { wait = delay; return 1; },
    clearTimer: () => { wait = null; },
  });
  series.play();
  now = 850;
  series.pause();
  now = 9850;
  assert.equal(series.remaining, 1150);
  assert.equal(wait, null);
  series.play();
  assert.equal(wait, 1150);
  assert.equal(displayed, 1);
});

test('the first 390 cases cover a distinct combination of mystery and serial story', async () => {
  const { buildEpisode } = await import(episodes);
  const pairings = new Set();
  for (let seed = 0; seed < 390; seed++) {
    const current = buildEpisode(seed);
    const bulletin = current.beats.find(beat => beat.phase === 'LOG');
    assert.ok(bulletin?.text);
    pairings.add(`${current.title}/${bulletin.text}`);
  }
  assert.equal(pairings.size, 390);
});

test('an episode starts only after its audio is buffered and a paused load cannot start playback', async () => {
  const { createPlayer } = await import(player);
  const shown = [];
  const waiting = [];
  let complete;
  let ready = false;
  const buffered = new Promise(resolve => { complete = resolve; });
  const series = createPlayer({
    makeEpisode: seed => ({ seed, beats: [{ text: 'case' }] }),
    initialSeed: 8,
    prepareEpisode: () => ready ? undefined : buffered,
    showWaiting: episode => waiting.push(episode.seed),
    showBeat: episode => { shown.push(episode.seed); return 1000; },
    setTimer: () => 1,
    clearTimer: () => {},
  });
  series.play();
  assert.deepEqual(waiting, [8]);
  assert.deepEqual(shown, []);
  series.pause();
  ready = true;
  complete();
  await buffered;
  assert.deepEqual(shown, []);
  series.play();
  assert.deepEqual(shown, [8]);
});

test('the premiere block has twelve distinct feature stories before the generated cases', async () => {
  const { buildProgrammeCase } = await import('./dist/programme.mjs');
  const premieres = Array.from({ length: 12 }, (_, seed) => buildProgrammeCase(seed));
  assert.equal(new Set(premieres.map(episode => episode.title)).size, 12);
  for (const episode of premieres) {
    assert.equal(episode.topic, 'Feature mystery');
    assert.ok(episode.hook && episode.beats[0].actor);
    assert.ok(episode.beats.find(beat => beat.phase === 'REVEAL'));
    assert.ok(episode.candidates.some(candidate => candidate.label === episode.answer));
  }
  assert.notEqual(buildProgrammeCase(12).topic, 'Feature mystery');
  assert.notEqual(buildProgrammeCase(83).title, premieres[0].title);
});

test('continuous programming has no reruns across 60,000 distinct setups', async () => {
  const { buildProgrammeCase } = await import('./dist/programme.mjs');
  const setups = new Set();
  const earlyTitles = new Set();
  for (let seed = 12; seed < 60012; seed++) {
    const episode = buildProgrammeCase(seed);
    assert.equal(episode.featureIndex, undefined);
    const [opening, incident] = episode.beats;
    const scene = `${episode.title}/${opening.text}/${incident.text}`;
    assert.ok(!setups.has(scene), `Repeated premise at case ${seed + 1}`);
    setups.add(scene);
    if (seed < 1500) earlyTitles.add(episode.title);
    assert.ok(episode.beats.every(beat => beat.text.length <= 175));
  }
  assert.equal(earlyTitles.size, 1488);
});

test('the mastered premiere audio matches the scripts and has a signal on every spoken line', async () => {
  const { featureCases } = await import('./dist/feature-cases.mjs');
  for (const [index, feature] of featureCases.entries()) {
    const file = suffix => new URL(`./dist/assets/voice-cases/${index}.${suffix}`, import.meta.url);
    const notes = JSON.parse(await readFile(file('json'), 'utf8'));
    const pcm = await readFile(file('pcm'));
    let position = 0;
    for (const [beatIndex, beat] of feature.beats.entries()) {
      const line = notes[beatIndex];
      if (!beat.actor) { assert.equal(line, null); continue; }
      assert.equal(line.text, beat.text);
      assert.equal(line.offset, position);
      assert.equal(line.sampleRate, 24000);
      assert.ok(line.length > line.sampleRate);
      let squares = 0;
      for (let sample = 0; sample < line.length; sample++) {
        squares += (pcm.readInt16LE((position + sample) * 2) / 32768) ** 2;
      }
      assert.ok(Math.sqrt(squares / line.length) > .01);
      position += line.length;
    }
    assert.equal(position * 2, pcm.length);
  }
});
