"use client";

import { useState } from "react";

export default function SpotlightCard({ children, className = "" }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, x: 50, y: 50, active: false });

  function handleMouseMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: Number(((0.5 - py) * 5).toFixed(2)),
      ry: Number(((px - 0.5) * 5).toFixed(2)),
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={() =>
        setTilt((prev) => ({ ...prev, rx: 0, ry: 0, active: false }))
      }
      style={{
        transform: tilt.active
          ? `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-4px)`
          : "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)",
        transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms ease",
      }}
      className={`glass-panel relative overflow-hidden ${
        tilt.active ? "shadow-[0_28px_60px_-20px_rgba(0,0,0,0.16)] border-black/20" : ""
      } ${className}`}
    >
      <div
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity: tilt.active ? 1 : 0,
          background: `radial-gradient(320px circle at ${tilt.x}px ${tilt.y}px, rgba(0, 113, 227, 0.07), transparent 65%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
