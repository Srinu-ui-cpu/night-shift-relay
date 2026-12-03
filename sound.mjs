const quieter = (gain, value, time) => gain.gain.setTargetAtTime(value, time, .035);

export function createSound() {
  let context;
  let mix;
  let monitor;
  let destination;
  let bed;
  let analyser;
  let current;
  let muted = false;
  const levels = new Float32Array(128);

  function tone(frequency, output) {
    const oscillator = context.createOscillator();
    oscillator.frequency.value = frequency;
    oscillator.connect(output);
    return oscillator;
  }

  return {
    async unlock() {
      if (!context) {
        context = new AudioContext();
        mix = context.createDynamicsCompressor();
        monitor = context.createGain();
        monitor.gain.value = muted ? 0 : .85;
        destination = context.createMediaStreamDestination();
        mix.connect(monitor).connect(context.destination);
        mix.connect(destination);
        analyser = context.createAnalyser();
        analyser.fftSize = levels.length;
        analyser.connect(mix);
        bed = context.createGain();
        bed.gain.value = 0;
        bed.connect(mix);
        for (const frequency of [55, 82.41]) tone(frequency, bed).start();
      }
      if (context.state !== 'running') await context.resume();
    },
    pause() {
      if (context?.state === 'running') return context.suspend();
    },
    get audioTrack() { return destination?.stream.getAudioTracks()[0]; },
    setMuted(value) {
      muted = value;
      if (monitor) quieter(monitor, muted ? 0 : .85, context.currentTime);
    },
    setRunning(running) {
      if (bed) quieter(bed, running ? .008 : 0, context.currentTime);
    },
    stopSpeech() {
      if (current) {
        current.stop();
        current = null;
      }
    },
    speak({ samples, sampleRate }) {
      const buffer = context.createBuffer(1, samples.length, sampleRate);
      buffer.copyToChannel(samples, 0);
      const source = context.createBufferSource();
      source.buffer = buffer;
      const level = context.createGain();
      let peak = .01;
      for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
      level.gain.value = Math.min(1.35, .85 / peak);
      source.connect(level).connect(analyser);
      source.onended = () => {
        source.disconnect();
        level.disconnect();
        if (current === source) current = null;
      };
      current = source;
      source.start();
      return Math.max(2500, buffer.duration * 1000 + 620);
    },
    cue(phase) {
      if (!context || !['OPEN', 'THINK', 'REVEAL'].includes(phase)) return;
      const now = context.currentTime;
      const gain = context.createGain();
      gain.gain.setValueAtTime(.001, now);
      gain.gain.exponentialRampToValueAtTime(.07, now + .025);
      gain.gain.exponentialRampToValueAtTime(.001, now + .32);
      gain.connect(mix);
      const oscillator = tone(phase === 'REVEAL' ? 523.25 : phase === 'THINK' ? 293.66 : 392, gain);
      oscillator.onended = () => gain.disconnect();
      oscillator.start(now);
      oscillator.stop(now + .34);
    },
    level() {
      if (!analyser) return 0;
      analyser.getFloatTimeDomainData(levels);
      let squares = 0;
      for (const sample of levels) squares += sample * sample;
      return Math.sqrt(squares / levels.length);
    },
  };
}
