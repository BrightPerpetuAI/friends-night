"use client";

import { useEffect, useRef } from "react";

export function Confetti({ fire }: { fire: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!fire) return;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const width = (canvas.width = window.innerWidth);
    const height = (canvas.height = window.innerHeight);
    const colors = ["#e07a5f", "#f2cc8f", "#7dae8e", "#f6c7b4", "#9b4d5a", "#fff"];
    const bits = Array.from({ length: 90 }, () => ({
      x: width / 2,
      y: height * 0.28,
      vx: (Math.random() - 0.5) * 10,
      vy: Math.random() * -8 - 2,
      size: 4 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI,
    }));
    let frame = 0;
    let raf = 0;
    const tick = () => {
      frame += 1;
      ctx.clearRect(0, 0, width, height);
      for (const bit of bits) {
        bit.vy += 0.18;
        bit.x += bit.vx;
        bit.y += bit.vy;
        bit.rot += 0.1;
        ctx.save();
        ctx.translate(bit.x, bit.y);
        ctx.rotate(bit.rot);
        ctx.fillStyle = bit.color;
        ctx.fillRect(-bit.size / 2, -bit.size / 2, bit.size, bit.size * 0.6);
        ctx.restore();
      }
      if (frame < 90) raf = requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, width, height);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [fire]);

  return <canvas ref={ref} className="confetti" aria-hidden="true" />;
}
