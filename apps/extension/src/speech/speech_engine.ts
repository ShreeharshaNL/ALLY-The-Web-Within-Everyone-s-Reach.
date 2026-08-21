/**
 * Relay Speech Engine
 * Enhanced STT with silence debouncing, speech pause detection,
 * collision avoidance during TTS playback, and Indian voice support.
 */

export class SpeechEngine {
  private static recognition: any = null;
  private static isListening: boolean = false;
  public static isSpeaking: boolean = false;
  private static activeLanguage: 'en-IN' | 'kn-IN' | 'hi-IN' = 'en-IN';
  private static speechRate: number = 0.92; // Slightly calibrated pace for high clarity
  private static speechPitch: number = 1.0;
  private static lastSpokenText: string = '';
  private static audioCtx: AudioContext | null = null;
  private static silenceTimer: any = null;
  private static accumulatedTranscript: string = '';

  /**
   * Initializes Speech Recognition with continuous listening and silence debouncing
   */
  public static initSTT(
    onResult: (transcript: string, isFinal: boolean) => void,
    onError: (error: string) => void,
    onStateChange?: (isListening: boolean) => void
  ) {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      onError('Speech Recognition is not supported in this browser.');
      return;
    }

    if (this.recognition) {
      try {
        this.recognition.abort();
      } catch (e) {}
    }

    this.recognition = new SpeechRecognition();
    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.maxAlternatives = 3;
    this.recognition.lang = this.activeLanguage;

    this.recognition.onstart = () => {
      this.isListening = true;
      this.accumulatedTranscript = '';
      this.playChime('start');
      if (onStateChange) onStateChange(true);
    };

    this.recognition.onresult = (event: any) => {
      // Barge-in: if Relay is speaking and the user starts talking, cancel TTS immediately
      if (this.isSpeaking) {
        this.stopSpeaking();
        // Allow a brief moment for TTS cancellation to propagate before processing speech
      }

      let currentInterim = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const text = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          this.accumulatedTranscript += ' ' + text;
        } else {
          currentInterim += ' ' + text;
        }
      }

      const activeText = (this.accumulatedTranscript + ' ' + currentInterim).trim();
      if (!activeText) return;

      // Report live interim transcript for responsive UI feedback
      onResult(activeText, false);

      // Clear any pending silence timer
      if (this.silenceTimer) {
        clearTimeout(this.silenceTimer);
      }

      // Wait for 900ms of silence before finalizing — snappier than 1400ms
      this.silenceTimer = setTimeout(() => {
        const finalUtterance = (this.accumulatedTranscript + ' ' + currentInterim).trim();
        if (finalUtterance.length > 0) {
          this.accumulatedTranscript = '';
          this.stopListening();
          onResult(finalUtterance, true);
        }
      }, 900);
    };

    this.recognition.onerror = (event: any) => {
      if (event.error === 'no-speech') return; // Natural silence, do not fail
      this.isListening = false;
      if (onStateChange) onStateChange(false);
      onError(event.error || 'Speech recognition error');
    };

    this.recognition.onend = () => {
      this.isListening = false;
      if (onStateChange) onStateChange(false);
    };
  }

  public static startListening() {
    // Always cancel any active TTS before opening the mic — guarantees barge-in works
    // even when called right after an awaited speak() that left residual synthesis queued.
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.isSpeaking = false;

    if (this.recognition && !this.isListening) {
      try {
        this.accumulatedTranscript = '';
        this.recognition.lang = this.activeLanguage;
        this.recognition.start();
      } catch (e) {
        // Recognition may already be starting
      }
    }
  }

  public static stopListening() {
    if (this.silenceTimer) {
      clearTimeout(this.silenceTimer);
      this.silenceTimer = null;
    }
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
        this.playChime('stop');
      } catch (e) {}
    }
  }

  /**
   * Text-to-Speech synthesizer with collision prevention
   */
  public static speak(text: string, lang?: 'en-IN' | 'kn-IN' | 'hi-IN'): Promise<void> {
    return new Promise((resolve) => {
      if (!window.speechSynthesis) {
        resolve();
        return;
      }

      // Mute/stop microphone while assistant is speaking
      this.stopListening();
      window.speechSynthesis.cancel();
      this.isSpeaking = true;
      this.lastSpokenText = text;

      const targetLang = lang || this.activeLanguage;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = targetLang;
      utterance.rate = this.speechRate;
      utterance.pitch = this.speechPitch;

      // Select matching voice
      const voices = window.speechSynthesis.getVoices();
      const matchedVoice = voices.find(v => v.lang.includes(targetLang) || (targetLang === 'kn-IN' && (v.lang.includes('kn') || v.name.toLowerCase().includes('kannada'))));
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      const onDone = () => {
        this.isSpeaking = false;
        resolve();
      };

      utterance.onend = onDone;
      utterance.onerror = onDone;

      window.speechSynthesis.speak(utterance);
    });
  }

  public static repeatLast(): void {
    if (this.lastSpokenText) {
      this.speak(this.lastSpokenText);
    }
  }

  public static stopSpeaking(): void {
    this.isSpeaking = false;
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }

  public static setLanguage(lang: 'en-IN' | 'kn-IN' | 'hi-IN') {
    this.activeLanguage = lang;
    if (this.recognition) {
      this.recognition.lang = lang;
    }
  }

  public static getLanguage(): 'en-IN' | 'kn-IN' | 'hi-IN' {
    return this.activeLanguage;
  }

  public static setRate(rate: number) {
    this.speechRate = Math.max(0.6, Math.min(1.6, rate));
  }

  public static setPitch(pitch: number) {
    this.speechPitch = Math.max(0.6, Math.min(1.4, pitch));
  }

  private static playChime(type: 'start' | 'stop' | 'success') {
    try {
      if (!this.audioCtx) {
        this.audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }

      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      const now = this.audioCtx.currentTime;
      gain.gain.setValueAtTime(0.06, now);

      if (type === 'start') {
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.16);
        osc.start(now);
        osc.stop(now + 0.16);
      } else if (type === 'stop') {
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.12);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.16);
        osc.start(now);
        osc.stop(now + 0.16);
      } else if (type === 'success') {
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.08);
        osc.frequency.setValueAtTime(783.99, now + 0.16);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.28);
      }
    } catch (e) {}
  }
}
