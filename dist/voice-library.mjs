export function createVoiceLibrary(onProgress) {
  const cases = new Map();
  const requests = new Map();
  let worker;
  let minimumSeed = 0;
  let primed = false;
  const prepared = new Map();

  async function getPremiere(episode) {
    const root = new URL(`./assets/voice-cases/${episode.featureIndex}`, import.meta.url).href;
    const [notes, data] = await Promise.all([
      fetch(`${root}.json`, { signal: AbortSignal.timeout(15000) }).then(response => response.ok ? response.json() : null),
      fetch(`${root}.pcm`, { signal: AbortSignal.timeout(15000) }).then(response => response.ok ? response.arrayBuffer() : null),
    ]);
    if (!notes || !data || notes.length !== episode.beats.length) return false;
    const pcm = new Int16Array(data);
    if (notes.some((note, index) => episode.beats[index].actor && (note?.text !== episode.beats[index].text || note.offset + note.length > pcm.length))) return false;
    if (episode.seed < minimumSeed) return true;
    cases.set(episode.seed, notes.map(note => note ? {
      sampleRate: note.sampleRate,
      samples: Float32Array.from(pcm.subarray(note.offset, note.offset + note.length), sample => sample / 32768),
    } : null));
    return true;
  }

  function failAll(error) {
    worker?.terminate();
    worker = undefined;
    primed = false;
    for (const request of requests.values()) {
      clearTimeout(request.watchdog);
      request.reject(error);
    }
    requests.clear();
  }

  function startWorker() {
    worker = new Worker(new URL('./voice-worker.mjs', import.meta.url), { type: 'module' });
    worker.addEventListener('error', event => failAll(new Error(event.message || 'The voice engine could not start.')));
    worker.addEventListener('message', ({ data }) => {
      if ('percent' in data) { onProgress?.(data.percent); return; }
      const request = requests.get(data.seed);
      if (!request) return;
      requests.delete(data.seed);
      clearTimeout(request.watchdog);
      if (data.error) { request.reject(new Error(data.error)); return; }
      cases.set(data.seed, data.parts);
      request.resolve();
    });
  }

  function fromWorker(episode) {
    if (episode.seed < minimumSeed) return Promise.reject(new DOMException('Case skipped', 'AbortError'));
    if (requests.has(episode.seed)) return requests.get(episode.seed).promise;
    try { if (!worker) startWorker(); }
    catch (error) { return Promise.reject(error); }
    let resolve;
    let reject;
    const promise = new Promise((success, failure) => { resolve = success; reject = failure; });
    const watchdog = setTimeout(() => failAll(new Error('Voice preparation timed out.')), 180000);
    requests.set(episode.seed, { promise, resolve, reject, watchdog });
    worker.postMessage({ seed: episode.seed, beats: episode.beats });
    return promise;
  }

  return {
    get(seed, index) { return cases.get(seed)?.[index]; },
    ready(seed) { return cases.has(seed); },
    prime() {
      if (primed) return;
      try {
        if (!worker) startWorker();
        worker.postMessage({ prime: true });
        primed = true;
      } catch { /* a subsequent case can retry */ }
    },
    prepare(episode) {
      if (cases.has(episode.seed)) return undefined;
      if (episode.featureIndex === undefined) return fromWorker(episode);
      if (!prepared.has(episode.seed)) {
        const request = getPremiere(episode).catch(() => false).then(found => found ? undefined : fromWorker(episode));
        prepared.set(episode.seed, request);
        request.then(() => prepared.delete(episode.seed), () => prepared.delete(episode.seed));
      }
      return prepared.get(episode.seed);
    },
    trim(seed) {
      minimumSeed = Math.max(minimumSeed, seed);
      for (const previous of cases.keys()) if (previous < seed - 1) cases.delete(previous);
      for (const [pending, request] of requests) {
        if (pending >= seed) continue;
        requests.delete(pending);
        clearTimeout(request.watchdog);
        worker?.postMessage({ cancel: pending });
        request.reject(new DOMException('Case skipped', 'AbortError'));
      }
    },
  };
}
