// CircularCarousel_App.jsx
// React component that replicates a circular carousel animation (web) inspired by your Figma prototype.
// - Tailwind CSS utility classes are used for layout.
// - No external libraries required (Framer Motion optional).
// - Copy this file into a React project (Create React App / Vite) and ensure Tailwind is configured.

import React, { useEffect, useRef, useState } from 'react';

// CONFIG: change these to match your prototype timing and sizes
const CONFIG = {
  radius: 120, // radius of the circular path (px)
  size: 40, // diameter of each ball (px)
  duration: 6000, // rotation period (ms)
  count: 8, // number of balls around the circle
};

export default function CircularCarouselApp() {
  const { radius, size, duration, count } = CONFIG;
  const containerRef = useRef(null);
  const [running, setRunning] = useState(true);
  const [progress, setProgress] = useState(0); // 0..1

  // Animation loop using requestAnimationFrame for smoothness
  useEffect(() => {
    let raf = null;
    let start = null;
    let localProgress = 0;

    function step(ts) {
      if (!start) start = ts;
      const elapsed = ts - start;
      const t = (elapsed % duration) / duration; // 0..1
      localProgress = t;
      setProgress(t);
      if (running) raf = requestAnimationFrame(step);
      else start = ts; // freeze timeline when paused
    }

    if (running) raf = requestAnimationFrame(step);
    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, [running, duration]);

  // helper: get position for item index
  function getPos(i, offsetProgress = 0) {
    // base angle per item
    const base = (i / count) * Math.PI * 2;
    // rotate circle based on current progress
    const rotation = progress * Math.PI * 2;
    const angle = base + rotation + offsetProgress;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    return { x, y };
  }

  // Render balls
  const balls = new Array(count).fill(0).map((_, i) => {
    const { x, y } = getPos(i);
    // subtle scale based on y to give depth effect
    const depth = (y + radius) / (2 * radius); // 0..1
    const scale = 0.8 + depth * 0.6;
    const zIndex = Math.round(depth * 100);

    // highlight the first one as "active" (you can modify the rule to match prototype)
    const isActive = i === (Math.floor(progress * count) % count);

    return (
      <div
        key={i}
        className={`absolute flex items-center justify-center rounded-full shadow-lg cursor-pointer transition-transform duration-300`}
        style={{
          width: size,
          height: size,
          transform: `translate(${x}px, ${y}px) scale(${scale})`,
          zIndex,
          background: isActive ? 'linear-gradient(135deg, #6EE7B7, #3B82F6)' : 'white',
          boxShadow: isActive ? '0 8px 20px rgba(59,130,246,0.25)' : '0 6px 12px rgba(16,24,40,0.08)',
        }}
        title={`Item ${i + 1}`}
        onClick={() => {
          // clicking an item will snap the carousel so this item becomes the active front position
          // compute how much to rotate so that item i aligns with the starting angle (0)
          const targetRotation = -((i / count) * Math.PI * 2);
          // set progress so rotation ~ targetRotation
          // We'll convert targetRotation (radians) into progress fraction
          const frac = ((targetRotation / (Math.PI * 2)) % 1 + 1) % 1; // 0..1
          setProgress(frac);
        }}
      >
        {/* simple content inside ball */}
        <div className="text-xs font-semibold select-none" style={{ color: isActive ? 'white' : '#0f172a' }}>{i + 1}</div>
      </div>
    );
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold">Circular Carousel</h2>
            <p className="text-sm text-gray-500">Prototype-driven animation recreated in React</p>
          </div>
          <div className="flex gap-2 items-center">
            <button
              className="px-3 py-1 rounded bg-slate-100 hover:bg-slate-200 text-sm"
              onClick={() => setRunning(!running)}
            >
              {running ? 'Pause' : 'Play'}
            </button>
            <div className="text-xs text-gray-400">{Math.round(progress * 100)}%</div>
          </div>
        </div>

        <div className="relative flex items-center justify-center" style={{ height: 360 }} ref={containerRef}>
          {/* center card */}
          <div className="absolute flex flex-col items-center justify-center bg-white rounded-xl shadow-xl p-4 w-44 h-28">
            <div className="text-sm font-semibold">Active Item</div>
            <div className="text-xs text-gray-500">Tap balls to snap</div>
          </div>

          {/* circular path visual (optional) */}
          <svg className="absolute" width={radius * 2 + size + 8} height={radius * 2 + size + 8} viewBox={`0 0 ${radius * 2 + size + 8} ${radius * 2 + size + 8}`}>
            <g transform={`translate(${(radius + size/2 + 4)}, ${(radius + size/2 + 4)})`}>
              <circle r={radius} fill="none" stroke="#e6e9ee" strokeWidth={1} />
            </g>
          </svg>

          {/* balls container: absolute positioned in the center */}
          <div className="absolute" style={{ width: 0, height: 0 }}>
            <div style={{ position: 'relative', left: 0, top: 0 }}>{balls}</div>
          </div>
        </div>

        {/* controls to match prototype timing/effect */}
        <div className="mt-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <label className="text-sm text-gray-600">Speed</label>
            <input
              type="range"
              min={2000}
              max={12000}
              value={duration}
              onChange={(e) => {
                // NOTE: CONFIG is a const; to make this fully dynamic you'd lift duration into state.
                // For the prototype, please edit CONFIG.duration directly or we can refactor if you want runtime control.
                alert('To adjust speed at runtime, I can refactor the component — tell me if you want this.');
              }}
            />
          </div>

          <div className="text-sm text-gray-500">Tap a ball to focus / snap</div>
        </div>
      </div>
    </div>
  );
}
