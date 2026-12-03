const base = new URL('./models/', import.meta.url);
const studioModel = 'relay-kokoro';
const root = new URL(`${studioModel}/`, base);
const model = new URL('onnx/model_quantized.onnx', root);
const manifest = new URL('manifest.json', model);
const upstreamVoice = new URL('https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/voices/');
const network = globalThis.fetch.bind(globalThis);

async function checked(url, options) {
  const response = await network(url, options);
  if (!response.ok) throw new Error(`Could not load voice asset (${response.status}).`);
  return response;
}

async function download(url, bytes) {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await checked(url, { signal: AbortSignal.timeout(30000) });
      const chunk = new Uint8Array(await response.arrayBuffer());
      if (chunk.length !== bytes) throw new Error('A voice model file was incomplete.');
      return chunk;
    } catch (error) {
      if (attempt === 2) throw error;
    }
  }
}

async function loadModel(onProgress) {
  const { total, sha256, shards } = await checked(manifest).then(response => response.json());
  const contents = new Uint8Array(total);
  let offset = 0;
  let loaded = 0;
  const downloads = shards.map(({ name, bytes }) => {
    const start = offset;
    offset += bytes;
    return { name, bytes, start };
  });
  async function nextDownload() {
    while (downloads.length) {
      const { name, bytes, start } = downloads.shift();
      const chunk = await download(new URL(name, model), bytes);
      contents.set(chunk, start);
      loaded += bytes;
      onProgress(Math.floor(100 * loaded / total));
    }
  }
  await Promise.all(Array.from({ length: 5 }, nextDownload));
  const digest = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', contents)), byte => byte.toString(16).padStart(2, '0')).join('');
  if (digest !== sha256) throw new Error('The model download failed its integrity check.');
  return new Response(contents, { headers: { 'Content-Type': 'application/octet-stream', 'Content-Length': String(total) } });
}

export function configureModel(env, onProgress) {
  env.allowLocalModels = true;
  env.allowRemoteModels = false;
  env.localModelPath = base.href;
  globalThis.fetch = (input, options) => {
    const address = input instanceof Request ? input.url : String(input);
    if (address === model.href) return loadModel(onProgress);
    if (address.startsWith(upstreamVoice.href)) {
      return checked(new URL(`voices/${address.slice(upstreamVoice.href.length)}`, root), options);
    }
    return network(input, options);
  };
  return studioModel;
}
