import { useEffect, useRef } from 'react';

interface OrbitNode {
  angle: number;
  radiusFrac: number;
  speed: number;
  urgent: boolean;
  label: string;
}

interface Ping {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

interface Props {
  hostRef: React.RefObject<HTMLElement | null>;
  targetRef: React.RefObject<HTMLElement | null>;
}

const LABELS = ['AES-GCM', '.ics', 'بیمه', 'گارانتی', 'گذرنامه', '1405'];

export function VaultRadarCanvas({ hostRef, targetRef }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pingsRef = useRef<Ping[]>([]);
  const nodesRef = useRef<OrbitNode[]>(
    Array.from({ length: 9 }, (_, i) => ({
      angle: (Math.PI * 2 * i) / 9,
      radiusFrac: i % 2 === 0 ? 0.56 : 0.84,
      speed: (i % 2 === 0 ? 0.19 : -0.13) * (0.9 + (i % 3) * 0.12),
      urgent: i % 3 === 0,
      label: LABELS[i % LABELS.length],
    })),
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let sweep = 0;
    let last = performance.now();
    let visible = true;

    const resize = () => {
      const rect = host.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };

    const radarCenter = () => {
      const hr = host.getBoundingClientRect();
      const tr = targetRef.current?.getBoundingClientRect();
      if (!tr || tr.width === 0) return { cx: w * 0.28, cy: h * 0.5 };
      return {
        cx: tr.left - hr.left + tr.width * 0.5,
        cy: tr.top - hr.top + tr.height * 0.48,
      };
    };

    const draw = (dt: number) => {
      if (!rm) sweep = (sweep + dt * 0.65) % (Math.PI * 2);
      const dark = document.documentElement.getAttribute('data-theme') === 'dark';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const { cx, cy } = radarCenter();
      const baseR = Math.max(190, Math.min(340, Math.max(w, h) * 0.36));

      // Concentric Jalali radar perimeter rings
      [0.56, 0.84, 1.12].forEach((f, idx) => {
        ctx.strokeStyle = dark
          ? `rgba(20, 184, 166, ${0.11 + idx * 0.03})`
          : `rgba(8, 109, 84, ${0.1 + idx * 0.025})`;
        ctx.lineWidth = idx === 1 ? 1.4 : 1;
        ctx.setLineDash(idx === 2 ? [5, 7] : []);
        ctx.beginPath();
        ctx.arc(cx, cy, baseR * f, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Rotating radar sweep wedge
      const beamSpan = 0.55;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, baseR * 1.12, sweep - beamSpan, sweep);
      ctx.closePath();
      const sg = ctx.createRadialGradient(cx, cy, 10, cx, cy, baseR * 1.12);
      sg.addColorStop(0, dark ? 'rgba(20, 184, 166, 0.22)' : 'rgba(8, 109, 84, 0.16)');
      sg.addColorStop(1, 'rgba(20, 184, 166, 0.01)');
      ctx.fillStyle = sg;
      ctx.fill();

      ctx.strokeStyle = dark ? 'rgba(20, 184, 166, 0.45)' : 'rgba(8, 109, 84, 0.35)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(sweep) * baseR * 1.12, cy + Math.sin(sweep) * baseR * 1.12);
      ctx.stroke();
      ctx.restore();

      // Orbiting encrypted document shards
      for (const node of nodesRef.current) {
        if (!rm) node.angle = (node.angle + node.speed * dt) % (Math.PI * 2);
        const nr = baseR * node.radiusFrac;
        const nx = cx + Math.cos(node.angle) * nr;
        const ny = cy + Math.sin(node.angle) * nr;
        const diff = Math.abs(((sweep - node.angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
        const lit = diff < 0.45 ? 1 - diff / 0.45 : 0;

        const baseCol = node.urgent
          ? dark ? '245, 158, 11' : '157, 72, 8'
          : dark ? '20, 184, 166' : '8, 109, 84';

        ctx.fillStyle = `rgba(${baseCol}, ${(0.48 + lit * 0.48).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(nx, ny, 3.2 + lit * 2.2, 0, Math.PI * 2);
        ctx.fill();

        if (w > 640) {
          ctx.font = '600 10px ui-monospace, SFMono-Regular, monospace';
          ctx.textAlign = 'left';
          ctx.fillStyle = `rgba(${baseCol}, ${(0.38 + lit * 0.45).toFixed(2)})`;
          ctx.fillText(node.label, nx + 7, ny + 3);
        }
      }

      // Click-triggered sonar pings
      for (let i = pingsRef.current.length - 1; i >= 0; i -= 1) {
        const p = pingsRef.current[i];
        p.r += dt * 310;
        p.alpha *= Math.pow(0.18, dt);
        if (p.r >= p.maxR || p.alpha < 0.02) {
          pingsRef.current.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = dark
          ? `rgba(245, 158, 11, ${p.alpha.toFixed(3)})`
          : `rgba(8, 109, 84, ${p.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      if (!document.hidden && visible) draw(dt);
      if (!rm) raf = requestAnimationFrame(tick);
    };

    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement)?.closest('a, button, input, select')) return;
      const hr = host.getBoundingClientRect();
      pingsRef.current.push({
        x: e.clientX - hr.left,
        y: e.clientY - hr.top,
        r: 12,
        maxR: 280,
        alpha: 0.78,
      });
    };

    resize();
    draw(0);
    if (!rm) raf = requestAnimationFrame(tick);
    window.addEventListener('resize', resize);
    host.addEventListener('pointerdown', onPointerDown);

    const io =
      'IntersectionObserver' in window
        ? new IntersectionObserver((entries) => {
            visible = entries[0]?.isIntersecting ?? true;
          })
        : null;
    io?.observe(host);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      host.removeEventListener('pointerdown', onPointerDown);
      io?.disconnect();
    };
  }, [hostRef, targetRef]);

  return <canvas ref={canvasRef} className="mb-hero-canvas" aria-hidden="true" />;
}
