'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Pause, Play } from 'lucide-react';

interface AudioListeningQuestionProps {
  audioUrl?: string;
  pronunciationText?: string;
  maxPlays?: number;
  isRadioTransmission?: boolean;
}

export default function AudioListeningQuestion({
  audioUrl,
  pronunciationText,
  maxPlays = 3,
  isRadioTransmission = false,
}: AudioListeningQuestionProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playCount, setPlayCount] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<number>(0.95);
  const [voiceAccent, setVoiceAccent] = useState<'gb' | 'us'>('gb');

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setPlayCount(0);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [audioUrl, pronunciationText]);

  // Audio VHF Marine Radio Beep generator using Web Audio API
  const playVhfRadioBeep = () => {
    try {
      if (typeof window === 'undefined') return;
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } catch (e) {}
  };

  const speakText = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (playCount >= maxPlays) return;

    playVhfRadioBeep();

    window.speechSynthesis.cancel();
    const textToSpeak = pronunciationText || 'Please listen carefully to the official maritime broadcast.';
    const utterance = new SpeechSynthesisUtterance(textToSpeak);

    // Pick best natural voice
    const voices = window.speechSynthesis.getVoices();
    const preferredLang = voiceAccent === 'gb' ? 'en-GB' : 'en-US';
    const selectedVoice =
      voices.find((v) => v.lang.startsWith(preferredLang) && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Online'))) ||
      voices.find((v) => v.lang.startsWith(preferredLang)) ||
      voices.find((v) => v.lang.startsWith('en')) ||
      null;

    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }

    utterance.lang = preferredLang;
    utterance.rate = playbackRate;
    utterance.pitch = 0.95;

    setIsPlaying(true);

    utterance.onend = () => {
      setIsPlaying(false);
      setPlayCount((prev) => prev + 1);
      playVhfRadioBeep();
    };

    utterance.onerror = () => {
      setIsPlaying(false);
    };

    window.speechSynthesis.speak(utterance);
  };

  const togglePlay = () => {
    if (audioUrl) {
      if (!audioRef.current) return;
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        if (playCount >= maxPlays) return;
        audioRef.current.playbackRate = playbackRate;
        audioRef.current
          .play()
          .then(() => setIsPlaying(true))
          .catch((e) => {
            console.warn('HTML5 Audio failed, fallback to Speech Synthesis:', e);
            speakText();
          });
      }
    } else if (pronunciationText) {
      if (isPlaying) {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
        setIsPlaying(false);
      } else {
        speakText();
      }
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    setPlayCount((prev) => prev + 1);
  };

  const remainingPlays = Math.max(0, maxPlays - playCount);

  return (
    <div data-tone="dark" className="select-none rounded-3xl bg-hull p-5 text-white sm:p-6">
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={handleEnded}
        />
      )}

      <div className="flex items-center gap-4 sm:gap-6">
        <button
          type="button"
          onClick={togglePlay}
          disabled={remainingPlays <= 0 && !isPlaying}
          aria-label={isPlaying ? 'Jeda audio' : 'Putar audio'}
          className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-buoy text-hull transition-[transform,background-color] duration-200 hover:bg-buoy-dark active:scale-95 disabled:cursor-not-allowed disabled:bg-white/20 disabled:text-white/60"
        >
          {isPlaying ? <Pause className="h-6 w-6 fill-current" /> : <Play className="ml-0.5 h-6 w-6 fill-current" />}
        </button>
        <div className="min-w-0 flex-1">
          <span aria-hidden="true" className="flex h-10 items-center gap-[3px]">
            {Array.from({ length: 40 }, (_, i) => (
              <span
                key={i}
                className={`radio-bar w-full max-w-[4px] flex-1 rounded-full bg-sky-300 ${isPlaying ? 'is-live' : ''}`}
                style={
                  {
                    '--h': 0.16 + 0.84 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.53)),
                    animationDelay: `${-(i % 9) * 0.11}s`,
                  } as React.CSSProperties
                }
              />
            ))}
          </span>
          <p className="mt-1.5 text-sm text-sky-100" aria-live="polite">
            {isPlaying ? 'Sedang diputar' : remainingPlays > 0 ? `Bisa diputar ${remainingPlays} kali lagi` : 'Jatah putar sudah habis'}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/15 pt-4 text-sm">
        <Choice
          label="Kecepatan"
          options={[
            { value: 0.85, text: 'Lambat' },
            { value: 0.95, text: 'Normal' },
          ]}
          value={playbackRate}
          onChange={setPlaybackRate}
        />
        <Choice
          label="Aksen"
          options={[
            { value: 'gb' as const, text: 'Inggris' },
            { value: 'us' as const, text: 'Amerika' },
          ]}
          value={voiceAccent}
          onChange={setVoiceAccent}
        />
      </div>
    </div>
  );
}

function Choice<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Array<{ value: T; text: string }>;
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-2">
      <span className="text-sky-200">{label}</span>
      {options.map((option) => (
        <button
          key={option.text}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={`min-h-[44px] rounded-full px-4 font-semibold transition-colors ${
            option.value === value ? 'bg-white text-hull' : 'text-sky-100 hover:bg-white/10'
          }`}
        >
          {option.text}
        </button>
      ))}
    </div>
  );
}
