import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Button } from '@ui-sdk/react/button';
import { Download, Eraser, Grid, PenTool, Trash2, Undo2 } from 'lucide-react';

interface StrokePoint {
  x: number;
  y: number;
}

interface Stroke {
  color: string;
  width: number;
  eraser: boolean;
  points: StrokePoint[];
}

type BackdropMode = 'grid' | 'axes' | 'blank';

interface MathScratchpadProps {
  compact?: boolean;
}

const INK_COLORS = [
  { label: 'Ink Navy', value: '#0b1f33' },
  { label: 'Aero Sky', value: '#0284c7' },
  { label: 'Emerald', value: '#0f766e' },
  { label: 'Amber', value: '#d97706' },
];

export function MathScratchpad({ compact = false }: MathScratchpadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [activeStroke, setActiveStroke] = useState<Stroke | null>(null);
  const [inkColor, setInkColor] = useState('#0b1f33');
  const [eraserMode, setEraserMode] = useState(false);
  const [backdrop, setBackdrop] = useState<BackdropMode>('grid');

  const canvasWidth = compact ? 520 : 880;
  const canvasHeight = compact ? 300 : 420;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    if (backdrop === 'grid' || backdrop === 'axes') {
      const step = 28;
      ctx.strokeStyle = 'rgba(2, 132, 199, 0.14)';
      ctx.lineWidth = 1;
      for (let x = step; x < canvasWidth; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvasHeight);
        ctx.stroke();
      }
      for (let y = step; y < canvasHeight; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvasWidth, y);
        ctx.stroke();
      }
    }

    if (backdrop === 'axes') {
      const cx = canvasWidth / 2;
      const cy = canvasHeight / 2;
      ctx.strokeStyle = 'rgba(11, 31, 51, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, cy);
      ctx.lineTo(canvasWidth, cy);
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, canvasHeight);
      ctx.stroke();
    }

    const allStrokes = activeStroke ? [...strokes, activeStroke] : strokes;
    for (const stroke of allStrokes) {
      if (stroke.points.length === 0) continue;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = stroke.eraser ? '#ffffff' : stroke.color;
      ctx.lineWidth = stroke.eraser ? 18 : stroke.width;
      ctx.beginPath();
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i += 1) {
        ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
      }
      if (stroke.points.length === 1) {
        ctx.lineTo(stroke.points[0].x + 0.1, stroke.points[0].y + 0.1);
      }
      ctx.stroke();
      ctx.restore();
    }
  }, [strokes, activeStroke, backdrop, canvasWidth, canvasHeight]);

  function getPoint(event: PointerEvent<HTMLCanvasElement>): StrokePoint {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvasWidth,
      y: ((event.clientY - rect.top) / rect.height) * canvasHeight,
    };
  }

  function handlePointerDown(event: PointerEvent<HTMLCanvasElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    const pt = getPoint(event);
    setActiveStroke({
      color: inkColor,
      width: 2.6,
      eraser: eraserMode,
      points: [pt],
    });
  }

  function handlePointerMove(event: PointerEvent<HTMLCanvasElement>) {
    if (!activeStroke) return;
    const pt = getPoint(event);
    setActiveStroke((prev) =>
      prev ? { ...prev, points: [...prev.points, pt] } : null,
    );
  }

  function handlePointerUp() {
    if (!activeStroke) return;
    setStrokes((prev) => [...prev, activeStroke]);
    setActiveStroke(null);
  }

  function handleDownload() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'algebrain-scratchpad.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sky-900/12 bg-white/88 p-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {INK_COLORS.map((c) => (
            <button
              key={c.value}
              type="button"
              aria-label={`Select ${c.label}`}
              onClick={() => {
                setInkColor(c.value);
                setEraserMode(false);
              }}
              className={`flex h-8 w-8 items-center justify-center rounded-full border-2 cursor-pointer ${
                !eraserMode && inkColor === c.value
                  ? 'border-[#0284c7] scale-110'
                  : 'border-white shadow-sm'
              }`}
              style={{ backgroundColor: c.value }}
            />
          ))}
          <Button
            onClick={() => setEraserMode((e) => !e)}
            className={`inline-flex min-h-8 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
              eraserMode ? 'aero-btn-primary' : 'aero-btn-glass'
            }`}
          >
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            Eraser
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['grid', 'axes', 'blank'] as const).map((mode) => (
            <Button
              key={mode}
              onClick={() => setBackdrop(mode)}
              className={`inline-flex min-h-8 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold capitalize cursor-pointer ${
                backdrop === mode ? 'aero-btn-primary' : 'aero-btn-glass'
              }`}
            >
              <Grid className="h-3 w-3" aria-hidden="true" />
              {mode}
            </Button>
          ))}
          <Button
            disabled={strokes.length === 0}
            onClick={() => setStrokes((prev) => prev.slice(0, -1))}
            className="aero-btn-glass inline-flex min-h-8 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold disabled:opacity-45 cursor-pointer"
          >
            <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
            Undo
          </Button>
          <Button
            disabled={strokes.length === 0}
            onClick={() => setStrokes([])}
            className="aero-btn-glass inline-flex min-h-8 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold disabled:opacity-45 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </Button>
          {!compact && (
            <Button
              onClick={handleDownload}
              className="aero-btn-glass inline-flex min-h-8 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#0369a1]" aria-hidden="true" />
              PNG
            </Button>
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-sky-900/15 bg-white shadow-inner">
        <canvas
          ref={canvasRef}
          width={canvasWidth}
          height={canvasHeight}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="block h-auto w-full touch-none cursor-crosshair"
          aria-label="Interactive math drawing scratchpad"
        />
      </div>

      <div className="flex items-center gap-1.5 text-xs text-[#2d4a66]">
        <PenTool className="h-3.5 w-3.5 text-[#0369a1]" aria-hidden="true" />
        Sketch triangles, number lines, algebra steps, or 2x2 matrices with mouse, touch, or stylus.
      </div>
    </div>
  );
}
