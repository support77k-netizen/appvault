"use client";

import dynamic from "next/dynamic";
import type { PointerEvent } from "react";

const HeroPhoneScene = dynamic(() => import("@/components/3d/HeroPhoneScene"), {
  ssr: false,
  loading: () => <div className="visual-loading" aria-hidden="true" />,
});

export function HeroVisual() {
  function moveGlow(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    event.currentTarget.style.setProperty("--pointer-x", `${x}%`);
    event.currentTarget.style.setProperty("--pointer-y", `${y}%`);
  }

  return (
    <div className="hero-art" onPointerMove={moveGlow}>
      <div className="hero-art-glow" />
      <HeroPhoneScene />
    </div>
  );
}
