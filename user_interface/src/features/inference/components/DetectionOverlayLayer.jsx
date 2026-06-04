import { useEffect, useRef, useState } from 'react';

const LABEL_COLORS = {
  person: '#22c55e',
  vehicle: '#3b82f6',
  smoke: '#ef4444',
  helmet: '#eab308',
  default: '#FF8A00',
};

export default function DetectionOverlayLayer({ overlay, visible = true }) {
  const containerRef = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = containerRef.current?.parentElement;
    if (!el) return;

    const ro = new ResizeObserver(([entry]) => {
      setSize({ w: entry.contentRect.width, h: entry.contentRect.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (!visible || !overlay?.boxes?.length) return null;

  const frameW = overlay.frame_width || 1280;
  const frameH = overlay.frame_height || 720;
  const scaleX = size.w / frameW;
  const scaleY = size.h / frameH;

  return (
    <div ref={containerRef} className="absolute inset-0 pointer-events-none z-[5]">
      <svg className="w-full h-full" viewBox={`0 0 ${size.w || 1} ${size.h || 1}`} preserveAspectRatio="none">
        {overlay.boxes.map((box, i) => {
          const color = LABEL_COLORS[box.label] || LABEL_COLORS.default;
          const x = box.x * scaleX;
          const y = box.y * scaleY;
          const w = box.width * scaleX;
          const h = box.height * scaleY;
          const label = `${box.label} ${Math.round((box.confidence || 0) * 100)}%`;

          return (
            <g key={`${box.label}-${i}`}>
              <rect x={x} y={y} width={w} height={h} fill="none" stroke={color} strokeWidth={2} rx={2} />
              <rect x={x} y={Math.max(y - 16, 0)} width={label.length * 6.5 + 8} height={16} fill={color} opacity={0.85} rx={2} />
              <text x={x + 4} y={Math.max(y - 4, 12)} fill="#000" fontSize={10} fontWeight="bold" fontFamily="monospace">
                {label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
