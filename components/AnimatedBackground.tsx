'use client';

import { useEffect, useRef, useState } from 'react';

type Star = {
  x: number;
  y: number;
  r: number;
  depth: number; // 0.2 (far) .. 1 (near): controls speed, size, brightness
  phase: number;
  twinkleSpeed: number;
  hue: 'white' | 'blue' | 'green';
};

type ShootingStar = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
};

const COLORS = {
  white: '255, 255, 255',
  blue: '147, 197, 253',
  green: '110, 231, 183',
};

export default function AnimatedBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let stars: Star[] = [];
    let shooting: ShootingStar | null = null;
    let nextShootAt = 0;
    let rafId = 0;
    let scrollY = window.scrollY;
    let running = true;

    const makeStar = (): Star => {
      const depth = 0.2 + Math.random() * 0.8;
      const roll = Math.random();
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.3 + depth * 1.2,
        depth,
        phase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.6 + Math.random() * 1.8,
        hue: roll > 0.9 ? 'green' : roll > 0.75 ? 'blue' : 'white',
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 768 ? 90 : 200;
      stars = Array.from({ length: count }, makeStar);
    };

    const drawStar = (s: Star, t: number, offsetY: number) => {
      const twinkle = 0.55 + 0.45 * Math.sin(t * s.twinkleSpeed + s.phase);
      const alpha = (0.25 + s.depth * 0.75) * twinkle;
      // Parallax: near stars move more with scroll.
      let y = (s.y - offsetY * s.depth * 0.15) % height;
      if (y < 0) y += height;
      const color = COLORS[s.hue];

      ctx.beginPath();
      ctx.arc(s.x, y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${color}, ${alpha})`;
      ctx.fill();

      // Bright stars get a soft glow + a sparkle cross at peak twinkle.
      if (s.depth > 0.8) {
        const glow = ctx.createRadialGradient(s.x, y, 0, s.x, y, s.r * 6);
        glow.addColorStop(0, `rgba(${color}, ${alpha * 0.35})`);
        glow.addColorStop(1, `rgba(${color}, 0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(s.x, y, s.r * 6, 0, Math.PI * 2);
        ctx.fill();

        if (twinkle > 0.92) {
          const len = s.r * 7 * (twinkle - 0.92) * 12;
          ctx.strokeStyle = `rgba(${color}, ${alpha * 0.6})`;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(s.x - len, y);
          ctx.lineTo(s.x + len, y);
          ctx.moveTo(s.x, y - len);
          ctx.lineTo(s.x, y + len);
          ctx.stroke();
        }
      }
    };

    const spawnShootingStar = () => {
      const fromLeft = Math.random() > 0.5;
      const speed = 9 + Math.random() * 5;
      const angle = (Math.PI / 180) * (20 + Math.random() * 20);
      shooting = {
        x: fromLeft ? Math.random() * width * 0.5 : width * 0.5 + Math.random() * width * 0.5,
        y: Math.random() * height * 0.4,
        vx: (fromLeft ? 1 : -1) * Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 70,
      };
    };

    const drawShootingStar = () => {
      if (!shooting) return;
      const s = shooting;
      s.x += s.vx;
      s.y += s.vy;
      s.life += 1;

      const fade = 1 - s.life / s.maxLife;
      const tailX = s.x - s.vx * 10;
      const tailY = s.y - s.vy * 10;
      const grad = ctx.createLinearGradient(s.x, s.y, tailX, tailY);
      grad.addColorStop(0, `rgba(255, 255, 255, ${0.9 * fade})`);
      grad.addColorStop(0.3, `rgba(110, 231, 183, ${0.5 * fade})`);
      grad.addColorStop(1, 'rgba(110, 231, 183, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();

      if (s.life >= s.maxLife || s.x < -100 || s.x > width + 100 || s.y > height + 100) {
        shooting = null;
      }
    };

    const frame = (now: number) => {
      if (!running) return;
      const t = now / 1000;
      ctx.clearRect(0, 0, width, height);

      for (const s of stars) {
        // Slow drift; nearer stars drift faster.
        s.x += 0.04 * s.depth;
        s.y += 0.015 * s.depth;
        if (s.x > width + 2) s.x = -2;
        if (s.y > height + 2) s.y = -2;
        drawStar(s, t, scrollY);
      }

      if (!shooting && now > nextShootAt) {
        spawnShootingStar();
        nextShootAt = now + 5000 + Math.random() * 7000;
      }
      drawShootingStar();

      rafId = requestAnimationFrame(frame);
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (const s of stars) drawStar(s, s.phase, 0);
    };

    const onScroll = () => {
      scrollY = window.scrollY;
    };

    // Pause when the tab is hidden to save battery.
    const onVisibility = () => {
      if (reducedMotion) return;
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(rafId);
      } else if (!running) {
        running = true;
        rafId = requestAnimationFrame(frame);
      }
    };

    const onResize = () => {
      resize();
      if (reducedMotion) drawStatic();
    };

    resize();
    window.addEventListener('resize', onResize);

    if (reducedMotion) {
      drawStatic();
    } else {
      nextShootAt = performance.now() + 2500;
      window.addEventListener('scroll', onScroll, { passive: true });
      document.addEventListener('visibilitychange', onVisibility);
      rafId = requestAnimationFrame(frame);
    }

    return () => {
      running = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [reducedMotion]);

  return (
    <div className="fixed inset-0 z-[-1] pointer-events-none bg-slate-950">
      {/* Soft nebula glows */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(120,119,198,0.18),transparent)]" />
      <div className="absolute -left-40 top-1/3 h-[480px] w-[480px] rounded-full bg-emerald-500/10 blur-[120px] animate-[drift_18s_ease-in-out_infinite]" />
      <div className="absolute -right-40 bottom-0 h-[520px] w-[520px] rounded-full bg-blue-500/10 blur-[130px] animate-[drift_22s_ease-in-out_infinite_reverse]" />
      <canvas ref={canvasRef} className="absolute inset-0 block" />
    </div>
  );
}
