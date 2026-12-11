"use client";

import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowUpLeft, Star } from "lucide-react";
import type { PublicApp } from "@/lib/types";
import { AppIcon } from "@/components/store/AppIcon";
import type { Locale } from "@/lib/i18n";

export function AppCard({ app, locale }: { app: PublicApp; locale: Locale }) {
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [5, -5]), { stiffness: 180, damping: 22 });
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-5, 5]), { stiffness: 180, damping: 22 });

  function handleMove(event: React.MouseEvent<HTMLElement>) {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((event.clientY - rect.top) / rect.height - 0.5);
  }

  function resetTilt() { pointerX.set(0); pointerY.set(0); }

  return (
    <motion.article className="app-card" style={{ rotateX, rotateY, transformPerspective: 900 }} onMouseMove={handleMove} onMouseLeave={resetTilt}>
      <Link href={`/${locale}/apps/${app.slug}`} className="app-card-inner block" aria-label={`${app.name}: ${app.tagline}`}>
        <div className="flex items-start justify-between gap-3">
          <AppIcon app={app} />
          <span className="category-pill">{app.category}</span>
        </div>
        <div className="mt-5">
          <h3>{app.name}</h3>
          <p className="tagline">{app.tagline}</p>
        </div>
        <div className="mt-5 flex items-center justify-between gap-2">
          <span className="rating-inline"><Star size={13} /> {app.ratingAverage.toFixed(1)} <span style={{ opacity: .6 }}>({app.ratingCount})</span></span>
          <span className="card-arrow" aria-hidden="true"><ArrowUpLeft size={16} /></span>
        </div>
      </Link>
      <style jsx>{`
        .card-arrow { width: 29px; height: 29px; display: grid; place-items: center; border: 1px solid var(--line); border-radius: 9px; color: var(--muted); transition: transform .18s ease, color .18s ease, border-color .18s ease; }
        article:hover .card-arrow { transform: translate(-2px, -2px); color: var(--text); border-color: var(--accent); }
        @media (hover: none) { article { transform: none !important; } }
      `}</style>
    </motion.article>
  );
}
