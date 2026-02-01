import React, { useRef, useEffect, useCallback, useState, forwardRef, useImperativeHandle } from 'react';
import { Point } from '@/types';

interface SignatureCanvasProps {
  onSignatureChange?: (hasSignature: boolean) => void;
  onStrokeData?: (data: { strokeCount: number; totalDistance: number; duration: number }) => void;
}

export interface SignatureCanvasRef {
  clear: () => void;
}

const SignatureCanvas = forwardRef<SignatureCanvasRef, SignatureCanvasProps>(({
  onSignatureChange,
  onStrokeData
}, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasContent, setHasContent] = useState(false);
  const drawingStateRef = useRef({
    isDrawing: false,
    startTime: null as number | null,
    strokeCount: 0,
    totalDistance: 0,
    lastPoint: null as Point | null,
    animationFrameId: null as number | null,
    pendingPoint: null as Point | null
  });

  const setupCanvas = useCallback((canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;

    ctx.scale(dpr, dpr);

    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1a202c';
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    setupCanvas(canvas);

    const handleResize = () => {
      const tempCanvas = document.createElement('canvas');
      const tempCtx = tempCanvas.getContext('2d');
      const ctx = canvas.getContext('2d');
      if (!ctx || !tempCtx) return;

      const currentImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();

      tempCanvas.width = canvas.width;
      tempCanvas.height = canvas.height;
      tempCtx.putImageData(currentImageData, 0, 0);

      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;

      ctx.scale(dpr, dpr);
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#1a202c';

      ctx.drawImage(tempCanvas, 0, 0, rect.width, rect.height);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(canvas);

    return () => {
      resizeObserver.disconnect();
    };
  }, [setupCanvas]);

  const getCoordinates = useCallback((e: MouseEvent | TouchEvent): Point => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0, timestamp: Date.now() };

    const rect = canvas.getBoundingClientRect();
    let clientX: number, clientY: number;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
      timestamp: Date.now()
    };
  }, []);

  const drawSegment = useCallback((point: Point) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !drawingStateRef.current.lastPoint) return;

    const lastPoint = drawingStateRef.current.lastPoint;
    const dx = point.x - lastPoint.x;
    const dy = point.y - lastPoint.y;
    drawingStateRef.current.totalDistance += Math.sqrt(dx * dx + dy * dy);

    ctx.beginPath();
    ctx.moveTo(lastPoint.x, lastPoint.y);
    ctx.lineTo(point.x, point.y);
    ctx.stroke();

    drawingStateRef.current.lastPoint = point;
  }, []);

  const renderLoop = useCallback(() => {
    if (drawingStateRef.current.pendingPoint && drawingStateRef.current.isDrawing) {
      drawSegment(drawingStateRef.current.pendingPoint);
      drawingStateRef.current.pendingPoint = null;
    }
    drawingStateRef.current.animationFrameId = requestAnimationFrame(renderLoop);
  }, [drawSegment]);

  const startDrawing = useCallback((e: MouseEvent | TouchEvent) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;

    const coords = getCoordinates(e);
    const state = drawingStateRef.current;

    state.isDrawing = true;
    state.lastPoint = coords;

    if (!state.startTime) {
      state.startTime = Date.now();
    }

    state.strokeCount++;
    setHasContent(true);
    onSignatureChange?.(true);

    if (!state.animationFrameId) {
      state.animationFrameId = requestAnimationFrame(renderLoop);
    }
  }, [getCoordinates, onSignatureChange, renderLoop]);

  const handleMove = useCallback((e: MouseEvent | TouchEvent) => {
    e.preventDefault();
    if (!drawingStateRef.current.isDrawing) return;

    const coords = getCoordinates(e);
    drawingStateRef.current.pendingPoint = coords;
  }, [getCoordinates]);

  const stopDrawing = useCallback(() => {
    const state = drawingStateRef.current;
    if (!state.isDrawing) return;

    state.isDrawing = false;
    state.lastPoint = null;

    if (state.animationFrameId) {
      cancelAnimationFrame(state.animationFrameId);
      state.animationFrameId = null;
    }

    const duration = state.startTime ? (Date.now() - state.startTime) / 1000 : 0;
    onStrokeData?.({
      strokeCount: state.strokeCount,
      totalDistance: state.totalDistance,
      duration
    });
  }, [onStrokeData]);

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas) return;

    const dpr = window.devicePixelRatio || 1;
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);

    const state = drawingStateRef.current;
    state.startTime = null;
    state.strokeCount = 0;
    state.totalDistance = 0;
    state.lastPoint = null;

    setHasContent(false);
    onSignatureChange?.(false);
  }, [onSignatureChange]);

  useImperativeHandle(ref, () => ({
    clear: clearCanvas
  }), [clearCanvas]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', handleMove);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseout', stopDrawing);

    canvas.addEventListener('touchstart', startDrawing, { passive: false });
    canvas.addEventListener('touchmove', handleMove, { passive: false });
    canvas.addEventListener('touchend', stopDrawing);

    return () => {
      canvas.removeEventListener('mousedown', startDrawing);
      canvas.removeEventListener('mousemove', handleMove);
      canvas.removeEventListener('mouseup', stopDrawing);
      canvas.removeEventListener('mouseout', stopDrawing);

      canvas.removeEventListener('touchstart', startDrawing);
      canvas.removeEventListener('touchmove', handleMove);
      canvas.removeEventListener('touchend', stopDrawing);
    };
  }, [startDrawing, handleMove, stopDrawing]);

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        className="w-full h-[300px] border-3 border-dashed border-slate-300 rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 cursor-crosshair transition-all duration-300 hover:border-blue-500 hover:bg-gradient-to-br hover:from-white hover:to-slate-50 hover:shadow-[0_0_0_4px_rgba(59,130,246,0.1)]"
      />
      {!hasContent && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-slate-400 text-lg font-medium pointer-events-none">
          请在上方绘制您的签名
        </div>
      )}
    </div>
  );
});

SignatureCanvas.displayName = 'SignatureCanvas';

export default SignatureCanvas;
