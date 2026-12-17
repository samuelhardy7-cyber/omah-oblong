import React, { useEffect, useRef, useState } from 'react';
import {
  Brush,
  Download,
  Eraser,
  Layers,
  Move,
  Printer,
  RotateCcw,
  Shapes,
  Trash2,
  Type,
  Undo2,
} from 'lucide-react';
import {
  BATIK_MOTIF_ASSETS,
  BatikMotifAsset,
  INK_SWATCHES,
  SHIRT_COLORS,
  ShirtExhibit,
} from '../data/exhibitionData';
import { TShirtTemplateOutline } from './BatikDecor';

export interface StudioElement {
  id: string;
  kind: 'motif' | 'shape' | 'text';
  motifId?: string;
  shapeType?: 'circle' | 'diamond' | 'bar';
  text?: string;
  fontStyle?: 'serif' | 'sans';
  x: number; // percentage 0-100 inside artboard
  y: number; // percentage 0-100 inside artboard
  scale: number; // 0.35 - 1.8
  rotation: number; // -180 to 180
  color: string;
}

interface DesignStudioProps {
  presetRequest: { exhibit: ShirtExhibit; seq: number } | null;
  onSendToSimulator: (payload: {
    designDataUrl: string;
    shirtColorHex: string;
    primaryInkHex: string;
    title: string;
  }) => void;
}

const ARTBOARD_W = 220;
const ARTBOARD_H = 270;
const EXPORT_SCALE = 2;

const PROVERB_PRESETS = [
  'URIP IKU URUP',
  'JOGJA ISTIMEWA',
  'ALON-ALON WATON KELAKON',
  'MEMAYU HAYUNING BAWANA',
  'SUGENG RAWUH',
];

function createPresetElements(exhibit: ShirtExhibit): StudioElement[] {
  const elements: StudioElement[] = [];
  const ink = exhibit.inkColorHex;
  exhibit.stampsSuggested.forEach((motifId, idx) => {
    elements.push({
      id: `preset-${motifId}-${idx}-${Date.now()}`,
      kind: 'motif',
      motifId,
      x: 50,
      y: idx === 0 ? 44 : 78,
      scale: idx === 0 ? 1.0 : 0.72,
      rotation: 0,
      color: ink,
    });
  });
  elements.push({
    id: `preset-text-${Date.now()}`,
    kind: 'text',
    text: exhibit.line.toUpperCase(),
    fontStyle: 'serif',
    x: 50,
    y: 16,
    scale: 0.9,
    rotation: 0,
    color: ink,
  });
  return elements;
}

export const DesignStudio: React.FC<DesignStudioProps> = ({
  presetRequest,
  onSendToSimulator,
}) => {
  const [shirtColor, setShirtColor] = useState<string>(SHIRT_COLORS[0].hex);
  const [toolMode, setToolMode] = useState<'arrange' | 'draw' | 'erase'>('arrange');
  const [brushColor, setBrushColor] = useState<string>(INK_SWATCHES[0].hex);
  const [brushSize, setBrushSize] = useState<number>(5);
  const [activeToolTab, setActiveToolTab] = useState<'motifs' | 'shapes' | 'text'>('motifs');

  const [elements, setElements] = useState<StudioElement[]>([
    {
      id: 'init-gunungan',
      kind: 'motif',
      motifId: 'gunungan',
      x: 50,
      y: 44,
      scale: 1.05,
      rotation: 0,
      color: '#F4EBDD',
    },
    {
      id: 'init-parang',
      kind: 'motif',
      motifId: 'parang',
      x: 50,
      y: 80,
      scale: 0.85,
      rotation: 0,
      color: '#C68B43',
    },
    {
      id: 'init-title',
      kind: 'text',
      text: 'OMAH OBLONG JOGJA',
      fontStyle: 'serif',
      x: 50,
      y: 13,
      scale: 0.9,
      rotation: 0,
      color: '#F4EBDD',
    },
  ]);

  const [selectedId, setSelectedId] = useState<string | null>('init-gunungan');
  const [customTextInput, setCustomTextInput] = useState<string>('URIP IKU URUP');
  const [customFontStyle, setCustomFontStyle] = useState<'serif' | 'sans'>('serif');
  const [designTitle, setDesignTitle] = useState<string>('My Batik Oblong');

  const drawCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokeHistoryRef = useRef<ImageData[]>([]);
  const isDrawingRef = useRef<boolean>(false);
  const artboardRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  // Initialize freehand canvas transparent
  useEffect(() => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, []);

  // Load preset from Exhibit Archive when clicked
  useEffect(() => {
    if (!presetRequest) return;
    const { exhibit } = presetRequest;
    setShirtColor(exhibit.shirtColorHex);
    setBrushColor(exhibit.inkColorHex);
    const nextElements = createPresetElements(exhibit);
    setElements(nextElements);
    setSelectedId(nextElements[0]?.id ?? null);
    setDesignTitle(`${exhibit.title} Remix`);
    clearDrawingCanvas();
  }, [presetRequest]);

  const saveStrokeSnapshot = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
    strokeHistoryRef.current = [...strokeHistoryRef.current.slice(-14), snapshot];
  };

  const handleUndoStroke = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx || strokeHistoryRef.current.length === 0) return;
    const prev = strokeHistoryRef.current[strokeHistoryRef.current.length - 1];
    strokeHistoryRef.current = strokeHistoryRef.current.slice(0, -1);
    ctx.putImageData(prev, 0, 0);
  };

  const clearDrawingCanvas = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    saveStrokeSnapshot();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (toolMode === 'arrange') return;
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    saveStrokeSnapshot();
    isDrawingRef.current = true;
    canvas.setPointerCapture(e.pointerId);

    const pt = getCanvasPoint(e);
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = brushSize * EXPORT_SCALE;
    if (toolMode === 'erase') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = brushColor;
    }
    ctx.lineTo(pt.x + 0.01, pt.y + 0.01);
    ctx.stroke();
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || toolMode === 'arrange') return;
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getCanvasPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const canvas = drawCanvasRef.current;
    if (canvas && canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
  };

  // Dragging elements in Arrange Mode
  const handleElementPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    el: StudioElement
  ) => {
    if (toolMode !== 'arrange') return;
    e.stopPropagation();
    setSelectedId(el.id);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      id: el.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: el.x,
      origY: el.y,
    };
  };

  const handleElementPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current || !artboardRef.current) return;
    const rect = artboardRef.current.getBoundingClientRect();
    const dxPct = ((e.clientX - dragStateRef.current.startX) / rect.width) * 100;
    const dyPct = ((e.clientY - dragStateRef.current.startY) / rect.height) * 100;
    const nextX = Math.max(8, Math.min(92, dragStateRef.current.origX + dxPct));
    const nextY = Math.max(8, Math.min(92, dragStateRef.current.origY + dyPct));

    const targetId = dragStateRef.current.id;
    setElements((prev) =>
      prev.map((item) => (item.id === targetId ? { ...item, x: nextX, y: nextY } : item))
    );
  };

  const handleElementPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStateRef.current) {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      dragStateRef.current = null;
    }
  };

  const addMotifElement = (motif: BatikMotifAsset) => {
    const id = `motif-${motif.id}-${Date.now()}`;
    const newEl: StudioElement = {
      id,
      kind: 'motif',
      motifId: motif.id,
      x: 50,
      y: 50,
      scale: 0.9,
      rotation: 0,
      color: brushColor,
    };
    setElements((prev) => [...prev, newEl]);
    setSelectedId(id);
    setToolMode('arrange');
  };

  const addShapeElement = (shapeType: 'circle' | 'diamond' | 'bar') => {
    const id = `shape-${shapeType}-${Date.now()}`;
    const newEl: StudioElement = {
      id,
      kind: 'shape',
      shapeType,
      x: 50,
      y: 50,
      scale: 0.9,
      rotation: 0,
      color: brushColor,
    };
    setElements((prev) => [...prev, newEl]);
    setSelectedId(id);
    setToolMode('arrange');
  };

  const addTextElement = (textValue?: string) => {
    const clean = (textValue ?? customTextInput).trim();
    if (!clean) return;
    const id = `text-${Date.now()}`;
    const newEl: StudioElement = {
      id,
      kind: 'text',
      text: clean,
      fontStyle: customFontStyle,
      x: 50,
      y: 24,
      scale: 0.95,
      rotation: 0,
      color: brushColor,
    };
    setElements((prev) => [...prev, newEl]);
    setSelectedId(id);
    setToolMode('arrange');
  };

  const selectedElement = elements.find((e) => e.id === selectedId) ?? null;

  const updateSelected = (patch: Partial<StudioElement>) => {
    if (!selectedId) return;
    setElements((prev) => prev.map((el) => (el.id === selectedId ? { ...el, ...patch } : el)));
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    setElements((prev) => prev.filter((el) => el.id !== selectedId));
    setSelectedId(null);
  };

  const resetStudio = () => {
    setElements([]);
    setSelectedId(null);
    clearDrawingCanvas();
  };

  // Render composite artwork (transparent background) for PNG export and Sablon Simulator
  const renderCompositeArtboard = (includeShirtBackground: boolean): string => {
    const outW = includeShirtBackground ? 640 : ARTBOARD_W * EXPORT_SCALE;
    const outH = includeShirtBackground ? 720 : ARTBOARD_H * EXPORT_SCALE;
    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d')!;

    if (includeShirtBackground) {
      ctx.fillStyle = '#EAE0D0';
      ctx.fillRect(0, 0, outW, outH);

      // Draw simplified crisp T-shirt silhouette scaled cleanly
      ctx.save();
      ctx.scale(640 / 420, 720 / 460);
      const shirtPath = new Path2D(
        'M148 34 C172 60, 248 60, 272 34 L344 58 L398 148 L342 178 L314 130 L314 426 L106 426 L106 130 L78 178 L22 148 L76 58 Z'
      );
      ctx.fillStyle = shirtColor;
      ctx.fill(shirtPath);
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(31, 19, 12, 0.25)';
      ctx.stroke(shirtPath);
      ctx.restore();
    }

    const offsetX = includeShirtBackground ? (640 - ARTBOARD_W * 1.45) / 2 : 0;
    const offsetY = includeShirtBackground ? 175 : 0;
    const artScale = includeShirtBackground ? 1.45 : EXPORT_SCALE;

    ctx.save();
    ctx.translate(offsetX, offsetY);

    // 1. Freehand sketch layer
    if (drawCanvasRef.current) {
      ctx.drawImage(
        drawCanvasRef.current,
        0,
        0,
        ARTBOARD_W * artScale,
        ARTBOARD_H * artScale
      );
    }

    // 2. Vector motif, shape & text elements
    for (const el of elements) {
      const cx = (el.x / 100) * ARTBOARD_W * artScale;
      const cy = (el.y / 100) * ARTBOARD_H * artScale;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((el.rotation * Math.PI) / 180);

      if (el.kind === 'motif' && el.motifId) {
        const motif = BATIK_MOTIF_ASSETS.find((m) => m.id === el.motifId);
        if (motif) {
          const [, , vbW, vbH] = motif.viewBox.split(' ').map(Number);
          const baseDisplaySize = 86 * el.scale * (artScale / EXPORT_SCALE) * (EXPORT_SCALE / 1);
          const s = baseDisplaySize / Math.max(vbW, vbH);
          ctx.scale(s, s);
          ctx.translate(-vbW / 2, -vbH / 2);

          motif.paths.forEach((p) => {
            ctx.fillStyle = el.color;
            ctx.globalAlpha = p.opacity ?? 1;
            const path2d = new Path2D(p.d);
            ctx.fill(path2d, p.fillRule || 'nonzero');
          });
        }
      } else if (el.kind === 'shape') {
        const size = 64 * el.scale * artScale;
        ctx.strokeStyle = el.color;
        ctx.fillStyle = el.color;
        ctx.lineWidth = 3 * artScale;
        if (el.shapeType === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, size * 0.45, 0, Math.PI * 2);
          ctx.stroke();
        } else if (el.shapeType === 'diamond') {
          ctx.beginPath();
          ctx.moveTo(0, -size * 0.5);
          ctx.lineTo(size * 0.5, 0);
          ctx.lineTo(0, size * 0.5);
          ctx.lineTo(-size * 0.5, 0);
          ctx.closePath();
          ctx.stroke();
        } else if (el.shapeType === 'bar') {
          ctx.fillRect(-size * 0.75, -3 * artScale, size * 1.5, 6 * artScale);
        }
      } else if (el.kind === 'text' && el.text) {
        const fontSize = Math.round(14 * el.scale * artScale);
        ctx.fillStyle = el.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font =
          el.fontStyle === 'serif'
            ? `600 ${fontSize}px Fraunces, Georgia, serif`
            : `700 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText(el.text, 0, 0, ARTBOARD_W * 0.9 * artScale);
      }

      ctx.restore();
    }

    ctx.restore();
    return canvas.toDataURL('image/png');
  };

  const handleDownloadPng = () => {
    const dataUrl = renderCompositeArtboard(true);
    const link = document.createElement('a');
    link.download = `${designTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'omah-oblong-design'}.png`;
    link.href = dataUrl;
    link.click();
  };

  const handleSendToSablon = () => {
    const designDataUrl = renderCompositeArtboard(false);
    const firstColor = elements[0]?.color || brushColor;
    onSendToSimulator({
      designDataUrl,
      shirtColorHex: shirtColor,
      primaryInkHex: firstColor,
      title: designTitle.trim() || 'Custom Studio Design',
    });
  };

  return (
    <section id="studio" className="py-20 px-6 md:px-10 bg-[#F5EDE2] batik-kawung-bg">
      <div className="max-w-6xl mx-auto">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-mono uppercase tracking-widest text-[#7A4B2A] mb-2">
            Interactive Batik & Oblong Studio
          </p>
          <h2 className="text-3xl md:text-4xl font-serif font-semibold text-[#1F130C] text-balance">
            Compose Your Own Yogyakarta T-Shirt Design
          </h2>
          <p className="text-[#5E4331] mt-3 leading-relaxed">
            Sketch freely by hand, stamp traditional Javanese batik motifs and architectural landmarks,
            combine geometric frames with proverbs, then download your mockup or transfer your artwork
            directly onto the silkscreen in the printing game below.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Toolbox: Tools, Motifs, Shapes, Text */}
          <div className="lg:col-span-5 bg-[#FBF8F3] border border-[#D8C7B2] rounded-xl p-5 space-y-5">
            {/* Mode Switcher */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono uppercase tracking-wider text-[#7A4B2A]">
                  Canvas Tool
                </span>
                <span className="text-xs text-[#5E4331]">
                  {toolMode === 'arrange'
                    ? 'Drag & resize elements'
                    : toolMode === 'draw'
                    ? 'Sketch directly on shirt'
                    : 'Erase freehand strokes'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#EFE5D5] rounded-lg">
                <button
                  type="button"
                  onClick={() => setToolMode('arrange')}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    toolMode === 'arrange'
                      ? 'bg-[#2A1910] text-[#FBF8F3]'
                      : 'text-[#4A2E1B] hover:bg-[#E4D5BE]'
                  }`}
                >
                  <Move className="w-3.5 h-3.5" />
                  Arrange
                </button>
                <button
                  type="button"
                  onClick={() => setToolMode('draw')}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    toolMode === 'draw'
                      ? 'bg-[#2A1910] text-[#FBF8F3]'
                      : 'text-[#4A2E1B] hover:bg-[#E4D5BE]'
                  }`}
                >
                  <Brush className="w-3.5 h-3.5" />
                  Freehand
                </button>
                <button
                  type="button"
                  onClick={() => setToolMode('erase')}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    toolMode === 'erase'
                      ? 'bg-[#2A1910] text-[#FBF8F3]'
                      : 'text-[#4A2E1B] hover:bg-[#E4D5BE]'
                  }`}
                >
                  <Eraser className="w-3.5 h-3.5" />
                  Eraser
                </button>
              </div>
            </div>

            {/* Freehand Brush Controls */}
            {(toolMode === 'draw' || toolMode === 'erase') && (
              <div className="p-3.5 bg-[#F5EDE2] border border-[#E2D4C0] rounded-lg space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="brush-size" className="font-medium text-[#2A1910]">
                    Brush Thickness: <span className="font-mono tabular-nums">{brushSize}px</span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleUndoStroke}
                      className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-[#FBF8F3] border border-[#D8C7B2] rounded hover:bg-[#EFE5D5] cursor-pointer"
                    >
                      <Undo2 className="w-3 h-3" />
                      Undo
                    </button>
                    <button
                      type="button"
                      onClick={clearDrawingCanvas}
                      className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-[#FBF8F3] border border-[#D8C7B2] rounded hover:bg-[#EFE5D5] cursor-pointer"
                    >
                      Clear Ink
                    </button>
                  </div>
                </div>
                <input
                  id="brush-size"
                  type="range"
                  min={2}
                  max={18}
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  className="w-full accent-[#7A4B2A]"
                />
              </div>
            )}

            {/* Shirt Fabric & Ink Palette */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 border-t border-[#EAE0D0]">
              <div>
                <span className="block text-xs font-mono text-[#7A4B2A] mb-2">
                  Shirt Cotton Color
                </span>
                <div className="flex flex-wrap gap-2">
                  {SHIRT_COLORS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      title={c.name}
                      aria-label={`Select shirt color ${c.name}`}
                      onClick={() => setShirtColor(c.hex)}
                      className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                        shirtColor === c.hex
                          ? 'border-[#1F130C] scale-110 ring-2 ring-[#BE884C]'
                          : 'border-[#C9B398] hover:scale-105'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-mono text-[#7A4B2A] mb-2">
                  Active Ink Color
                </span>
                <div className="flex flex-wrap gap-2">
                  {INK_SWATCHES.map((ink) => (
                    <button
                      key={ink.hex}
                      type="button"
                      title={ink.name}
                      aria-label={`Select ink color ${ink.name}`}
                      onClick={() => {
                        setBrushColor(ink.hex);
                        if (selectedId && toolMode === 'arrange') {
                          updateSelected({ color: ink.hex });
                        }
                      }}
                      className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                        brushColor === ink.hex
                          ? 'border-[#1F130C] scale-110 ring-2 ring-[#BE884C]'
                          : 'border-[#C9B398] hover:scale-105'
                      }`}
                      style={{ backgroundColor: ink.hex }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Stamp Library Tabs: Motifs / Shapes / Text */}
            <div className="pt-2 border-t border-[#EAE0D0]">
              <div className="flex items-center gap-1 p-1 bg-[#EFE5D5] rounded-lg mb-3">
                <button
                  type="button"
                  onClick={() => setActiveToolTab('motifs')}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    activeToolTab === 'motifs'
                      ? 'bg-[#FBF8F3] text-[#1F130C] shadow-xs'
                      : 'text-[#5E4331] hover:text-[#1F130C]'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  Batik Motifs
                </button>
                <button
                  type="button"
                  onClick={() => setActiveToolTab('shapes')}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    activeToolTab === 'shapes'
                      ? 'bg-[#FBF8F3] text-[#1F130C] shadow-xs'
                      : 'text-[#5E4331] hover:text-[#1F130C]'
                  }`}
                >
                  <Shapes className="w-3.5 h-3.5" />
                  Shapes
                </button>
                <button
                  type="button"
                  onClick={() => setActiveToolTab('text')}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    activeToolTab === 'text'
                      ? 'bg-[#FBF8F3] text-[#1F130C] shadow-xs'
                      : 'text-[#5E4331] hover:text-[#1F130C]'
                  }`}
                >
                  <Type className="w-3.5 h-3.5" />
                  Lettering
                </button>
              </div>

              {activeToolTab === 'motifs' && (
                <div className="grid grid-cols-2 gap-2 max-h-[260px] overflow-y-auto pr-1">
                  {BATIK_MOTIF_ASSETS.map((motif) => (
                    <button
                      key={motif.id}
                      type="button"
                      onClick={() => addMotifElement(motif)}
                      className="flex items-center gap-2.5 p-2.5 bg-[#F5EDE2] hover:bg-[#EAE0D0] border border-[#DFD1BE] rounded-lg text-left transition-colors cursor-pointer"
                    >
                      <svg
                        viewBox={motif.viewBox}
                        className="w-8 h-8 shrink-0 text-[#4A2E1B]"
                        fill="currentColor"
                      >
                        {motif.paths.map((p, idx) => (
                          <path
                            key={idx}
                            d={p.d}
                            fillRule={p.fillRule}
                            opacity={p.opacity ?? 1}
                          />
                        ))}
                      </svg>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#1F130C] truncate">
                          {motif.name}
                        </div>
                        <div className="text-[11px] text-[#6E472B] truncate">{motif.category}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {activeToolTab === 'shapes' && (
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => addShapeElement('circle')}
                    className="flex flex-col items-center gap-1.5 p-3 bg-[#F5EDE2] hover:bg-[#EAE0D0] border border-[#DFD1BE] rounded-lg text-xs font-medium text-[#1F130C] cursor-pointer"
                  >
                    <span className="w-7 h-7 rounded-full border-2 border-[#4A2E1B]" />
                    Ring Frame
                  </button>
                  <button
                    type="button"
                    onClick={() => addShapeElement('diamond')}
                    className="flex flex-col items-center gap-1.5 p-3 bg-[#F5EDE2] hover:bg-[#EAE0D0] border border-[#DFD1BE] rounded-lg text-xs font-medium text-[#1F130C] cursor-pointer"
                  >
                    <span className="w-6 h-6 rotate-45 border-2 border-[#4A2E1B]" />
                    Diamond
                  </button>
                  <button
                    type="button"
                    onClick={() => addShapeElement('bar')}
                    className="flex flex-col items-center gap-1.5 p-3 bg-[#F5EDE2] hover:bg-[#EAE0D0] border border-[#DFD1BE] rounded-lg text-xs font-medium text-[#1F130C] cursor-pointer"
                  >
                    <span className="w-8 h-1.5 bg-[#4A2E1B] my-2.5" />
                    Divider Rule
                  </button>
                </div>
              )}

              {activeToolTab === 'text' && (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={customTextInput}
                      maxLength={32}
                      onChange={(e) => setCustomTextInput(e.target.value)}
                      placeholder="Enter proverb or title..."
                      className="flex-1 px-3 py-2 text-xs bg-[#F5EDE2] border border-[#D8C7B2] rounded-lg text-[#1F130C] focus:outline-none focus:border-[#7A4B2A]"
                    />
                    <button
                      type="button"
                      onClick={() => addTextElement()}
                      className="px-3 py-2 text-xs font-semibold bg-[#7A4B2A] text-[#FBF8F3] hover:bg-[#593722] rounded-lg whitespace-nowrap cursor-pointer"
                    >
                      Add Text
                    </button>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-[#5E4331]">Typeface:</span>
                    <button
                      type="button"
                      onClick={() => setCustomFontStyle('serif')}
                      className={`px-2.5 py-1 rounded border text-xs cursor-pointer ${
                        customFontStyle === 'serif'
                          ? 'bg-[#2A1910] text-[#FBF8F3] border-[#2A1910]'
                          : 'bg-[#F5EDE2] text-[#4A2E1B] border-[#D8C7B2]'
                      }`}
                    >
                      Heritage Serif
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomFontStyle('sans')}
                      className={`px-2.5 py-1 rounded border text-xs cursor-pointer ${
                        customFontStyle === 'sans'
                          ? 'bg-[#2A1910] text-[#FBF8F3] border-[#2A1910]'
                          : 'bg-[#F5EDE2] text-[#4A2E1B] border-[#D8C7B2]'
                      }`}
                    >
                      Bold Sans
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {PROVERB_PRESETS.map((phrase) => (
                      <button
                        key={phrase}
                        type="button"
                        onClick={() => addTextElement(phrase)}
                        className="px-2.5 py-1 text-[11px] font-medium bg-[#EFE5D5] hover:bg-[#E2D4C0] text-[#3E2618] rounded transition-colors cursor-pointer"
                      >
                        + {phrase}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Selected Layer Inspector */}
            {selectedElement && (
              <div className="p-3.5 bg-[#EFE5D5] border border-[#CEBCA4] rounded-lg space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-medium text-[#2A1910]">
                    Selected Layer
                  </span>
                  <button
                    type="button"
                    onClick={deleteSelected}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#8E2A1B] hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>

                {selectedElement.kind === 'text' && (
                  <input
                    type="text"
                    value={selectedElement.text || ''}
                    maxLength={32}
                    onChange={(e) => updateSelected({ text: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-[#FBF8F3] border border-[#D8C7B2] rounded"
                  />
                )}

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <label className="block">
                    <span className="text-[#4D3627] flex justify-between mb-1">
                      <span>Scale</span>
                      <span className="font-mono tabular-nums">
                        {Math.round(selectedElement.scale * 100)}%
                      </span>
                    </span>
                    <input
                      type="range"
                      min={0.35}
                      max={1.7}
                      step={0.05}
                      value={selectedElement.scale}
                      onChange={(e) => updateSelected({ scale: Number(e.target.value) })}
                      className="w-full accent-[#7A4B2A]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[#4D3627] flex justify-between mb-1">
                      <span>Rotate</span>
                      <span className="font-mono tabular-nums">{selectedElement.rotation}°</span>
                    </span>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      step={5}
                      value={selectedElement.rotation}
                      onChange={(e) => updateSelected({ rotation: Number(e.target.value) })}
                      className="w-full accent-[#7A4B2A]"
                    />
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Right Stage: T-Shirt Artboard & Export Actions */}
          <div className="lg:col-span-7 bg-[#FBF8F3] border border-[#D8C7B2] rounded-xl p-6 flex flex-col items-center">
            <div className="w-full flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-[#EAE0D0]">
              <input
                type="text"
                value={designTitle}
                onChange={(e) => setDesignTitle(e.target.value)}
                aria-label="Design name"
                className="font-serif text-lg font-semibold text-[#1F130C] bg-transparent border-b border-transparent focus:border-[#7A4B2A] focus:outline-none px-1"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={resetStudio}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#5E4331] hover:text-[#1F130C] bg-[#EFE5D5] hover:bg-[#E4D5BE] rounded-lg transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Clear All
                </button>
              </div>
            </div>

            {/* T-Shirt Stage */}
            <div
              className="relative w-full max-w-[420px] aspect-[420/460] bg-[#EAE0D0] rounded-xl border border-[#DFD1BE] flex items-center justify-center select-none overflow-hidden"
              onClick={() => {
                if (toolMode === 'arrange') setSelectedId(null);
              }}
            >
              <TShirtTemplateOutline shirtColor={shirtColor} />

              {/* Printable Chest Artboard */}
              <div
                ref={artboardRef}
                style={{
                  width: `${(ARTBOARD_W / 420) * 100}%`,
                  height: `${(ARTBOARD_H / 460) * 100}%`,
                  top: '24%',
                }}
                className={`absolute border border-dashed transition-colors ${
                  toolMode === 'draw' || toolMode === 'erase'
                    ? 'border-[#BE884C]/80 cursor-crosshair'
                    : 'border-[#BE884C]/40'
                }`}
              >
                {/* Freehand Drawing Canvas */}
                <canvas
                  ref={drawCanvasRef}
                  width={ARTBOARD_W * EXPORT_SCALE}
                  height={ARTBOARD_H * EXPORT_SCALE}
                  onPointerDown={handleCanvasPointerDown}
                  onPointerMove={handleCanvasPointerMove}
                  onPointerUp={handleCanvasPointerUp}
                  onPointerCancel={handleCanvasPointerUp}
                  className={`absolute inset-0 w-full h-full touch-none ${
                    toolMode === 'arrange' ? 'pointer-events-none' : 'pointer-events-auto z-20'
                  }`}
                />

                {/* Interactive Motif / Shape / Text Elements */}
                {elements.map((el) => {
                  const isSelected = el.id === selectedId && toolMode === 'arrange';
                  const motif =
                    el.kind === 'motif'
                      ? BATIK_MOTIF_ASSETS.find((m) => m.id === el.motifId)
                      : null;

                  return (
                    <div
                      key={el.id}
                      onPointerDown={(e) => handleElementPointerDown(e, el)}
                      onPointerMove={handleElementPointerMove}
                      onPointerUp={handleElementPointerUp}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (toolMode === 'arrange') setSelectedId(el.id);
                      }}
                      style={{
                        left: `${el.x}%`,
                        top: `${el.y}%`,
                        transform: `translate(-50%, -50%) rotate(${el.rotation}deg)`,
                        color: el.color,
                      }}
                      className={`absolute touch-none ${
                        toolMode === 'arrange' ? 'cursor-grab active:cursor-grabbing z-10' : 'pointer-events-none'
                      } ${
                        isSelected
                          ? 'outline-1 outline-dashed outline-[#BE884C] ring-1 ring-[#FBF8F3]/40 p-1'
                          : 'p-1'
                      }`}
                    >
                      {el.kind === 'motif' && motif && (
                        <svg
                          viewBox={motif.viewBox}
                          style={{
                            width: `${86 * el.scale}px`,
                            height: `${86 * el.scale}px`,
                          }}
                          fill="currentColor"
                        >
                          {motif.paths.map((p, idx) => (
                            <path
                              key={idx}
                              d={p.d}
                              fillRule={p.fillRule}
                              opacity={p.opacity ?? 1}
                            />
                          ))}
                        </svg>
                      )}

                      {el.kind === 'shape' && el.shapeType === 'circle' && (
                        <div
                          style={{
                            width: `${58 * el.scale}px`,
                            height: `${58 * el.scale}px`,
                            borderColor: el.color,
                          }}
                          className="rounded-full border-[3px]"
                        />
                      )}

                      {el.kind === 'shape' && el.shapeType === 'diamond' && (
                        <div
                          style={{
                            width: `${48 * el.scale}px`,
                            height: `${48 * el.scale}px`,
                            borderColor: el.color,
                          }}
                          className="rotate-45 border-[3px]"
                        />
                      )}

                      {el.kind === 'shape' && el.shapeType === 'bar' && (
                        <div
                          style={{
                            width: `${96 * el.scale}px`,
                            height: `${6 * el.scale}px`,
                            backgroundColor: el.color,
                          }}
                        />
                      )}

                      {el.kind === 'text' && (
                        <div
                          style={{
                            fontSize: `${14 * el.scale}px`,
                            color: el.color,
                            fontFamily:
                              el.fontStyle === 'serif'
                                ? 'Fraunces, Georgia, serif'
                                : '"Plus Jakarta Sans", sans-serif',
                          }}
                          className="font-semibold tracking-wider whitespace-nowrap leading-none"
                        >
                          {el.text}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="w-full flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mt-5 pt-4 border-t border-[#EAE0D0]">
              <p className="text-xs text-[#5E4331]">
                Tip: Combine freehand sketches with batik motifs, then send your stencil to the
                screen-printing simulator below.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#EFE5D5] hover:bg-[#E4D5BE] text-[#2A1910] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Download PNG
                </button>
                <button
                  type="button"
                  onClick={handleSendToSablon}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#7A4B2A] hover:bg-[#593722] text-[#FBF8F3] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Print in Sablon Game
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
