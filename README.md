# Night Shift Relay

Night Shift Relay is a browser-based animated mystery show. Start playback once to run it continuously. Broadcast view shows the 16:9 stage for OBS. Record case captures the stage with the mixed voices, sound effects, and burned-in captions.

The deployed show includes the [broadcast guide](dist/broadcast-guide.html). The studio source is in `dist/`. Serve that directory over HTTP locally. For example, from the project directory run `py -m http.server 4198 --bind 127.0.0.1 --directory dist` and open `http://127.0.0.1:4198/`.

Run `node --test relay.test.mjs` to verify case solutions, content diversity, mastered voices, and autonomous playback. The premiere scripts are in `dist/feature-cases.mjs`, the ongoing missions are in `dist/new-dispatch.mjs`, and the six evidence generators are in `dist/episodes.mjs`. The next unused case is saved in the browser so a reload resumes the programme without replaying an episode that had started.

The first 12 episodes have pre-rendered audio. The browser loads pinned [Kokoro.js 1.2.1](https://www.npmjs.com/package/kokoro-js/v/1.2.1) from jsDelivr and the pinned [Kokoro-82M ONNX model](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/tree/1939ad2a8e416c0acfeecc08a694d14ef25f2231) from the same host as the show. The model download is about 92 MB. The worker renders the ongoing dispatches locally and transfers complete lines before playback. It uses no cloud inference, account, or API token. The model license is in `dist/models/relay-kokoro/LICENSE`. The generated set and transparent cast sheet are in `dist/assets/`.

On GitHub Pages, publish the contents of `dist/` at the root of the `gh-pages` branch. On Render, use a Static Site with `dist` as the publish directory. The app includes all browser assets and runs without a web service.
