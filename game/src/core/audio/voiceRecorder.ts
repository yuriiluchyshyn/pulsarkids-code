/**
 * The child's voice for «Читайко» (Game Spec & Speech Architecture v1.0 §2.2): recorded as 16 kHz mono 16-bit PCM —
 * what every browser can make (iPhones included) and what the speech service reads without converting — and handed
 * over as one Blob. Nothing is kept: the recording lives in memory until it is sent, and the server drops it too.
 *
 * Recording stops by itself 1.5 s after the child stopped speaking (once they have spoken), or after 8 s; the
 * child's «Готово» stops it at once. `level` (0–1) is the loudness right now — for the sound wave on the button.
 */

/** The rate the server expects (`Stt.SAMPLE_RATE_HZ`). */
export const READ_RATE = 16_000;
const MAX_MS = 8000;
const QUIET_AFTER_SPEECH_MS = 1500;
/** Louder than this is speech (RMS of a frame). */
const SPEECH_LEVEL = 0.03;
const FRAME = 4096;

export interface Recording {
  /** Stop now (the child's «Готово»). */
  stop: () => void;
  /** The recording, once it has stopped; `null` when nothing was spoken at all. */
  done: Promise<Blob | null>;
}

type WithWebkit = typeof window & { webkitAudioContext?: typeof AudioContext };

/** Ask for the microphone. Rejects with the browser's error when it is refused or missing. */
export async function openMicrophone(): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
}

/** Squeeze `input` (at `rate`) down to 16 kHz by averaging, and turn it into 16-bit integers. */
export function toPcm16(input: Float32Array, rate: number): Int16Array<ArrayBuffer> {
  const ratio = rate / READ_RATE;
  const length = Math.floor(input.length / ratio);
  const out = new Int16Array(new ArrayBuffer(length * 2));
  for (let i = 0; i < length; i += 1) {
    const from = Math.floor(i * ratio);
    const to = Math.min(input.length, Math.floor((i + 1) * ratio));
    let sum = 0;
    for (let j = from; j < to; j += 1) sum += input[j];
    const v = Math.max(-1, Math.min(1, sum / Math.max(1, to - from)));
    out[i] = v < 0 ? v * 0x8000 : v * 0x7fff;
  }
  return out;
}

/** Record from `stream` until it is stopped or falls quiet. `onLevel` hears the loudness of every frame. */
export function record(stream: MediaStream, onLevel?: (level: number) => void): Recording {
  const Ctx = window.AudioContext ?? (window as WithWebkit).webkitAudioContext!;
  const ctx = new Ctx();
  const source = ctx.createMediaStreamSource(stream);
  // ScriptProcessor is old but everywhere (an AudioWorklet needs a module file of its own); a few seconds are fine.
  const node = ctx.createScriptProcessor(FRAME, 1, 1);
  const chunks: Float32Array[] = [];
  const started = performance.now();
  let spokeAt = 0;
  let stopped = false;
  let finish: (blob: Blob | null) => void = () => {};
  const done = new Promise<Blob | null>((resolve) => (finish = resolve));

  const stop = () => {
    if (stopped) return;
    stopped = true;
    node.disconnect();
    source.disconnect();
    stream.getTracks().forEach((track) => track.stop());
    void ctx.close();
    if (spokeAt === 0) {
      finish(null);
      return;
    }
    const total = chunks.reduce((n, c) => n + c.length, 0);
    const all = new Float32Array(total);
    let at = 0;
    for (const c of chunks) {
      all.set(c, at);
      at += c.length;
    }
    const pcm = toPcm16(all, ctx.sampleRate);
    finish(new Blob([pcm], { type: 'application/octet-stream' }));
  };

  node.onaudioprocess = (e) => {
    if (stopped) return;
    const frame = new Float32Array(e.inputBuffer.getChannelData(0));
    chunks.push(frame);
    let sum = 0;
    for (let i = 0; i < frame.length; i += 1) sum += frame[i] * frame[i];
    const level = Math.sqrt(sum / frame.length);
    onLevel?.(Math.min(1, level * 8));
    const now = performance.now();
    if (level > SPEECH_LEVEL) spokeAt = now;
    if (now - started > MAX_MS || (spokeAt > 0 && now - spokeAt > QUIET_AFTER_SPEECH_MS)) stop();
  };
  source.connect(node);
  // The node only runs while connected to the output; it writes silence there.
  node.connect(ctx.destination);
  return { stop, done };
}
