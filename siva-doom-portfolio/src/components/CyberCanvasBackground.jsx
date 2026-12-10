import { useEffect, useRef } from "react";

export default function CyberCanvasBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    let animationFrameId = null;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let resizeTimer = null;

    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (!canvas) return;
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
      }, 150);
    };

    window.addEventListener("resize", handleResize, { passive: true });

    // Particle nodes (capped for smooth 60fps across viewports)
    const particleCount = Math.min(26, Math.max(12, Math.floor(width / 55)));
    const particles = [];
    const colors = [
      "rgba(57, 230, 139, ",   // Doom Neon Green
      "rgba(34, 209, 238, ",   // Cyber Cyan
      "rgba(212, 166, 72, ",   // Tactical Gold
    ];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.65,
        vy: (Math.random() - 0.5) * 0.65,
        radius: Math.random() * 1.6 + 1,
        baseAlpha: Math.random() * 0.4 + 0.18,
        colorPrefix: colors[Math.floor(Math.random() * colors.length)],
        pulseSpeed: Math.random() * 0.03 + 0.015,
        pulseOffset: Math.random() * Math.PI * 2,
      });
    }

    const mouse = { x: -1000, y: -1000, active: false };
    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };
    const handleMouseLeave = () => {
      mouse.active = false;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mouseleave", handleMouseLeave);

    let frame = 0;
    let lastRenderTime = 0;
    const FRAME_INTERVAL = 1000 / 30; // Smooth 30fps cap halves CPU/GPU background cost
    const MAX_DIST_SQ = 130 * 130;
    const MOUSE_DIST_SQ = 140 * 140;
    let isPaused = document.hidden;

    const render = (now = 0) => {
      if (isPaused) return;
      animationFrameId = requestAnimationFrame(render);

      if (now - lastRenderTime < FRAME_INTERVAL) return;
      lastRenderTime = now;
      frame++;

      ctx.clearRect(0, 0, width, height);

      // Batch particle-to-particle connection lines
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = "rgba(57, 230, 139, 0.11)";
      ctx.beginPath();

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = width;
        else if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        else if (p.y > height) p.y = 0;

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          if (dx * dx + dy * dy < MAX_DIST_SQ) {
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
          }
        }
      }
      ctx.stroke();

      // Draw particle nodes + mouse links
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const pulse = Math.sin(frame * p.pulseSpeed + p.pulseOffset);
        const currentAlpha = Math.max(0.1, p.baseAlpha + pulse * 0.14);

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `${p.colorPrefix}${currentAlpha})`;
        ctx.fill();

        if (mouse.active) {
          const mdx = p.x - mouse.x;
          const mdy = p.y - mouse.y;
          const mDistSq = mdx * mdx + mdy * mdy;
          if (mDistSq < MOUSE_DIST_SQ) {
            const mAlpha = (1 - Math.sqrt(mDistSq) / 140) * 0.38;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(34, 209, 238, ${mAlpha})`;
            ctx.lineWidth = 1.1;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }
    };

    const handleVisibilityChange = () => {
      isPaused = document.hidden;
      if (!isPaused) {
        lastRenderTime = 0;
        animationFrameId = requestAnimationFrame(render);
      } else if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    if (!isPaused) {
      animationFrameId = requestAnimationFrame(render);
    }

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      clearTimeout(resizeTimer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 0,
        opacity: 0.85,
      }}
      aria-hidden="true"
    />
  );
}
