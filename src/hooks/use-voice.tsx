// One hook for the whole voice loop: listen → act → speak.
//
// Used by the assistant page and by the global mic in the app shell, so voice
// commands work on every page rather than only inside the chat.

import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  createRecognizer,
  isSpeechSupported,
  isSynthesisSupported,
  speak,
  stopSpeaking,
  type Recognizer,
} from "@/lib/voice";
import { matchVoiceCommand, runVoiceTool, VOICE_HELP } from "@/lib/voice-commands";
import { usePrefs, setPref } from "@/lib/prefs";

export type VoiceOutcome =
  | { handled: true; spoken: string; transcript: string }
  | { handled: false; transcript: string };

type Options = {
  /** Called with the transcript when no local command matched, so the caller can
   *  forward it to the AI agent. */
  onFallback?: (transcript: string) => void;
  /** Live partial transcript, for showing words as they are spoken. */
  onInterim?: (text: string) => void;
  /** Fired after a command was handled locally, so a chat view can log it. */
  onHandled?: (transcript: string, spoken: string) => void;
};

export function useVoice({ onFallback, onInterim, onHandled }: Options = {}) {
  const navigate = useNavigate();
  const prefs = usePrefs();

  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [interim, setInterim] = useState("");
  const [lastTranscript, setLastTranscript] = useState("");

  const recognizerRef = useRef<Recognizer | null>(null);
  // Kept in refs so the recognizer callbacks always see current values without
  // being re-registered on every render.
  const fallbackRef = useRef(onFallback);
  const interimRef = useRef(onInterim);
  const handledRef = useRef(onHandled);
  const autoSpeakRef = useRef(prefs.voiceAutoSpeak);
  const langRef = useRef(prefs.voiceLang);

  fallbackRef.current = onFallback;
  interimRef.current = onInterim;
  handledRef.current = onHandled;
  autoSpeakRef.current = prefs.voiceAutoSpeak;
  langRef.current = prefs.voiceLang;

  const supported = isSpeechSupported();
  const canSpeak = isSynthesisSupported();

  const say = useCallback(async (text: string) => {
    if (!text || !isSynthesisSupported()) return;
    setSpeaking(true);
    try {
      await speak(text, langRef.current);
    } finally {
      setSpeaking(false);
    }
  }, []);

  const silence = useCallback(() => {
    stopSpeaking();
    setSpeaking(false);
  }, []);

  /** Runs one utterance: local command first, agent second. */
  const handleTranscript = useCallback(async (transcript: string): Promise<VoiceOutcome> => {
    setLastTranscript(transcript);
    setInterim("");

    const action = matchVoiceCommand(transcript);
    const done = (spoken: string): VoiceOutcome => {
      handledRef.current?.(transcript, spoken);
      return { handled: true, spoken, transcript };
    };

    switch (action.kind) {
      case "control": {
        if (action.control === "stop") {
          silence();
          return done("");
        }
        if (action.control === "mute") {
          setPref("voiceAutoSpeak", false);
          toast.info("Voice replies off");
          return done(action.say);
        }
        if (action.control === "unmute") {
          setPref("voiceAutoSpeak", true);
          await say(action.say);
          return done(action.say);
        }
        const help = `Here are some things you can say: ${VOICE_HELP.slice(0, 5).join(". ")}.`;
        if (autoSpeakRef.current) await say(help);
        return done(help);
      }

      case "navigate": {
        navigate({ to: action.to });
        toast.success(action.say, { description: `“${transcript}”` });
        if (autoSpeakRef.current) await say(action.say);
        return done(action.say);
      }

      case "tool": {
        try {
          const result = await runVoiceTool(action);
          const spoken = action.say || result;
          toast.success(action.say || "Done", { description: `“${transcript}”` });
          if (autoSpeakRef.current) await say(spoken);
          return done(result);
        } catch (e) {
          const message = `That didn't work: ${(e as Error).message}`;
          toast.error(message);
          if (autoSpeakRef.current) await say(message);
          return done(message);
        }
      }

      default: {
        // Not a control/navigation/tool phrase — let the agent answer it.
        fallbackRef.current?.(transcript);
        return { handled: false, transcript };
      }
    }
  }, [navigate, say, silence]);

  const stop = useCallback(() => {
    recognizerRef.current?.stop();
    recognizerRef.current = null;
    setListening(false);
    setInterim("");
  }, []);

  const start = useCallback(() => {
    if (!isSpeechSupported()) {
      toast.error("Voice input isn't supported in this browser", {
        description: "Chrome, Edge and other Chromium browsers work best.",
      });
      return;
    }
    if (recognizerRef.current) return;

    // Speaking while listening would make the assistant transcribe itself.
    stopSpeaking();

    let recognizer: Recognizer;
    try {
      recognizer = createRecognizer(langRef.current, { continuous: true });
    } catch (e) {
      toast.error((e as Error).message);
      return;
    }

    recognizer.onInterim((text) => {
      setInterim(text);
      interimRef.current?.(text);
    });

    recognizer.onResult((text) => {
      void handleTranscript(text);
    });

    recognizer.onError((message, code) => {
      toast.error(message);
      if (code === "not-allowed" || code === "service-not-allowed" || code === "audio-capture") {
        stop();
      }
    });

    recognizer.onEnd(() => {
      setListening(false);
      setInterim("");
      recognizerRef.current = null;
    });

    recognizerRef.current = recognizer;
    recognizer.start();
    setListening(true);
  }, [handleTranscript, stop]);

  const toggle = useCallback(() => {
    if (listening) stop();
    else start();
  }, [listening, start, stop]);

  // Release the microphone if the component unmounts mid-session.
  useEffect(() => () => {
    recognizerRef.current?.stop();
    recognizerRef.current = null;
  }, []);

  return {
    supported,
    canSpeak,
    listening,
    speaking,
    interim,
    lastTranscript,
    autoSpeak: prefs.voiceAutoSpeak,
    setAutoSpeak: (on: boolean) => setPref("voiceAutoSpeak", on),
    start,
    stop,
    toggle,
    say,
    silence,
    handleTranscript,
  };
}
