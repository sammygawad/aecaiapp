'use client';
import { useRef, useState } from 'react';
import { X, Eraser } from 'lucide-react';

export function SignaturePad({ onClose, onSave, initial }: { onClose: () => void; onSave: (d: string) => void; initial?: string | null }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [paths, setPaths] = useState<string[]>(initial ? [initial] : []);
  const [current, setCurrent] = useState<string>('');
  const drawing = useRef(false);

  const point = (e: React.PointerEvent) => {
    const rect = svgRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const down = (e: React.PointerEvent) => {
    drawing.current = true;
    const { x, y } = point(e);
    setCurrent(`M ${x.toFixed(1)} ${y.toFixed(1)}`);
  };
  const move = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const { x, y } = point(e);
    setCurrent((c) => c + ` L ${x.toFixed(1)} ${y.toFixed(1)}`);
  };
  const up = () => {
    if (!drawing.current) return;
    drawing.current = false;
    if (current) setPaths((p) => [...p, current]);
    setCurrent('');
  };

  return (
    <div className="fixed inset-0 z-[60] bg-ink-900/50 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md bg-white dark:bg-ink-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-5 h-12 border-b border-ink-200 dark:border-ink-700">
          <span className="font-display font-semibold text-ink-900 dark:text-ink-50">Sign below</span>
          <button onClick={onClose} className="h-8 w-8 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-700 flex items-center justify-center text-ink-500">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-4">
          <div className="border-2 border-dashed border-ink-300 dark:border-ink-600 rounded-xl overflow-hidden bg-ink-50 dark:bg-ink-900">
            <svg
              ref={svgRef}
              className="w-full h-60 touch-none"
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={up}
              onPointerLeave={up}
            >
              {paths.map((p, i) => (
                <path key={i} d={p} stroke="#0B0B0C" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              ))}
              {current && <path d={current} stroke="#0B0B0C" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            </svg>
          </div>
          <div className="flex items-center justify-between mt-4">
            <button onClick={() => setPaths([])} className="inline-flex items-center gap-1.5 text-sm text-ink-600 hover:text-ink-900">
              <Eraser className="h-4 w-4" /> Clear
            </button>
            <div className="flex gap-2">
              <button onClick={onClose} className="px-4 h-9 rounded-lg text-sm text-ink-700 dark:text-ink-200 hover:bg-ink-100 dark:hover:bg-ink-700">Cancel</button>
              <button
                onClick={() => {
                  const all = [...paths, current].filter(Boolean).join(' ');
                  if (!all) return;
                  onSave(all);
                  onClose();
                }}
                className="px-4 h-9 rounded-lg bg-brand text-white text-sm font-medium hover:bg-brand-600"
              >
                Save signature
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
