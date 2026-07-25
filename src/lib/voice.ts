// Speech input and output for the AI assistant.
//
// Input:  continuous recognition with live interim transcripts, so the user sees
//         words appear as they speak and long sentences aren't cut off.
// Output: speech synthesis with a preferred-voice picker and a global stop, so a
//         long answer can be interrupted.
//
// Browser support: Chromium has the best SpeechRecognition implementation. Safari
// partially supports it; Firefox does not. `isSpeechSupported()` gates the UI.

type SpeechRecognitionAlternative = { transcript: string; confidence: number };
type SpeechRecognitionResult = { isFinal: boolean; length: number; 0: SpeechRecognitionAlternative };
type SpeechRecognitionResultList = { length: number; [i: number]: SpeechRecognitionResult };

type NativeRecognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: { resultIndex: number; results: SpeechRecognitionResultList }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
};

function ctor(): (new () => NativeRecognition) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as Record<string, unknown>;
  return (w.SpeechRecognition ?? w.webkitSpeechRecognition) as (new () => NativeRecognition) | null;
}

export function isSpeechSupported(): boolean {
  return ctor() !== null;
}

export function isSynthesisSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/** Human-readable reason, since the raw API errors are single words. */
export function describeSpeechError(code: string): string {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return "Microphone permission was blocked. Allow it in your browser's site settings.";
    case "no-speech":
      return "I didn't catch anything — try speaking a little closer to the mic.";
    case "audio-capture":
      return "No microphone was found.";
    case "network":
      return "Speech recognition needs a network connection.";
    case "aborted":
      return "Listening stopped.";
    default:
      return `Speech recognition error: ${code}`;
  }
}

export type Recognizer = {
  start: () => void;
  stop: () => void;
  /** Final transcript for one utterance. */
  onResult: (cb: (text: string) => void) => void;
  /** Live partial transcript, fires many times while speaking. */
  onInterim: (cb: (text: string) => void) => void;
  onError: (cb: (message: string, code: string) => void) => void;
  onEnd: (cb: () => void) => void;
  isRunning: () => boolean;
};

/**
 * `continuous` keeps the session open between sentences, and because Chrome still
 * fires `onend` after a pause we restart automatically until `stop()` is called.
 * Without that restart, hands-free mode dies after the first silence.
 */
export function createRecognizer(lang = "en-US", { continuous = true } = {}): Recognizer {
  const Ctor = ctor();
  if (!Ctor) throw new Error("SpeechRecognition is not available in this browser");

  const recognition = new Ctor();
  recognition.lang = lang;
  recognition.continuous = continuous;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  let onResult: ((t: string) => void) | null = null;
  let onInterim: ((t: string) => void) | null = null;
  let onError: ((m: string, c: string) => void) | null = null;
  let onEnd: (() => void) | null = null;

  let wantRunning = false;
  let running = false;

  recognition.onstart = () => {
    running = true;
  };

  recognition.onresult = (event) => {
    let interim = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      const text = result[0]?.transcript ?? "";
      if (result.isFinal) {
        const finalText = text.trim();
        if (finalText) onResult?.(finalText);
      } else {
        interim += text;
      }
    }
    if (interim.trim()) onInterim?.(interim.trim());
  };

  recognition.onerror = (event) => {
    // A pause in speech isn't a failure worth surfacing while hands-free.
    if (event.error === "no-speech" && wantRunning) return;
    if (event.error === "aborted") return;
    onError?.(describeSpeechError(event.error), event.error);
    if (event.error === "not-allowed" || event.error === "service-not-allowed" || event.error === "audio-capture") {
      wantRunning = false;
    }
  };

  recognition.onend = () => {
    running = false;
    if (wantRunning) {
      // Chrome ends the session on silence; reopen it to stay hands-free.
      try {
        recognition.start();
        running = true;
        return;
      } catch {
        wantRunning = false;
      }
    }
    onEnd?.();
  };

  return {
    start: () => {
      wantRunning = true;
      if (running) return;
      try {
        recognition.start();
      } catch {
        // start() throws if already started — harmless.
      }
    },
    stop: () => {
      wantRunning = false;
      try {
        recognition.stop();
      } catch {
        /* not running */
      }
    },
    onResult: (cb) => { onResult = cb; },
    onInterim: (cb) => { onInterim = cb; },
    onError: (cb) => { onError = cb; },
    onEnd: (cb) => { onEnd = cb; },
    isRunning: () => running,
  };
}

// --- speech output ---------------------------------------------------------

let cachedVoices: SpeechSynthesisVoice[] = [];

function loadVoices(): SpeechSynthesisVoice[] {
  if (!isSynthesisSupported()) return [];
  if (cachedVoices.length) return cachedVoices;
  cachedVoices = speechSynthesis.getVoices();
  return cachedVoices;
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  // Voices load asynchronously in Chrome; refresh the cache when they arrive.
  speechSynthesis.onvoiceschanged = () => {
    cachedVoices = speechSynthesis.getVoices();
  };
}

/** Prefer a natural local voice for the language over the robotic default. */
function pickVoice(lang: string): SpeechSynthesisVoice | undefined {
  const voices = loadVoices();
  if (!voices.length) return undefined;
  const base = lang.split("-")[0];
  const preferred = ["Google", "Natural", "Neural", "Samantha", "Daniel", "Aria"];
  const sameLang = voices.filter((v) => v.lang.startsWith(base));
  for (const name of preferred) {
    const hit = sameLang.find((v) => v.name.includes(name));
    if (hit) return hit;
  }
  return sameLang.find((v) => v.localService) ?? sameLang[0];
}

/** Strips markdown so the synthesiser doesn't read asterisks and pipes aloud. */
export function speechFriendly(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, " code block ")
    .replace(/\|/g, " ")
    .replace(/[*_#>`]/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/•/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
}

export function stopSpeaking(): void {
  if (!isSynthesisSupported()) return;
  speechSynthesis.cancel();
}

export function isSpeaking(): boolean {
  return isSynthesisSupported() && speechSynthesis.speaking;
}

/**
 * Speaks `text`, resolving when finished. Long answers are chunked at sentence
 * boundaries because Chrome truncates very long utterances.
 */
export function speak(text: string, lang = "en-US", { maxChars = 700 } = {}): Promise<void> {
  if (!isSynthesisSupported()) return Promise.resolve();

  const clean = speechFriendly(text).slice(0, maxChars);
  if (!clean) return Promise.resolve();

  stopSpeaking();

  const chunks = clean.match(/[^.!?]+[.!?]*/g)?.reduce<string[]>((acc, sentence) => {
    const last = acc[acc.length - 1];
    if (last && (last + sentence).length < 180) acc[acc.length - 1] = last + sentence;
    else acc.push(sentence);
    return acc;
  }, []) ?? [clean];

  const voice = pickVoice(lang);

  return new Promise((resolve) => {
    let index = 0;
    const next = () => {
      if (index >= chunks.length) return resolve();
      const utterance = new SpeechSynthesisUtterance(chunks[index++].trim());
      utterance.lang = lang;
      if (voice) utterance.voice = voice;
      utterance.rate = 1.02;
      utterance.pitch = 1;
      utterance.onend = next;
      // A failed chunk shouldn't strand the promise.
      utterance.onerror = () => resolve();
      speechSynthesis.speak(utterance);
    };
    next();
  });
}
