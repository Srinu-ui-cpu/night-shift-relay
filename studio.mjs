import { buildProgrammeCase } from './programme.mjs';
import { createPlayer } from './player.mjs';
import { createSound } from './sound.mjs';
import { createStage } from './stage.mjs';
import { createVoiceLibrary } from './voice-library.mjs';

const find = name => document.getElementById(name);
const canvas = find('programme');
const play = find('play');
const record = find('record');
const voiceStatus = find('voice-status');
const result = find('record-result');
const sound = createSound();
const state = { episode: null, beat: null, running: false, remaining: 0, time: 0, audioLevel: 0 };
const mediaFormats = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];
const recordType = 'MediaRecorder' in window && 'captureStream' in canvas && mediaFormats.find(type => MediaRecorder.isTypeSupported(type));
const seedKey = 'night-shift-relay-programme';
let activeRecording;
let lastRecordingUrl;
let action = false;
let assetsReady = false;
let waitingForVoices = false;
let voiceFailed = false;
let exitTimer;

const voices = createVoiceLibrary(percent => {
  voiceStatus.textContent = `Downloading the voice model to this browser · ${Math.min(100, percent)}%`;
});

function startingSeed() {
  try {
    const value = Number(localStorage.getItem(seedKey));
    return Number.isSafeInteger(value) && value >= 0 && value < 4294967295 ? value : 0;
  } catch { return 0; }
}

function displayEpisode(episode) {
  state.episode = episode;
  find('case-title').textContent = episode.title;
  find('case-topic').textContent = episode.topic;
  find('case-hook').textContent = episode.hook ?? '';
  find('case-hook').hidden = !episode.hook;
  const lineup = find('lineup');
  lineup.replaceChildren();
  for (let index = 1; index <= 3; index++) {
    const upcoming = buildProgrammeCase(episode.seed + index);
    const row = document.createElement('li');
    const number = document.createElement('span');
    number.textContent = String(upcoming.seed + 1).padStart(3, '0');
    row.append(number, document.createTextNode(upcoming.title));
    lineup.append(row);
  }
}

function setCaption(beat) {
  state.beat = beat;
  find('speaker').textContent = beat?.actor ?? (beat?.phase === 'THINK' ? 'Your turn' : 'Dispatch');
  find('line').textContent = beat?.text ?? 'Start the show to open the next dispatch.';
  find('caption').textContent = beat ? `${beat.actor ? `${beat.actor}. ` : ''}${beat.text}` : '';
}

function showBeat(episode, index) {
  if (index === 0) {
    if (activeRecording && activeRecording.seed !== episode.seed) stopRecording();
    displayEpisode(episode);
    savePosition(episode);
    waitingForVoices = false;
    voiceFailed = false;
    voices.trim(episode.seed);
    if (episode.featureIndex >= 2) voices.prime();
    voices.prepare(buildProgrammeCase(episode.seed + 1))?.catch(() => {});
    voiceStatus.textContent = 'Both voices rendered locally for this case.';
    syncControls();
  }
  const beat = episode.beats[index];
  setCaption(beat);
  sound.stopSpeech();
  sound.cue(beat.phase);
  let length = beat.ms ?? Math.max(3500, beat.text.split(/\s+/).length * 420);
  if (beat.actor) {
    try { length = sound.speak(voices.get(episode.seed, index)); }
    catch {
      voiceStatus.textContent = 'A voice line could not play. The show is continuing with captions.';
    }
  }
  return length;
}

function savePosition(episode) {
  try { localStorage.setItem(seedKey, String(episode.seed % 4294967295)); } catch { /* optional persistence */ }
}

function failedToBuffer() {
  waitingForVoices = false;
  voiceFailed = true;
  sound.setRunning(false);
  voiceStatus.textContent = 'The voice model could not finish. Check your connection, then select Retry show.';
  syncControls();
}

const player = createPlayer({
  makeEpisode: buildProgrammeCase,
  initialSeed: startingSeed(),
  showBeat,
  prepareEpisode: episode => voices.prepare(episode),
  showWaiting(episode) {
    if (activeRecording && activeRecording.seed !== episode.seed) stopRecording();
    waitingForVoices = true;
    voiceFailed = false;
    displayEpisode(episode);
    setCaption(null);
    voiceStatus.textContent = 'Preparing complete voice lines for the next case…';
    syncControls();
  },
  onError: failedToBuffer,
});
displayEpisode(player.episode);
setCaption(null);

function syncControls() {
  state.running = player.running;
  play.disabled = !assetsReady || action;
  play.textContent = assetsReady ? (state.running ? 'Pause show' : voiceFailed ? 'Retry show' : 'Start show') : 'Loading studio…';
  find('stage-start').disabled = play.disabled;
  find('stage-start').hidden = !document.body.classList.contains('broadcast') || state.running;
  const status = find('show-status');
  status.textContent = waitingForVoices && state.running ? 'Buffering' : state.running ? 'Playing' : 'Standby';
  status.classList.toggle('playing', state.running);
  record.disabled = !assetsReady || !recordType || !voices.ready(player.episode.seed) || action || activeRecording?.recorder.state === 'inactive';
  record.querySelector('b').textContent = activeRecording ? 'Finish recording' : 'Record case';
  record.classList.toggle('active', Boolean(activeRecording));
  document.title = state.running ? 'Night Shift Relay · Playing' : 'Night Shift Relay';
}

async function toggleShow() {
  if (play.disabled) return;
  if (player.running) {
    stopRecording();
    player.pause();
    action = true;
    syncControls();
    try { await sound.pause(); }
    finally {
      action = false;
      if (waitingForVoices) warmStandbyCase();
      else syncControls();
    }
    return;
  }
  action = true;
  syncControls();
  try { await sound.unlock(); }
  catch { voiceStatus.textContent = 'Audio is unavailable. The show will continue with captions.'; }
  sound.setRunning(true);
  player.play();
  action = false;
  syncControls();
}

function setBroadcast(open) {
  clearTimeout(exitTimer);
  document.body.classList.toggle('broadcast', open);
  document.body.classList.remove('show-exit');
  document.documentElement.scrollTop = 0;
  find('exit-broadcast').hidden = !open;
  syncControls();
  if (!open) find('broadcast').focus({ preventScroll: true });
  else if (!player.running) find('stage-start').focus({ preventScroll: true });
}

function showResult(content) {
  result.replaceChildren(content);
  result.hidden = false;
}

function stopRecording() {
  if (activeRecording?.recorder.state === 'recording') {
    activeRecording.recorder.stop();
    syncControls();
  }
}

async function toggleRecording() {
  if (activeRecording) {
    stopRecording();
    return;
  }
  if (record.disabled) return;
  action = true;
  syncControls();
  let videoTrack;
  try {
    await sound.unlock();
    [videoTrack] = canvas.captureStream(30).getVideoTracks();
    const clip = new MediaStream([videoTrack, sound.audioTrack]);
    const recorder = new MediaRecorder(clip, { mimeType: recordType, videoBitsPerSecond: 3000000, audioBitsPerSecond: 128000 });
    const { seed } = player.episode;
    const chunks = [];
    let failed = false;
    recorder.ondataavailable = ({ data }) => { if (data.size) chunks.push(data); };
    recorder.onerror = () => { failed = true; };
    recorder.onstop = () => {
      videoTrack.stop();
      activeRecording = null;
      if (failed || !chunks.length) showResult('Recording could not be saved. OBS can record the browser window and audio.');
      else {
        if (lastRecordingUrl) URL.revokeObjectURL(lastRecordingUrl);
        lastRecordingUrl = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType }));
        const download = document.createElement('a');
        download.href = lastRecordingUrl;
        download.download = `night-shift-relay-case-${seed + 1}.${recorder.mimeType.includes('mp4') ? 'mp4' : 'webm'}`;
        download.textContent = 'Download recorded video';
        showResult(download);
      }
      syncControls();
    };
    recorder.start(1000);
    activeRecording = { recorder, seed };
    showResult('Recording this case. The download will be ready after the closing line.');
    player.pause();
    player.restart();
    sound.setRunning(true);
    player.play();
  } catch {
    videoTrack?.stop();
    showResult('This browser could not start recording. Use OBS to record the browser window and audio.');
  } finally {
    action = false;
    syncControls();
  }
}

play.addEventListener('click', toggleShow);
find('stage-start').addEventListener('click', toggleShow);
find('broadcast').addEventListener('click', () => setBroadcast(true));
find('exit-broadcast').addEventListener('click', () => setBroadcast(false));
canvas.addEventListener('click', () => {
  if (!document.body.classList.contains('broadcast')) return;
  clearTimeout(exitTimer);
  document.body.classList.add('show-exit');
  exitTimer = setTimeout(() => document.body.classList.remove('show-exit'), 2600);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && document.body.classList.contains('broadcast')) setBroadcast(false);
});
find('next').addEventListener('click', () => {
  if (action) return;
  stopRecording();
  sound.stopSpeech();
  player.next();
  voices.trim(player.episode.seed);
  if (!player.running) {
    displayEpisode(player.episode);
    savePosition(player.episode);
    setCaption(null);
    warmStandbyCase();
  }
});
find('mute').addEventListener('click', event => {
  const button = event.currentTarget;
  const mute = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', String(mute));
  button.textContent = mute ? 'Unmute preview' : 'Mute preview';
  sound.setMuted(mute);
});
record.addEventListener('click', toggleRecording);

function warmStandbyCase() {
  const episode = player.episode;
  voiceStatus.textContent = 'Preparing the characters’ voices on this device…';
  Promise.resolve(voices.prepare(episode)).then(() => {
    if (player.episode.seed !== episode.seed || player.running) return;
    voiceFailed = false;
    voiceStatus.textContent = recordType ? 'Both character voices ready.' : 'Voices ready. Use OBS to record in this browser.';
    syncControls();
  }).catch(() => { if (player.episode.seed === episode.seed && !player.running) failedToBuffer(); });
  syncControls();
}

warmStandbyCase();

createStage(canvas).then(draw => {
  assetsReady = true;
  syncControls();
  let lastDraw = -Infinity;
  requestAnimationFrame(function animate(time) {
    if (time - lastDraw >= 31) {
      state.time = time;
      state.remaining = player.remaining;
      state.audioLevel = sound.level();
      draw(state);
      lastDraw = time;
    }
    requestAnimationFrame(animate);
  });
}).catch(() => {
  voiceStatus.textContent = 'The stage artwork could not load. Reload the studio to try again.';
  play.textContent = 'Stage unavailable';
});
