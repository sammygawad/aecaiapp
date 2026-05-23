'use client';
import { useRef, useState } from 'react';
import { X, Pencil, Square, Circle as CircleIcon, Undo2, ArrowUpRight } from 'lucide-react';

type Tool = 'draw' | 'rect' | 'circle' | 'arrow';
type Shape =
  | { t: 'draw'; d: string }
  | { t: 'rect'; x: number; y: number; w: number; h: number }
  | { t: 'circle'; x: number; y: number; w: number; h: number }
  | { t: 'arrow'; x1: number; y1: number; x2: number; y2: number };

export function PhotoAnnotator({ src, onClose, onSave }: { src: string; onClose: () => void; onSave: (s: Shape[]) => void }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [tool, setTool] = useState<Tool>('draw');
  const [shapes, setShapes] = useState<Shape[]>([]);
  const [draft, setDraft] = useState<Shape | null>(null);
  const drawing = useRef(false);
  const start = useRef<{ x: number; y: number } | null>(null);

  const pt = (e: React.PointerEvent) => {
    const rect = svgRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const down = (e: React.PointerEvent) => {
    const p = pt(e);
    drawing.current = true;
    start.current = p;
    if (tool === 'draw') setDraft({ t: 'draw', d: `M ${p.x} ${p.y}` });
    else if (tool === 'rect') setDraft({ t: 'rect', x: p.x, y: p.y, w: 0, h: 0 });
    else if (tool === 'circle') setDraft({ t: 'circle', x: p.x, y: p.y, w: 0, h: 0 });
    else if (tool === 'arrow') setDraft({ t: 'arrow', x1: p.x, y1: p.y, x2: p.x, y2: p.y });
  };
  const move = (e: React.PointerEvent) => {
    if (!drawing.current || !draft || !start.current) return;
    const p = pt(e);
    if (draft.t === 'draw') setDraft({ t: 'draw', d: draft.d + ` L ${p.x} ${p.y}` });
    else if (draft.t === 'rect') setDraft({ t: 'rect', x: start.current.x, y: start.current.y, w: p.x - start.current.x, h: p.y - start.current.y });
    else if (draft.t === 'circle') setDraft({ t: 'circle', x: start.current.x, y: start.current.y, w: p.x - start.current.x, h: p.y - start.current.y });
    else if (draft.t === 'arrow') setDraft({ t: 'arrow', x1: start.current.x, y1: start.current.y, x2: p.x, y2: p.y });
  };
  const up = () => {
    if (drawing.current && draft) setShapes((s) => [...s, draft]);
    drawing.current = false;
    setDraft(null);
    start.current = null;
  };

  const ToolBtn = ({ t, icon: Icon, label }: any) => (
    <button
      onClick={() => setTool(t)}
      className={`h-9 w-9 rounded-lg flex items-center justify-center ${tool === t ? 'bg-brand text-white' : 'bg-ink-100 dark:bg-ink-700 text-ink-700 dark:text-ink-200'}`}
      aria-label={label}
    >
      <Icon className="h-4 w-4" />
    </button>
  );

  const renderShape = (s: Shape, i: number) => {
    if (s.t === 'draw') return <path key={i} d={s.d} stroke="#F2753D" strokeWidth="3" fill="none" strokeLinecap="round" />;
    if (s.t === 'rect') return <rect key={i} x={Math.min(s.x, s.x + s.w)} y={Math.min(s.y, s.y + s.h)} width={Math.abs(s.w)} height={Math.abs(s.h)} stroke="#F2753D" strokeWidth="3" fill="none" />;
    if (s.t === 'circle') return <ellipse key={i} cx={s.x + s.w / 2} cy={s.y + s.h / 2} rx={Math.abs(s.w / 2)} ry={Math.abs(s.h / 2)} stroke="#F2753D" strokeWidth="3" fill="none" />;
    return <line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke="#F2753D" strokeWidth="3" markerEnd="url(#arrowhead)" />;
  };

  return (
    <div className="fixed inset-0 z-[60] bg-ink-900/80 flex items-center justify-center p-4" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg bg-white dark:bg-ink-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-5 h-12 border-b border-ink-200 dark:border-ink-700">
          <span className="font-display font-semibold text-ink-900 dark:text-ink-50">Annotate photo</span>
          <button onClick={onClose} className="h-8 w-8 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-700 flex items-center justify-center text-ink-500">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="relative aspect-video bg-ink-900">
          <img src={src} className="absolute inset-0 w-full h-full object-contain" alt="" />
          <svg
            ref={svgRef}
            className="absolute inset-0 w-full h-full touch-none"
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerLeave={up}
          >
            <defs>
              <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
                <polygon points="0 0, 10 3, 0 6" fill="#F2753D" />
              </marker>
            </defs>
            {shapes.map(renderShape)}
            {draft && renderShape(draft, -1)}
          </svg>
        </div>
        <div className="flex items-center justify-between p-3 gap-2 border-t border-ink-200 dark:border-ink-700">
          <div className="flex gap-1.5">
            <ToolBtn t="draw" icon={Pencil} label="Draw" />
            <ToolBtn t="rect" icon={Square} label="Rectangle" />
            <ToolBtn t="circle" icon={CircleIcon} label="Circle" />
            <ToolBtn t="arrow" icon={ArrowUpRight} label="Arrow" />
            <button onClick={() => setShapes((s) => s.slice(0, -1))} className="h-9 w-9 rounded-lg flex items-center justify-center bg-ink-100 dark:bg-ink-700 text-ink-700 dark:text-ink-200" aria-label="Undo">
              <Undo2 className="h-4 w-4" />
            </button>
          </div>
          <button onClick={() => { onSave(shapes); onClose(); }} className="px-4 h-9 rounded-lg bg-brand text-white text-sm font-medium hover:bg-brand-600">
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
