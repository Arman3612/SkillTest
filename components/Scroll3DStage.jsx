"use client";

import { useEffect, useRef, useState } from "react";

export default function Scroll3DStage({
  children,
  className = "",
  maxTiltDeg = 14,
  startScale = 0.94,
}) {
  const containerRef = useRef(null);
  const [transformStyle, setTransformStyle] = useState({
    rotateX: 8,
    scale: 0.96,
    translateY: 16,
  });

  useEffect(() => {
    let rafId = null;

    const update = () => {
      rafId = null;
      const el = containerRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const viewportHeight = window.innerHeight || 800;

      // Progress 0 when entering bottom/lower viewport, 1 when centered/upper
      const centerRatio = (rect.top + rect.height * 0.35) / viewportHeight;
      const clamped = Math.max(0, Math.min(1, 1 - (centerRatio - 0.35) / 0.65));

      const rotateX = Number(((1 - clamped) * maxTiltDeg).toFixed(2));
      const scale = Number(
        (startScale + clamped * (1 - startScale)).toFixed(4)
      );
      const translateY = Number(((1 - clamped) * 24).toFixed(2));

      setTransformStyle({ rotateX, scale, translateY });
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [maxTiltDeg, startScale]);

  return (
    <div ref={containerRef} className={className} style={{ perspective: "1400px" }}>
      <div
        style={{
          transform: `rotateX(${transformStyle.rotateX}deg) translateY(${transformStyle.translateY}px) scale(${transformStyle.scale})`,
          transformStyle: "preserve-3d",
          transition: "transform 110ms cubic-bezier(0.22, 1, 0.36, 1)",
          willChange: "transform",
        }}
      >
        {children}
      </div>
    </div>
  );
}
