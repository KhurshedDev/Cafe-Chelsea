import React, { useEffect, useRef, useState } from 'react';

interface SignatureCanvasProps {
  onSignatureChange: (dataUrl: string | null) => void;
  resetTrigger?: number;
}

export function SignatureCanvas({ onSignatureChange, resetTrigger = 0 }: SignatureCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const [hasStroke, setHasStroke] = useState(false);

  const setupCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(dpr, dpr);
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#b7c4ff';
    }
  };

  useEffect(() => {
    setupCanvas();
    const handleResize = () => {
      if (!hasStroke) setupCanvas();
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (resetTrigger > 0) {
      clearCanvas();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetTrigger]);

  const getPointerPos = (
    e: React.PointerEvent<HTMLCanvasElement>
  ): { x: number; y: number } => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    setHasStroke(true);

    const pos = getPointerPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pos = getPointerPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const canvas = canvasRef.current;
    if (canvas) {
      onSignatureChange(canvas.toDataURL('image/png'));
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
    onSignatureChange(null);
  };

  return (
    <div className="rounded-2xl bg-surface-container p-4 flex flex-col gap-2 shadow-md border border-outline-variant/30">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="material-symbols-outlined text-primary text-[20px]">draw</span>
          <h3 className="text-[18px] leading-[24px] font-semibold tracking-[-0.01em] text-on-surface truncate">
            Подпись участника (Роспись пальцем)
          </h3>
        </div>
        <button
          type="button"
          onClick={clearCanvas}
          className="flex items-center gap-1 min-h-[36px] px-2.5 rounded-lg text-[13px] font-semibold text-error hover:bg-error-container/20 active:scale-95 transition-all shrink-0"
        >
          <span className="material-symbols-outlined text-[16px]">ink_eraser</span>
          <span>Очистить</span>
        </button>
      </div>

      <p className="text-[12px] leading-[18px] text-on-surface-variant">
        Распишитесь пальцем в поле ниже для верификации карточки перед администратором бара.
      </p>

      <div className="relative w-full h-28 bg-surface-container-lowest rounded-xl overflow-hidden shadow-inner touch-none flex items-center justify-center border border-primary/30">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-full relative z-10 cursor-crosshair touch-none"
        />
        {!hasStroke && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40 gap-2 px-4">
            <span className="material-symbols-outlined text-[26px] text-primary">gesture</span>
            <span className="text-[13px] font-semibold text-on-surface-variant">
              Место для персонального автографа
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
