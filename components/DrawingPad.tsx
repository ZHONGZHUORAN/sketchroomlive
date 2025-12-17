import React, { useRef, useState, useEffect } from 'react';

interface DrawingPadProps {
  onSave: (dataUrl: string) => void;
  onCancel: () => void;
}

const COLORS = [
  '#000000', // Black
  '#4B5563', // Gray
  '#DC2626', // Red
  '#2563EB', // Blue
  '#16A34A', // Green
  '#D97706', // Yellow/Orange
  '#9333EA', // Purple
  '#78350F', // Brown
];

const DrawingPad: React.FC<DrawingPadProps> = ({ onSave, onCancel }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [lineWidth, setLineWidth] = useState(3);
  const [color, setColor] = useState('#000000');
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = 400;
      canvas.height = 400;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
      }
    }
  }, []);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Reset composite operation for starting a new stroke based on tool
    ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
    
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = color; 
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) ctx.closePath();
    }
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      onSave(canvas.toDataURL('image/png'));
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <div className="border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transparency-grid">
        <canvas
          ref={canvasRef}
          className="cursor-crosshair touch-none"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
        />
      </div>

      <div className="flex flex-col gap-3 w-full">
        {/* Tools */}
        <div className="flex flex-wrap gap-2 w-full justify-center">
            <button
            onClick={() => setTool('pen')}
            className={`px-3 py-1 border-2 border-black font-bold text-sm ${
                tool === 'pen' ? 'bg-black text-white' : 'bg-white text-black'
            }`}
            >
            PEN
            </button>
            <button
            onClick={() => setTool('eraser')}
            className={`px-3 py-1 border-2 border-black font-bold text-sm ${
                tool === 'eraser' ? 'bg-black text-white' : 'bg-white text-black'
            }`}
            >
            ERASER
            </button>
            <button
            onClick={clearCanvas}
            className="px-3 py-1 border-2 border-black bg-white hover:bg-gray-100 font-bold text-sm"
            >
            CLEAR
            </button>
            <div className="flex items-center gap-2 border-2 border-black px-2 bg-white">
            <span className="text-xs font-bold">SIZE</span>
            <input 
                type="range" 
                min="1" 
                max="20" 
                value={lineWidth} 
                onChange={(e) => setLineWidth(Number(e.target.value))}
                className="w-20 accent-black"
            />
            </div>
        </div>

        {/* Colors */}
        <div className="flex flex-wrap gap-2 justify-center items-center p-2 bg-gray-100 border-2 border-black">
            {COLORS.map((c) => (
                <button
                    key={c}
                    onClick={() => { setColor(c); setTool('pen'); }}
                    className={`w-8 h-8 rounded-full border-2 border-black hover:scale-110 transition-transform ${color === c && tool === 'pen' ? 'ring-2 ring-black ring-offset-2' : ''}`}
                    style={{ backgroundColor: c }}
                    aria-label={`Select color ${c}`}
                />
            ))}
            <div className="relative group">
                <input 
                    type="color" 
                    value={color}
                    onChange={(e) => { setColor(e.target.value); setTool('pen'); }}
                    className="w-8 h-8 p-0 border-2 border-black rounded-full overflow-hidden cursor-pointer"
                />
            </div>
        </div>
      </div>

      <div className="flex gap-4 w-full mt-2">
        <button
          onClick={onCancel}
          className="flex-1 py-2 border-2 border-black font-bold hover:bg-gray-100"
        >
          CANCEL
        </button>
        <button
          onClick={handleSave}
          className="flex-1 py-2 border-2 border-black bg-black text-white font-bold shadow-[4px_4px_0px_0px_rgba(0,0,0,0.5)] hover:translate-y-[1px] hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,0.5)] active:translate-y-[4px] active:shadow-none transition-all"
        >
          ADD TO ROOM
        </button>
      </div>
    </div>
  );
};

export default DrawingPad;