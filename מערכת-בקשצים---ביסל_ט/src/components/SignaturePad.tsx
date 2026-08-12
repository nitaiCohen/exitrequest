import React, { useRef, useState, useEffect } from 'react';
import { RotateCcw, PenTool, Type, Check } from 'lucide-react';

interface SignaturePadProps {
  onSave: (signatureDataUrlOrText: string) => void;
  savedValue?: string;
  placeholderName: string;
}

export default function SignaturePad({ onSave, savedValue, placeholderName }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [sigType, setSigType] = useState<'draw' | 'type'>(savedValue && !savedValue.startsWith('data:image') ? 'type' : 'draw');
  const [typedName, setTypedName] = useState(savedValue && !savedValue.startsWith('data:image') ? savedValue : placeholderName);
  const [hasDrawn, setHasDrawn] = useState(!!(savedValue && savedValue.startsWith('data:image')));

  useEffect(() => {
    if (sigType === 'draw' && !savedValue) {
      clearCanvas();
    }
  }, [sigType]);

  // Set up mouse/touch events for canvas drawing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || sigType !== 'draw') return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.strokeStyle = '#1e3a8a'; // Deep blue ink
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // If there is an existing drawn signature, draw it (or we can just show it)
    if (savedValue && savedValue.startsWith('data:image')) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = savedValue;
    }
  }, [sigType, savedValue]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    setHasDrawn(true);

    const pos = getEventPos(e, canvas);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pos = getEventPos(e, canvas);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    e.preventDefault();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    saveDrawnSignature();
  };

  const getEventPos = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    if ('touches' in e) {
      if (e.touches.length === 0) return { x: 0, y: 0 };
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    } else {
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
    onSave('');
  };

  const saveDrawnSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Check if canvas is empty before saving
    if (hasDrawn) {
      const dataUrl = canvas.toDataURL('image/png');
      onSave(dataUrl);
    }
  };

  const handleTypeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setTypedName(val);
    onSave(val);
  };

  const selectType = (type: 'draw' | 'type') => {
    setSigType(type);
    if (type === 'type') {
      onSave(typedName || placeholderName);
    } else {
      onSave('');
    }
  };

  return (
    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
      <div className="flex items-center justify-between mb-3">
        <label className="text-sm font-bold text-slate-700">חתימה דיגיטלית מאושרת</label>
        
        {/* Type selector */}
        <div className="flex gap-1 bg-slate-200 p-1 rounded-lg text-xs">
          <button
            type="button"
            onClick={() => selectType('draw')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium cursor-pointer transition-all ${sigType === 'draw' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <PenTool className="w-3.5 h-3.5" />
            ציור חתימה
          </button>
          <button
            type="button"
            onClick={() => selectType('type')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium cursor-pointer transition-all ${sigType === 'type' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <Type className="w-3.5 h-3.5" />
            הקלדת שם
          </button>
        </div>
      </div>

      {sigType === 'draw' ? (
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={400}
            height={130}
            className="signature-pad-canvas w-full h-[130px] bg-white border border-slate-300 rounded-lg shadow-inner"
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
          />
          <div className="absolute bottom-2.5 left-2.5 flex gap-2">
            <button
              type="button"
              onClick={clearCanvas}
              className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 px-2.5 py-1.5 rounded-md text-xs font-medium border border-slate-200 transition-all cursor-pointer"
              title="נקה חתימה"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              נקה
            </button>
          </div>
          {!hasDrawn && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-slate-400 text-xs">
              חתום כאן באמצעות העכבר או מגע
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <input
            type="text"
            value={typedName}
            onChange={handleTypeChange}
            className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-sans"
            placeholder="הקלד את שמך המלא לחתימה"
          />
          <div className="bg-white border border-slate-300 rounded-lg p-4 flex items-center justify-center min-h-[70px] shadow-xs select-none">
            <span className="font-mono text-xl italic font-bold tracking-wider text-blue-700 bg-blue-50/50 px-4 py-2 rounded-lg border border-dashed border-blue-200">
              {typedName || 'נא להקליד שם'}
            </span>
          </div>
          <p className="text-[10px] text-slate-400">
            * הקלדת שמך מהווה חתימה אלקטרונית מאושרת ומחייבת לצורכי נספח א'.
          </p>
        </div>
      )}
    </div>
  );
}
