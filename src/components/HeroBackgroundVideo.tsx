import React, { useState, useRef, useEffect } from 'react';

interface HeroBackgroundVideoProps {
  children: React.ReactNode;
}

const DIM_STORAGE_KEY = 'rich_pro_hero_video_dim';
export const OFFICIAL_HERO_VIDEO = '/hero-video.mp4';
export const OFFICIAL_HERO_POSTER = '/hero-poster.jpg';

type DimMode = 'clear' | 'soft' | 'dark';

export const HeroBackgroundVideo: React.FC<HeroBackgroundVideoProps> = ({ children }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [videoFailed, setVideoFailed] = useState<boolean>(false);
  const [videoLoaded, setVideoLoaded] = useState<boolean>(false);
  const [dimMode] = useState<DimMode>(() => {
    try {
      const saved = localStorage.getItem(DIM_STORAGE_KEY) as DimMode;
      if (saved === 'clear' || saved === 'soft' || saved === 'dark') return saved;
    } catch {}
    return 'clear';
  });

  // Futuristic dark cyber background animation as fallback while video loads or if unavailable
  useEffect(() => {
    if (videoLoaded && !videoFailed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 600);

    const onResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.height = canvas.parentElement?.clientHeight || 600;
    };
    window.addEventListener('resize', onResize);

    const particles: { x: number; y: number; vx: number; vy: number; r: number; color: string }[] = [];
    const colors = ['#8b5cf6', '#06b6d4', '#d946ef', '#a855f7', '#38bdf8'];

    for (let i = 0; i < 35; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        r: Math.random() * 2 + 1,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    const draw = () => {
      ctx.fillStyle = 'rgba(7, 8, 14, 0.25)';
      ctx.fillRect(0, 0, width, height);

      // Subtle tech grid
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.04)';
      ctx.lineWidth = 1;
      const gridSize = 64;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Digital connection lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 110) {
            ctx.strokeStyle = `rgba(139, 92, 246, ${(1 - dist / 110) * 0.18})`;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw particles
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      animId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  }, [videoLoaded, videoFailed]);

  return (
    <section
      id="home-hero-section"
      className="relative overflow-hidden bg-[#07080e] border-b border-white/10 py-10 sm:py-14 md:py-16 px-4 sm:px-6 lg:px-8 min-h-[580px] flex flex-col justify-center transition-all"
    >
      {/* BACKGROUND LAYER */}
      <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none select-none z-0">
        {!videoFailed ? (
          <video
            ref={videoRef}
            src={OFFICIAL_HERO_VIDEO}
            poster={OFFICIAL_HERO_POSTER}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            onLoadedData={() => setVideoLoaded(true)}
            onError={() => {
              setVideoLoaded(false);
              setVideoFailed(true);
            }}
            className="w-full h-full object-cover object-center brightness-105 contrast-105 transform-gpu"
          >
            <source src={OFFICIAL_HERO_VIDEO} type="video/mp4" />
          </video>
        ) : (
          <div className="relative w-full h-full bg-[#07080e]">
            <canvas ref={canvasRef} className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-violet-950/50 via-indigo-950/20 to-cyan-950/40" />
          </div>
        )}

        {/* Dynamic & Transparent Overlays: Video remains vividly visible */}
        {dimMode === 'clear' && (
          <div className="absolute inset-0 bg-gradient-to-t from-[#07080e] via-transparent to-black/15 pointer-events-none" />
        )}

        {dimMode === 'soft' && (
          <div className="absolute inset-0 bg-black/25 bg-gradient-to-t from-[#07080e] via-transparent to-black/25 pointer-events-none" />
        )}

        {dimMode === 'dark' && (
          <div className="absolute inset-0 bg-black/45 bg-gradient-to-t from-[#07080e] via-transparent to-black/35 pointer-events-none" />
        )}
      </div>

      {/* FOREGROUND CONTENT */}
      <div className="relative z-10 w-full max-w-7xl mx-auto">
        {children}
      </div>
    </section>
  );
};
