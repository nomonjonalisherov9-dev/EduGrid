import React, { useEffect, useRef } from 'react';

export default function AnimatedBackground() {
  const glowRef = useRef(null);
  const dotRef = useRef(null);

  useEffect(() => {
    let rafId = null;
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.35;
    let currentX = targetX;
    let currentY = targetY;
    let isVisible = false;

    const handlePointerMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!isVisible) {
        isVisible = true;
        if (glowRef.current) glowRef.current.style.opacity = '1';
        if (dotRef.current) dotRef.current.style.opacity = '1';
      }
    };

    const handlePointerLeave = () => {
      isVisible = false;
      if (glowRef.current) glowRef.current.style.opacity = '0';
      if (dotRef.current) dotRef.current.style.opacity = '0';
    };

    const animate = () => {
      // Smooth spring-like interpolation following the mouse cursor
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;

      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${currentX - 240}px, ${currentY - 240}px, 0)`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX - 70}px, ${targetY - 70}px, 0)`;
      }

      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    rafId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="no-print fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none"
    >
      {/* Subtle animated EduGrid panjara */}
      <div className="edugrid-bg-grid absolute inset-0 opacity-90" />

      {/* Interactive mouse-following ambient background color glow (primary soft aura) */}
      <div
        ref={glowRef}
        style={{ opacity: 0 }}
        className="fixed top-0 left-0 h-[480px] w-[480px] rounded-full transition-opacity duration-500 will-change-transform bg-[radial-gradient(circle,rgba(79,70,229,0.20)_0%,rgba(13,148,136,0.12)_42%,transparent_72%)] dark:bg-[radial-gradient(circle,rgba(129,140,248,0.24)_0%,rgba(45,212,191,0.14)_45%,transparent_72%)] blur-2xl"
      />

      {/* Interactive crisp inner cursor highlight */}
      <div
        ref={dotRef}
        style={{ opacity: 0 }}
        className="fixed top-0 left-0 h-[140px] w-[140px] rounded-full transition-opacity duration-300 will-change-transform bg-[radial-gradient(circle,rgba(79,70,229,0.14)_0%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(45,212,191,0.18)_0%,transparent_70%)] blur-md"
      />

      {/* Radial vignette so grid fades gently toward edges */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,transparent_25%,#F7F9FC_88%)] dark:bg-[radial-gradient(ellipse_at_top,transparent_20%,#0B1120_88%)]" />

      {/* Calm moving soft mesh gradient wave 1 (Indigo) */}
      <div className="edugrid-mesh-1 absolute -top-32 -left-24 h-[460px] w-[460px] rounded-full bg-[#4F46E5]/10 dark:bg-[#818CF8]/12 blur-[110px]" />

      {/* Calm moving soft mesh gradient wave 2 (Emerald / Mint) */}
      <div className="edugrid-mesh-2 absolute top-1/3 -right-28 h-[420px] w-[420px] rounded-full bg-[#0D9488]/10 dark:bg-[#2DD4BF]/10 blur-[120px]" />

      {/* Bottom soft ambient glow */}
      <div className="absolute -bottom-40 left-1/3 h-[340px] w-[540px] rounded-full bg-[#4F46E5]/8 dark:bg-[#818CF8]/8 blur-[120px]" />
    </div>
  );
}
