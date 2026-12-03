export function createPlayer({ makeEpisode, initialSeed, showBeat, prepareEpisode, showWaiting, onError, now = () => performance.now(), setTimer = setTimeout, clearTimer = clearTimeout }) {
  let episode = makeEpisode(initialSeed);
  let index = 0;
  let timer;
  let running = false;
  let deadline = 0;
  let pausedFor = null;
  let generation = 0;

  function playBeat() {
    if (index === 0) {
      const pending = prepareEpisode?.(episode);
      if (pending) {
        const attempt = ++generation;
        showWaiting?.(episode);
        pending.then(() => {
          if (running && attempt === generation) schedule(showBeat(episode, index));
        }, error => {
          if (running && attempt === generation) {
            running = false;
            onError?.(error);
          }
        });
        return;
      }
    }
    schedule(showBeat(episode, index));
  }

  function schedule(delay) {
    deadline = now() + delay;
    timer = setTimer(() => {
      timer = undefined;
      index++;
      if (index === episode.beats.length) {
        episode = makeEpisode(episode.seed + 1);
        index = 0;
      }
      playBeat();
    }, delay);
  }

  function clearPlayback() {
    generation++;
    clearTimer(timer);
    timer = undefined;
  }

  return {
    get episode() { return episode; },
    get running() { return running; },
    get remaining() { return running && timer !== undefined ? Math.max(0, deadline - now()) : pausedFor ?? 0; },
    play() {
      if (running) return;
      running = true;
      if (pausedFor === null) playBeat();
      else schedule(pausedFor);
      pausedFor = null;
    },
    pause() {
      if (!running) return;
      pausedFor = timer === undefined ? null : Math.max(0, deadline - now());
      clearPlayback();
      running = false;
    },
    next() {
      clearPlayback();
      episode = makeEpisode(episode.seed + 1);
      index = 0;
      pausedFor = null;
      if (running) playBeat();
    },
    restart() {
      clearPlayback();
      index = 0;
      pausedFor = null;
      if (running) playBeat();
    },
  };
}
