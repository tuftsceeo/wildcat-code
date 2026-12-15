/**
 * @file funSounds.js
 * @description Short, silly sounds made with Web Audio (no sound files):
 * a "boing" when a step is saved and a "ta-da" when a run finishes.
 * Settings > Voice > Fun sounds turns them off; so does Reduce Sound.
 */

let audioContext = null;

/** The shared audio context, made on first use */
const getContext = () => {
    if (typeof window === "undefined") return null;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    if (!audioContext) audioContext = new AudioCtor();
    if (audioContext.state === "suspended") audioContext.resume().catch(() => {});
    return audioContext;
};

/**
 * One note with a quick fade in and out
 *
 * @param {AudioContext} ctx - Audio context
 * @param {Object} note - {type, from, to, start, length}
 * @param {number} level - 0..1
 */
const playNote = (ctx, { type = "triangle", from, to = from, start = 0, length = 0.2 }, level) => {
    const t0 = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t0);
    if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, t0 + length * 0.7);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(Math.max(level, 0.0002), t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + length + 0.05);
};

/** Each sound is a list of notes */
export const FUN_SOUNDS = {
    // A spring: up fast, then a wobble down
    save: [
        { type: "triangle", from: 180, to: 620, length: 0.16 },
        { type: "triangle", from: 620, to: 300, start: 0.14, length: 0.2 },
    ],
    // Ta-da: a short note, then a bright chord
    finish: [
        { type: "square", from: 523, start: 0, length: 0.12 },
        { type: "triangle", from: 659, start: 0.14, length: 0.45 },
        { type: "triangle", from: 784, start: 0.14, length: 0.45 },
        { type: "triangle", from: 1047, start: 0.14, length: 0.5 },
    ],
};

/**
 * Play a fun sound
 *
 * @param {string} name - "save" or "finish"
 * @param {Object} settings - {funSounds, reduceSound, volume (0-100)}
 * @returns {boolean} Whether a sound was played
 */
export const playFunSound = (name, { funSounds = true, reduceSound = false, volume = 80 } = {}) => {
    const notes = FUN_SOUNDS[name];
    if (!notes || !funSounds || reduceSound || volume <= 0) return false;
    const ctx = getContext();
    if (!ctx) return false;
    // Square waves are loud; keep everything gentle
    const level = 0.15 * (Math.min(volume, 100) / 100);
    notes.forEach((note) => playNote(ctx, note, note.type === "square" ? level * 0.5 : level));
    return true;
};
