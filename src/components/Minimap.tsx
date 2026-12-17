"use client";

import { useRef } from "react";

interface MinimapProps {
  onScrub: (progress: number) => void;
  trackerRef: React.RefObject<HTMLDivElement | null>;
  linesRef: React.RefObject<(HTMLDivElement | null)[]>;
}

const LINE_COUNT = 20;
const TRACKER_MAX_X = 160; // 190px total width - 30px tracker width

export function Minimap({ onScrub, trackerRef, linesRef }: MinimapProps) {
  const draggingRef = useRef(false);

  const scrubAtClientX = (clientX: number, rect: DOMRect) => {
    const x = clientX - rect.left - 15;
    onScrub(Math.max(0, Math.min(1, x / TRACKER_MAX_X)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    scrubAtClientX(e.clientX, e.currentTarget.getBoundingClientRect());
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    scrubAtClientX(e.clientX, e.currentTarget.getBoundingClientRect());
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  return (
    <div
      aria-hidden="true"
      className="minimap"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {Array.from({ length: LINE_COUNT }, (_, idx) => (
        <div
          key={idx}
          ref={(el) => {
            if (linesRef.current) {
              linesRef.current[idx] = el;
            }
          }}
          className="minimap-line"
          style={{ opacity: idx < 4 ? 0 : 1 }}
        />
      ))}
      <div
        ref={trackerRef}
        className="minimap-tracker"
        style={{ transform: "translateX(0px)" }}
      />
    </div>
  );
}
