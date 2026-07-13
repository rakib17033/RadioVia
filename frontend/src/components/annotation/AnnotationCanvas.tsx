'use client';
import { useRef, useEffect, useState, useCallback } from 'react';
import { Polygon, Point } from '@/types';

interface Props {
  imageUrl: string;
  polygons: Polygon[];
  onPolygonsChange: (polygons: Polygon[]) => void;
}

const PALETTE = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

export default function AnnotationCanvas({ imageUrl, polygons, onPolygonsChange }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentPoints, setCurrentPoints] = useState<Point[]>([]);
  const [mousePos, setMousePos] = useState<Point | null>(null);
  const [canvasReady, setCanvasReady] = useState(false);

  const getNextColor = () => PALETTE[polygons.length % PALETTE.length];

  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const rect = container.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      canvas.width = rect.width;
      canvas.height = rect.height;
      setCanvasReady(true);
    }
  }, []);

  const toCanvas = (p: Point): [number, number] => {
    const canvas = canvasRef.current!;
    return [p.x * canvas.width, p.y * canvas.height];
  };

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !canvasReady) return;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    polygons.forEach((poly) => {
      if (poly.points.length < 2) return;
      ctx.beginPath();
      const [fx, fy] = toCanvas(poly.points[0]);
      ctx.moveTo(fx, fy);
      poly.points.slice(1).forEach((p) => {
        const [x, y] = toCanvas(p);
        ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fillStyle = poly.color + '33';
      ctx.fill();
      ctx.strokeStyle = poly.color;
      ctx.lineWidth = 2;
      ctx.setLineDash([]);
      ctx.stroke();
      poly.points.forEach((p) => {
        const [x, y] = toCanvas(p);
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = poly.color;
        ctx.fill();
      });
    });

    if (currentPoints.length > 0) {
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#7c3aed';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const [sx, sy] = toCanvas(currentPoints[0]);
      ctx.moveTo(sx, sy);
      currentPoints.slice(1).forEach((p) => {
        const [x, y] = toCanvas(p);
        ctx.lineTo(x, y);
      });
      if (mousePos) {
        const [mx, my] = toCanvas(mousePos);
        ctx.lineTo(mx, my);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      currentPoints.forEach((p, i) => {
        const [x, y] = toCanvas(p);
        ctx.beginPath();
        ctx.arc(x, y, i === 0 ? 7 : 4, 0, Math.PI * 2);
        ctx.fillStyle = i === 0 ? '#7c3aed' : '#a78bfa';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
    }
  }, [polygons, currentPoints, mousePos, canvasReady]);

  useEffect(() => { draw(); }, [draw]);

  useEffect(() => {
    setCurrentPoints([]);
    setCanvasReady(false);
  }, [imageUrl]);

  const getPoint = (e: React.MouseEvent<HTMLCanvasElement>): Point => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    };
  };

  const isNearFirst = (p: Point): boolean => {
    if (currentPoints.length < 3) return false;
    const first = currentPoints[0];
    const canvas = canvasRef.current!;
    const dx = (p.x - first.x) * canvas.width;
    const dy = (p.y - first.y) * canvas.height;
    return Math.sqrt(dx * dx + dy * dy) < 14;
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const p = getPoint(e);
    if (isNearFirst(p)) {
      onPolygonsChange([
        ...polygons,
        { id: crypto.randomUUID(), points: currentPoints, color: getNextColor() },
      ]);
      setCurrentPoints([]);
      setMousePos(null);
    } else {
      setCurrentPoints((prev) => [...prev, p]);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (currentPoints.length > 0) setMousePos(getPoint(e));
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setCurrentPoints([]);
    setMousePos(null);
  };

  return (
    <div ref={containerRef} className="relative w-full h-full bg-slate-900 rounded-xl overflow-hidden">
      {imageUrl ? (
        <>
          <img
            src={imageUrl}
            alt="annotation target"
            className="w-full h-full object-contain block"
            onLoad={syncCanvasSize}
            draggable={false}
          />
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full cursor-crosshair"
            onClick={handleClick}
            onMouseMove={handleMouseMove}
            onContextMenu={handleContextMenu}
          />
          {currentPoints.length > 0 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur text-xs text-slate-300 px-3 py-1.5 rounded-full border border-slate-700 pointer-events-none">
              {currentPoints.length >= 3
                ? 'Click first point to close • Right-click to cancel'
                : `${currentPoints.length} point${currentPoints.length > 1 ? 's' : ''} — need ${3 - currentPoints.length} more to close`}
            </div>
          )}
        </>
      ) : (
        <div className="flex items-center justify-center h-full text-slate-600 text-sm">
          Select an image to annotate
        </div>
      )}
    </div>
  );
}
