export function createArchiveAudio(muted = false) {
  let context;
  const voice = (frequency, duration, delay = 0, type = 'sine', volume = 0.045) => {
    if (muted) return;
    try {
      context ||= new (window.AudioContext || window.webkitAudioContext)();
      if (context.state === 'suspended') context.resume();
      const oscillator = context.createOscillator(), envelope = context.createGain();
      const start = context.currentTime + delay;
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);
      oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.85, start + duration);
      envelope.gain.setValueAtTime(0, start);
      envelope.gain.linearRampToValueAtTime(volume, start + 0.008);
      envelope.gain.exponentialRampToValueAtTime(0.001, start + duration);
      oscillator.connect(envelope).connect(context.destination);
      oscillator.start(start); oscillator.stop(start + duration + 0.02);
    } catch { /* Sound never blocks a run. */ }
  };
  return {
    setMuted(value) { muted = value; },
    unlock() { voice(80, 0.01, 0, 'sine', 0.001); },
    play(name, step = 0) {
      if (name === 'step') voice(step % 2 ? 170 : 210, 0.055, 0, 'triangle', 0.014);
      if (name === 'bump') voice(65, 0.09, 0, 'triangle', 0.035);
      if (name === 'pearl') { voice(690, 0.16); voice(1035, 0.23, 0.07); }
      if (name === 'key') [440, 660, 880].forEach((f, i) => voice(f, 0.22, i * 0.07, 'triangle'));
      if (name === 'gate') [160, 240, 480].forEach((f, i) => voice(f, 0.2, i * 0.065, 'triangle'));
      if (name === 'pulse') [330, 495, 660, 990].forEach((f, i) => voice(f, 0.3, i * 0.08));
      if (name === 'alarm') { voice(175, 0.23, 0, 'sawtooth', 0.025); voice(130, 0.25, 0.17, 'triangle'); }
      if (name === 'win') [392, 494, 587, 784, 988, 1174].forEach((f, i) => voice(f, 0.38, i * 0.11, 'triangle'));
    },
  };
}
