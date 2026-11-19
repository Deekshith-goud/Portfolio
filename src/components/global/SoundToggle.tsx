"use client";

import { useEffect, useState } from "react";
import { LuVolume2, LuVolumeX } from "react-icons/lu";

export default function SoundToggle() {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
    const saved = localStorage.getItem("portfolio_sound_enabled");
    if (saved !== null) {
      setSoundEnabled(saved === "true");
    }

    const handleSoundChange = (e: Event) => {
      const customEvent = e as CustomEvent<boolean>;
      if (typeof customEvent.detail === "boolean") {
        setSoundEnabled(customEvent.detail);
      }
    };

    window.addEventListener("portfolio-sound-change", handleSoundChange);
    return () => window.removeEventListener("portfolio-sound-change", handleSoundChange);
  }, []);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    localStorage.setItem("portfolio_sound_enabled", String(next));
    window.dispatchEvent(
      new CustomEvent("portfolio-sound-change", { detail: next })
    );
  };

  if (!hasMounted) {
    return (
      <span className="w-8 h-8 p-2 rounded-full dark:bg-zinc-800 bg-zinc-200 border dark:border-zinc-700 border-zinc-300 opacity-60 inline-block" />
    );
  }

  return (
    <button
      type="button"
      onClick={toggleSound}
      aria-label={soundEnabled ? "Mute click sounds" : "Enable click sounds"}
      title={soundEnabled ? "Mute sound effects" : "Enable sound effects"}
      className="dark:bg-primary-bg bg-zinc-100 dark:text-primary-color text-zinc-500 border dark:border-zinc-800 border-zinc-200 rounded-full p-2 duration-300 hover:text-zinc-900 dark:hover:text-white transition-all flex items-center justify-center active:scale-95"
    >
      {soundEnabled ? (
        <LuVolume2 className="w-3.5 h-3.5" />
      ) : (
        <LuVolumeX className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500" />
      )}
    </button>
  );
}
