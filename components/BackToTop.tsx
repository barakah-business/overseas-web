'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { scrollToTarget } from '@/lib/utils';
import { cn } from '@/lib/utils';

const R = 20;
const CIRC = 2 * Math.PI * R;

/**
 * Floating circular back-to-top with an SVG progress ring.
 * Appears after 120px of scroll (scale .6 → 1); ring tracks page progress.
 */
export default function BackToTop() {
  const [visible, setVisible] = useState(false);
  const ringRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        setVisible(y > 120);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const p = max > 0 ? Math.min(y / max, 1) : 0;
        if (ringRef.current) {
          ringRef.current.style.strokeDashoffset = String(CIRC * (1 - p));
        }
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <button
      onClick={() => scrollToTarget(0)}
      aria-label="Back to top"
      className={cn(
        'ax-backtop fixed bottom-6 end-6 z-[95] flex h-12 w-12 items-center justify-center rounded-full bg-[#0B1F2A]/88 text-brand-green shadow-2xl backdrop-blur-md',
        visible && 'is-visible',
      )}
    >
      <svg viewBox="0 0 48 48" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="24" cy="24" r={R} fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="2" />
        <circle
          ref={ringRef}
          cx="24"
          cy="24"
          r={R}
          fill="none"
          stroke="#0E9B78"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={CIRC}
        />
      </svg>
      <ArrowUp className="h-5 w-5" />
    </button>
  );
}
