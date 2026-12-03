import { KokoroTTS } from 'https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm';
import { env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1/+esm';
import { configureModel } from './model-files.mjs';
import { voices } from './voice-cast.mjs';

const localModel = configureModel(env, percent => self.postMessage({ percent }));
env.backends.onnx.wasm.numThreads = 1;
let model;
const queue = [];
let working;

function narrator() {
  if (!model) {
    model = KokoroTTS.from_pretrained(localModel, {
      dtype: 'q8',
      device: 'wasm',
    });
    model.catch(() => { model = undefined; });
  }
  return model;
}

async function renderQueue() {
  if (working) return;
  while (queue.length) {
    const job = queue.shift();
    working = job;
    const { seed, beats } = job;
    try {
      const engine = await narrator();
      const parts = [];
      const transfers = [];
      for (const beat of beats) {
        if (job.cancelled) break;
        if (!beat.actor) { parts.push(null); continue; }
        const line = await engine.generate(beat.text, voices[beat.actor]);
        const samples = new Float32Array(line.audio);
        if (!samples.length || !line.sampling_rate) throw new Error('The voice model returned an empty line.');
        parts.push({ samples, sampleRate: line.sampling_rate });
        transfers.push(samples.buffer);
      }
      if (!job.cancelled) self.postMessage({ seed, parts }, transfers);
    } catch (error) {
      if (!job.cancelled) self.postMessage({ seed, error: String(error?.message ?? error) });
    }
  }
  working = undefined;
}

self.addEventListener('message', ({ data }) => {
  if (data.prime) { narrator().catch(() => {}); return; }
  if ('cancel' in data) {
    if (working?.seed === data.cancel) working.cancelled = true;
    const index = queue.findIndex(job => job.seed === data.cancel);
    if (index >= 0) queue.splice(index, 1);
    return;
  }
  queue.push(data);
  renderQueue();
});
