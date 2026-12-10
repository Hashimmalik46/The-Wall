import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

interface ConfettiBurstProps {
  burstKey: number;
}

const CONFETTI_COLORS = [
  '#FFF5B8', // pastel yellow
  '#FFDCE8', // pastel pink
  '#DCEEFF', // pastel blue
  '#DCF5E2', // pastel green
  '#EAE2FF', // pastel lavender
  '#F59E0B', // warm amber
  '#FB7185', // coral rose
  '#FBBF24', // gold
];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  rotation: number;
  vRot: number;
  tilt: number;
  vTilt: number;
  shape: 'rect' | 'strip' | 'circle';
  opacity: number;
}

export function ConfettiBurst({ burstKey }: ConfettiBurstProps) {
  const prefersReducedMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (burstKey === 0 || prefersReducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const originX = width * 0.5;
    const originY = Math.min(height * 0.42, 360);

    const particles: Particle[] = Array.from({ length: 65 }, (_, i) => {
      const spreadAngle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.95;
      const speed = 6 + Math.random() * 11;
      const shapes: Particle['shape'][] = ['rect', 'strip', 'circle'];
      return {
        x: originX + (Math.random() - 0.5) * 40,
        y: originY + (Math.random() - 0.5) * 20,
        vx: Math.cos(spreadAngle) * speed,
        vy: Math.sin(spreadAngle) * speed - 2,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 5,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.18,
        tilt: Math.random() * Math.PI * 2,
        vTilt: 0.08 + Math.random() * 0.12,
        shape: shapes[i % shapes.length],
        opacity: 1,
      };
    });

    let rafId = 0;
    const startTime = performance.now();
    const duration = 2200;

    const render = (now: number) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, width, height);

      let alive = false;
      for (const p of particles) {
        p.vy += 0.28; // gentle gravity
        p.vx *= 0.985; // air drag
        p.vy *= 0.985;
        p.x += p.vx + Math.sin(p.tilt) * 0.6;
        p.y += p.vy;
        p.rotation += p.vRot;
        p.tilt += p.vTilt;

        if (elapsed > duration * 0.55) {
          p.opacity = Math.max(
            0,
            1 - (elapsed - duration * 0.55) / (duration * 0.45),
          );
        }

        if (p.opacity > 0.01 && p.y < height + 30) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = p.opacity;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.scale(1, Math.cos(p.tilt)); // 3D paper flutter
          ctx.fillStyle = p.color;

          if (p.shape === 'circle') {
            ctx.beginPath();
            ctx.arc(0, 0, p.w * 0.4, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.shape === 'strip') {
            ctx.fillRect(-p.w * 0.8, -p.h * 0.3, p.w * 1.6, p.h * 0.6);
          } else {
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          }
          ctx.restore();
        }
      }

      if (alive && elapsed < duration) {
        rafId = window.requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, width, height);
    };
  }, [burstKey, prefersReducedMotion]);

  if (burstKey === 0 || prefersReducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  );
}
