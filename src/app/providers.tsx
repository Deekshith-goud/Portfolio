"use client";

import { ThemeProvider } from "next-themes";
import { LayoutGroup, LazyMotion, domAnimation } from "framer-motion";
import { ReactLenis } from "lenis/react";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider enableSystem={true} attribute="class">
      <ReactLenis root options={{ lerp: 0.08, duration: 1.2, smoothWheel: true }}>
        <LazyMotion features={domAnimation}>
          <LayoutGroup>
            {children}
          </LayoutGroup>
        </LazyMotion>
      </ReactLenis>
    </ThemeProvider>
  );
}
