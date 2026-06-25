import { useState, useRef, useEffect } from 'react';
import { Check, X, Move, Minimize, Maximize, Sparkles, RefreshCw, Undo } from 'lucide-react';
import { removeImageBackground } from '../lib/backgroundRemover';

interface CropperProps {
  imageSrc: string;
  onCropComplete: (croppedBase64: string) => void;
  onCancel: () => void;
}

export default function Cropper({ imageSrc, onCropComplete, onCancel }: CropperProps) {
  const [zoom, setZoom] = useState(1);
  const [posX, setPosX] = useState(50); // percentage 0-100
  const [posY, setPosY] = useState(50); // percentage 0-100
  const [cropSize, setCropSize] = useState(80); // percentage of min-canvas dimension
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // States for background removal
  const [activeImageSrc, setActiveImageSrc] = useState(imageSrc);
  const [isBgRemoved, setIsBgRemoved] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Keep original source as-is on upload, only update state if parent imageSrc changes
  useEffect(() => {
    setActiveImageSrc(imageSrc);
    setIsBgRemoved(false);
  }, [imageSrc]);

  const handleToggleBackground = async () => {
    if (isBgRemoved) {
      // Restore original background
      setActiveImageSrc(imageSrc);
      setIsBgRemoved(false);
    } else {
      // Trigger background removal again
      setIsProcessing(true);
      try {
        const result = await removeImageBackground(imageSrc);
        setActiveImageSrc(result);
        setIsBgRemoved(true);
      } catch (err) {
        alert('Failed to isolate foreground background. Please try another portrait.');
      } finally {
        setIsProcessing(false);
      }
    }
  };

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Draw standard square image 300x300
      canvas.width = 300;
      canvas.height = 300;
      ctx.clearRect(0, 0, 300, 300);

      // Save context
      ctx.save();
      // Clip to circular or rounded avatar look (we will choose rounded corner card look)
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(0, 0, 300, 300, 16) : ctx.rect(0, 0, 300, 300);
      ctx.clip();

      // Calculate where to draw the source image based on zoom, posX, posY offsets
      // Let's compute dimensions
      const imgRatio = img.width / img.height;
      let drawW, drawH;
      if (imgRatio > 1) {
        // landscape
        drawH = 300 * zoom;
        drawW = drawH * imgRatio;
      } else {
        // portrait
        drawW = 300 * zoom;
        drawH = drawW / imgRatio;
      }

      // POS ranges from 0 to 100, where 50 represents centered.
      const shiftX = ((posX - 50) / 50) * (drawW - 300);
      const shiftY = ((posY - 50) / 50) * (drawH - 300);

      const x = (300 - drawW) / 2 + shiftX;
      const y = (300 - drawH) / 2 + shiftY;

      // Fill background: if background is removed, show a nice soft grid, else solid gray
      if (isBgRemoved) {
        // Transparent representation with off-white studio look
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 300, 300);
        
        // Add extremely subtle decorative grey pattern
        ctx.fillStyle = '#f9fafb';
        ctx.fillRect(0, 0, 150, 150);
        ctx.fillRect(150, 150, 150, 150);
      } else {
        ctx.fillStyle = '#f3f4f6';
        ctx.fillRect(0, 0, 300, 300);
      }

      ctx.drawImage(img, x, y, drawW, drawH);
      ctx.restore();
    };
    img.src = activeImageSrc;
  }, [activeImageSrc, zoom, posX, posY, isBgRemoved]);

  const handleApply = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      // Get base64 representation of the cropped image. Use PNG for transparent preservation!
      const dataUrl = canvas.toDataURL('image/png');
      onCropComplete(dataUrl);
    }
  };

  return (
    <div className="fixed inset-0 bg-neutral-900/80 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl overflow-hidden max-w-md w-full border border-neutral-250 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between bg-neutral-50">
          <h3 className="text-sm font-semibold text-neutral-900 tracking-tight">
            Adjust Employee Photo
          </h3>
          <button 
            type="button" 
            onClick={onCancel}
            className="text-neutral-400 hover:text-neutral-600 transition-colors p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Workspace */}
        <div className="p-6 flex flex-col items-center">
          <div className="relative bg-neutral-100 p-2 rounded-2xl border border-neutral-200 shadow-inner mb-4">
            <canvas 
              ref={canvasRef} 
              className="w-64 h-64 rounded-xl shadow-md border bg-white"
            />
            {/* Guide Grid overlay */}
            <div className="absolute inset-4 border border-dashed border-white/40 pointer-events-none rounded-lg flex items-center justify-center">
              <div className="absolute inset-0 border-l border-r border-white/20" />
              <div className="absolute inset-0 border-t border-b border-white/20" />
            </div>
          </div>

          {/* Background Isolation Premium Control Panel */}
          <div className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 flex items-center justify-between gap-3 mb-4">
            <div className="flex flex-col">
              <span className="text-xs font-bold text-neutral-800 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Background Isolation
              </span>
              <span className="text-[10px] text-neutral-500">
                {isProcessing ? 'Analyzing and stripping background...' : isBgRemoved ? 'Cleaned (Facial features preserved)' : 'Original background active'}
              </span>
            </div>
            
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleToggleBackground}
              className={`text-xs px-2.5 py-1.5 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                isProcessing
                  ? 'bg-neutral-100 text-neutral-400 border border-neutral-200 cursor-not-allowed'
                  : isBgRemoved
                  ? 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100'
                  : 'bg-neutral-900 text-white hover:bg-neutral-850'
              }`}
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-500" />
                  Processing...
                </>
              ) : isBgRemoved ? (
                <>
                  <Undo className="w-3.5 h-3.5 text-amber-600" />
                  Restore
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  Isolate Background
                </>
              )}
            </button>
          </div>

          {/* Controls */}
          <div className="w-full space-y-4">
            <div>
              <div className="flex justify-between text-xs font-mono text-neutral-500 mb-1">
                <span className="flex items-center gap-1"><Minimize className="w-3.5 h-3.5" /> Zoom-Out</span>
                <span className="flex items-center gap-1">Zoom-In <Maximize className="w-3.5 h-3.5" /></span>
              </div>
              <input 
                type="range"
                min="0.5"
                max="3"
                step="0.05"
                value={zoom}
                onChange={(e) => setZoom(parseFloat(e.target.value))}
                className="w-full accent-amber-500 bg-neutral-200 rounded-lg appearance-none h-1.5 cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-neutral-400 mb-1">X Align (Horizontal)</label>
                <input 
                  type="range"
                  min="0"
                  max="100"
                  value={posX}
                  onChange={(e) => setPosX(parseInt(e.target.value))}
                  className="w-full accent-amber-500 bg-neutral-200 rounded-lg appearance-none h-1.5 cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-neutral-400 mb-1">Y Align (Vertical)</label>
                <input 
                  type="range"
                  min="0"
                  max="100"
                  value={posY}
                  onChange={(e) => setPosY(parseInt(e.target.value))}
                  className="w-full accent-amber-500 bg-neutral-200 rounded-lg appearance-none h-1.5 cursor-pointer"
                />
              </div>
            </div>
            
            <p className="text-center text-[11px] font-sans text-neutral-450 italic">
              Use the sliders to adjust center crop positioning and sizing.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-neutral-100 bg-neutral-50 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-neutral-200 rounded-lg text-sm text-neutral-600 hover:bg-neutral-100 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="px-4 py-2 bg-neutral-900 border border-neutral-900 text-white rounded-lg text-sm font-medium hover:bg-neutral-850 flex items-center gap-2 transition-colors hover:shadow-sm"
          >
            <Check className="w-4 h-4 text-amber-500" /> Apply & Crop
          </button>
        </div>

      </div>
    </div>
  );
}
