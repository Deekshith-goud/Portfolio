"use client";

import { useEffect, useRef } from "react";

interface ClickBurst {
  x: number;
  y: number;
  startTime: number;
  duration: number;
  rotation: number;
}

export default function ClickEffect() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstsRef = useRef<ClickBurst[]>([]);
  const animIdRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const isDarkMode = () =>
      document.documentElement.classList.contains("dark");

    const animate = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      const dark = isDarkMode();
      const strokeColor = dark ? "255, 255, 255" : "24, 24, 27";
      const now = performance.now();
      const numLines = 6;

      for (let i = burstsRef.current.length - 1; i >= 0; i--) {
        const b = burstsRef.current[i];
        const elapsed = now - b.startTime;
        const progress = Math.min(1, elapsed / b.duration);

        // Snappy cubic ease-out
        const ease = 1 - Math.pow(1 - progress, 3);

        // Small, tight capsule dashes close to cursor
        const rInner = 3.5 + 5.5 * ease;
        const rOuter = 7.5 + 7.5 * ease;
        const alpha = Math.max(0, (1 - progress) * 0.9);

        if (alpha > 0.01) {
          ctx.strokeStyle = `rgba(${strokeColor}, ${alpha})`;
          ctx.lineWidth = 2.4;
          ctx.lineCap = "round";

          for (let k = 0; k < numLines; k++) {
            const angle = b.rotation + (k * 2 * Math.PI) / numLines;
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);

            ctx.beginPath();
            ctx.moveTo(b.x + cos * rInner, b.y + sin * rInner);
            ctx.lineTo(b.x + cos * rOuter, b.y + sin * rOuter);
            ctx.stroke();
          }
        }

        if (progress >= 1) {
          burstsRef.current.splice(i, 1);
        }
      }

      if (burstsRef.current.length > 0) {
        animIdRef.current = requestAnimationFrame(animate);
      } else {
        animIdRef.current = null;
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      // Only trigger on primary left click and ignore touch screen swipes
      if (e.button !== 0 || e.pointerType === "touch") return;

      burstsRef.current.push({
        x: e.clientX,
        y: e.clientY,
        startTime: performance.now(),
        duration: 210, // Snappy & tight
        rotation: Math.random() * (Math.PI / 3),
      });

      if (!animIdRef.current) {
        animIdRef.current = requestAnimationFrame(animate);
      }
    };

    window.addEventListener("pointerdown", handlePointerDown, { passive: true });

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", handlePointerDown);
      if (animIdRef.current) {
        cancelAnimationFrame(animIdRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-[99999] w-screen h-screen"
      aria-hidden="true"
    />
  );
}
