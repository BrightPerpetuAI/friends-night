"use client";

import { useEffect, useRef } from "react";

export function Confetti({ fire }: { fire: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!fire) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const width = (canvas.width = window.innerWidth);
    const height = (canvas.height = window.innerHeight);
    const colors = ["#E5A95C", "#F2C57C", "#C96F4B", "#F6EFE6", "#8C6844"];
    const bits = Array.from({ length: 54 }, () => ({
      x: width / 2,
      y: height * 0.22,
      vx: (Math.random() - 0.5) * 7,
      vy: Math.random() * -6 - 1.5,
      size: 2 + Math.random() * 3.5,
      color: colors[Math.floor(Math.random() * colors.length)] ?? "#E5A95C",
      rot: Math.random() * Math.PI,
    }));
    let frame = 0;
    let raf = 0;
    const tick = () => {
      frame += 1;
      ctx.clearRect(0, 0, width, height);
      for (const bit of bits) {
        bit.vy += 0.14;
        bit.x += bit.vx;
        bit.y += bit.vy;
        bit.rot += 0.08;
        ctx.save();
        ctx.translate(bit.x, bit.y);
        ctx.rotate(bit.rot);
        ctx.fillStyle = bit.color;
        ctx.globalAlpha = 0.85;
        ctx.fillRect(-bit.size / 2, -bit.size / 8, bit.size * 1.6, 1.2);
        ctx.restore();
      }
      if (frame < 80) raf = requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, width, height);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [fire]);

  return <canvas ref={ref} className="confetti" aria-hidden="true" />;
}
