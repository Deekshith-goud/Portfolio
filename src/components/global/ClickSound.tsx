"use client";

import { useEffect, useRef } from "react";

export default function ClickSound() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioBufferRef = useRef<AudioBuffer | null>(null);
  const isEnabledRef = useRef<boolean>(true);

  useEffect(() => {
    let isCancelled = false;

    // Check localStorage sound preference
    const saved = localStorage.getItem("portfolio_sound_enabled");
    if (saved !== null) {
      isEnabledRef.current = saved === "true";
    }

    const handleSoundChange = (e: Event) => {
      const customEvent = e as CustomEvent<boolean>;
      if (typeof customEvent.detail === "boolean") {
        isEnabledRef.current = customEvent.detail;
      }
    };

    window.addEventListener("portfolio-sound-change", handleSoundChange);

    const loadSound = async () => {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return;

        const ctx = new AudioCtx();
        audioContextRef.current = ctx;

        const res = await fetch("/audio/click.wav");
        const arrayBuffer = await res.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arrayBuffer);

        if (!isCancelled) {
          audioBufferRef.current = decoded;
        }
      } catch {
        // Silently handle audio decoding failure or autoplay policy
      }
    };

    loadSound();

    const playClick = (e: PointerEvent) => {
      // Ignore non-primary clicks and touch screen drag/swipes
      if (e.button !== 0 || e.pointerType === "touch" || !isEnabledRef.current) return;

      const ctx = audioContextRef.current;
      const buffer = audioBufferRef.current;

      if (!ctx || !buffer) {
        // Fallback for initial click before audio context is fully decoded
        try {
          const fallback = new Audio("/audio/click.wav");
          fallback.volume = 0.35;
          fallback.play().catch(() => {});
        } catch {
          // ignore
        }
        return;
      }

      if (ctx.state === "suspended") {
        ctx.resume();
      }

      try {
        const source = ctx.createBufferSource();
        source.buffer = buffer;

        // Subtle organic pitch variation
        source.playbackRate.value = 0.98 + Math.random() * 0.04;

        const gainNode = ctx.createGain();
        gainNode.gain.value = 0.35;

        source.connect(gainNode);
        gainNode.connect(ctx.destination);

        source.start(0);
      } catch {
        // ignore
      }
    };

    window.addEventListener("pointerdown", playClick, { capture: true, passive: true });

    return () => {
      isCancelled = true;
      window.removeEventListener("portfolio-sound-change", handleSoundChange);
      window.removeEventListener("pointerdown", playClick, { capture: true });
      if (audioContextRef.current && audioContextRef.current.state !== "closed") {
        audioContextRef.current.close().catch(() => {});
      }
    };
  }, []);

  return null;
}
