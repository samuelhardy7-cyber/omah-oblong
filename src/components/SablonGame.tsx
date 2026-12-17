import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  Check,
  Flame,
  Lock,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  BATIK_MOTIF_ASSETS,
  INK_SPECS,
  INK_SWATCHES,
  InkSpec,
  SHIRT_COLORS,
} from '../data/exhibitionData';
import { TShirtTemplateOutline } from './BatikDecor';

export interface CustomStudioTransfer {
  designDataUrl: string;
  shirtColorHex: string;
  primaryInkHex: string;
  title: string;
  seq: number;
}

interface SablonGameProps {
  customTransfer: CustomStudioTransfer | null;
}

type GameStage = 'prep' | 'align' | 'ink' | 'pull' | 'cure' | 'result';

interface StencilOption {
  id: string;
  name: string;
  line: string;
  motifId?: string;
  subtitle: string;
}

interface PrintedRecord {
  id: string;
  stencilName: string;
  inkName: string;
  score: number;
  grade: string;
  shirtColor: string;
  inkColor: string;
  timestamp: string;
}

const BUILTIN_STENCILS: StencilOption[] = [
  {
    id: 'gunungan',
    name: 'Gunungan Wayang Crest',
    line: 'Kayontees',
    motifId: 'gunungan',
    subtitle: 'Fine-line tree of life shadow puppet',
  },
  {
    id: 'tugu',
    name: 'Tugu Yogyakarta Emblem',
    line: 'Jogja T-Shirt',
    motifId: 'tugu',
    subtitle: 'Historic city obelisk & axis mark',
  },
  {
    id: 'kawung',
    name: 'Kawung Royal Rosette',
    line: 'Jethe',
    motifId: 'kawung',
    subtitle: 'Classical four-petal batik geometry',
  },
];

const STORAGE_KEY = 'omah_oblong_sablon_prints_v1';

const STAGES_META: { id: GameStage; label: string }[] = [
  { id: 'prep', label: '01. Garment & Film' },
  { id: 'align', label: '02. Frame Align' },
  { id: 'ink', label: '03. Ink Pour' },
  { id: 'pull', label: '04. Squeegee Pull' },
  { id: 'cure', label: '05. Heat Cure' },
  { id: 'result', label: '06. Inspection' },
];

export const SablonGame: React.FC<SablonGameProps> = ({ customTransfer }) => {
  const [stage, setStage] = useState<GameStage>('prep');

  // Stage 1: Prep
  const [shirtColor, setShirtColor] = useState<string>(SHIRT_COLORS[0].hex);
  const [cottonGrade, setCottonGrade] = useState<'24s' | '30s'>('24s');
  const [selectedStencilId, setSelectedStencilId] = useState<string>('gunungan');

  // Stage 2: Frame alignment offset in px (-36..36)
  const [frameOffset, setFrameOffset] = useState<{ x: number; y: number }>({ x: 24, y: -18 });
  const [alignmentScore, setAlignmentScore] = useState<number>(0);
  const alignDragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  // Stage 3: Ink choice & pour progress
  const [inkSpec, setInkSpec] = useState<InkSpec>(INK_SPECS[0]);
  const [inkColor, setInkColor] = useState<string>(INK_SWATCHES[0].hex);
  const [inkPouredPct, setInkPouredPct] = useState<number>(0);

  // Stage 4: Squeegee pull (2 passes)
  const [passNumber, setPassNumber] = useState<1 | 2>(1);
  const [squeegeeY, setSqueegeeY] = useState<number>(6); // 6% to 92%
  const [pass1Coverage, setPass1Coverage] = useState<number>(0);
  const [pass2Coverage, setPass2Coverage] = useState<number>(0);
  const [speedSamples, setSpeedSamples] = useState<number[]>([]);
  const squeegeeDragRef = useRef<{
    active: boolean;
    lastY: number;
    lastTime: number;
    containerTop: number;
    containerHeight: number;
  } | null>(null);

  // Stage 5: Curing temperature & hold
  const [cureTemp, setCureTemp] = useState<number>(28);
  const [isHeating, setIsHeating] = useState<boolean>(false);
  const [cureHoldSec, setCureHoldSec] = useState<number>(0);
  const [cureStatus, setCureStatus] = useState<'waiting' | 'optimal' | 'scorched'>('waiting');

  // Exhibition Print Log
  const [recentPrints, setRecentPrints] = useState<PrintedRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Sync incoming design from Design Studio
  useEffect(() => {
    if (!customTransfer) return;
    setShirtColor(customTransfer.shirtColorHex);
    setInkColor(customTransfer.primaryInkHex);
    setSelectedStencilId('custom-studio');
    resetWorkshopToStage('align');
  }, [customTransfer]);

  const computeAlignmentAccuracy = (x: number, y: number) => {
    const dist = Math.hypot(x, y);
    return Math.max(0, Math.round(100 - (dist / 42) * 100));
  };

  useEffect(() => {
    setAlignmentScore(computeAlignmentAccuracy(frameOffset.x, frameOffset.y));
  }, [frameOffset]);

  // Curing simulation loop
  useEffect(() => {
    if (stage !== 'cure') return;
    const interval = window.setInterval(() => {
      setCureTemp((prev) => {
        const next = isHeating ? Math.min(210, prev + 2.6) : Math.max(28, prev - 1.4);
        const [minT, maxT] = inkSpec.cureTempRange;

        if (next > 192) {
          setCureStatus('scorched');
        } else if (next >= minT && next <= maxT) {
          setCureStatus((curr) => (curr === 'scorched' ? 'scorched' : 'optimal'));
          setCureHoldSec((h) => Math.min(2.5, Number((h + 0.08).toFixed(2))));
        } else if (cureHoldSec < 2.5) {
          setCureStatus((curr) => (curr === 'scorched' ? 'scorched' : 'waiting'));
        }
        return Number(next.toFixed(1));
      });
    }, 80);

    return () => window.clearInterval(interval);
  }, [stage, isHeating, inkSpec, cureHoldSec]);

  const resetWorkshopToStage = (targetStage: GameStage) => {
    setStage(targetStage);
    setFrameOffset({ x: 24, y: -18 });
    setInkPouredPct(0);
    setPassNumber(1);
    setSqueegeeY(6);
    setPass1Coverage(0);
    setPass2Coverage(0);
    setSpeedSamples([]);
    setCureTemp(28);
    setIsHeating(false);
    setCureHoldSec(0);
    setCureStatus('waiting');
  };

  const activeMotif = BATIK_MOTIF_ASSETS.find((m) => m.id === selectedStencilId);
  const usingCustomStudio = selectedStencilId === 'custom-studio' && Boolean(customTransfer);

  const activeStencilName = usingCustomStudio
    ? customTransfer!.title
    : BUILTIN_STENCILS.find((s) => s.id === selectedStencilId)?.name ?? 'Gunungan Wayang Crest';

  // Alignment dragging handlers
  const handleAlignPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stage !== 'align') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    alignDragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: frameOffset.x,
      origY: frameOffset.y,
    };
  };

  const handleAlignPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!alignDragRef.current || stage !== 'align') return;
    const dx = e.clientX - alignDragRef.current.startX;
    const dy = e.clientY - alignDragRef.current.startY;
    setFrameOffset({
      x: Math.max(-36, Math.min(36, Math.round(alignDragRef.current.origX + dx))),
      y: Math.max(-36, Math.min(36, Math.round(alignDragRef.current.origY + dy))),
    });
  };

  const handleAlignPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (alignDragRef.current && e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    alignDragRef.current = null;
  };

  // Squeegee drag handlers
  const screenAreaRef = useRef<HTMLDivElement | null>(null);

  const handleSqueegeePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stage !== 'pull' || !screenAreaRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = screenAreaRef.current.getBoundingClientRect();
    squeegeeDragRef.current = {
      active: true,
      lastY: e.clientY,
      lastTime: performance.now(),
      containerTop: rect.top,
      containerHeight: rect.height,
    };
  };

  const handleSqueegeePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!squeegeeDragRef.current?.active || stage !== 'pull') return;
    const { containerTop, containerHeight, lastY, lastTime } = squeegeeDragRef.current;
    const relPct = Math.max(6, Math.min(92, ((e.clientY - containerTop) / containerHeight) * 100));

    const now = performance.now();
    const dt = Math.max(8, now - lastTime);
    const dy = Math.abs(e.clientY - lastY);
    const velocity = dy / dt; // px per ms

    if (dy > 1) {
      setSpeedSamples((prev) => [...prev.slice(-40), velocity]);
    }

    squeegeeDragRef.current.lastY = e.clientY;
    squeegeeDragRef.current.lastTime = now;

    // Only advance coverage downwards
    setSqueegeeY(relPct);
    const progressPct = Math.max(0, Math.min(100, Math.round(((relPct - 6) / 84) * 100)));

    if (passNumber === 1) {
      setPass1Coverage((prev) => Math.max(prev, progressPct));
    } else {
      setPass2Coverage((prev) => Math.max(prev, progressPct));
    }
  };

  const handleSqueegeePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!squeegeeDragRef.current) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    squeegeeDragRef.current = null;

    if (passNumber === 1 && pass1Coverage >= 92) {
      setPass1Coverage(100);
      setPassNumber(2);
      setSqueegeeY(6);
    } else if (passNumber === 2 && pass2Coverage >= 92) {
      setPass2Coverage(100);
    }
  };

  // Compute final quality metrics
  const computeMetrics = () => {
    const alignGrade = alignmentScore;
    const coverageGrade = Math.round((pass1Coverage + pass2Coverage) / 2);

    // Ideal pull speed is smooth (0.08 - 0.55 px/ms)
    const avgSpeed =
      speedSamples.length > 0
        ? speedSamples.reduce((a, b) => a + b, 0) / speedSamples.length
        : 0.28;
    const pullSmoothness =
      avgSpeed > 0.75
        ? Math.max(62, Math.round(100 - (avgSpeed - 0.75) * 45))
        : avgSpeed < 0.04
        ? 82
        : 96;

    const cureAccuracy =
      cureStatus === 'scorched'
        ? 58
        : Math.min(100, Math.round((cureHoldSec / 2.5) * 100));

    const totalScore = Math.round(
      alignGrade * 0.25 + coverageGrade * 0.25 + pullSmoothness * 0.25 + cureAccuracy * 0.25
    );

    const gradeLabel =
      totalScore >= 90
        ? 'Master Sablon Artisan'
        : totalScore >= 75
        ? 'Skilled Workshop Printer'
        : 'Apprentice Printer';

    return { alignGrade, coverageGrade, pullSmoothness, cureAccuracy, totalScore, gradeLabel };
  };

  const handleFinishCuring = () => {
    setIsHeating(false);
    const metrics = computeMetrics();
    const record: PrintedRecord = {
      id: `print-${Date.now()}`,
      stencilName: activeStencilName,
      inkName: inkSpec.name,
      score: metrics.totalScore,
      grade: metrics.gradeLabel,
      shirtColor,
      inkColor,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextList = [record, ...recentPrints].slice(0, 6);
    setRecentPrints(nextList);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextList));
    } catch {
      // Ignore storage quota errors
    }
    setStage('result');
  };

  const metrics = computeMetrics();
  const revealedInkOpacity =
    stage === 'prep' || stage === 'align' || stage === 'ink'
      ? 0
      : stage === 'pull'
      ? Math.max(0.08, (pass1Coverage * 0.45 + pass2Coverage * 0.55) / 100)
      : Math.max(0.5, (pass1Coverage * 0.45 + pass2Coverage * 0.55) / 100);

  const renderStencilArtwork = (opacity: number, isStencilFilm = false) => {
    if (usingCustomStudio && customTransfer) {
      return (
        <img
          src={customTransfer.designDataUrl}
          alt="Custom studio silkscreen stencil"
          style={{ opacity }}
          className={`w-full h-full object-contain pointer-events-none select-none ${
            isStencilFilm ? 'grayscale contrast-150 opacity-50' : ''
          }`}
        />
      );
    }

    if (!activeMotif) return null;

    return (
      <svg
        viewBox={activeMotif.viewBox}
        style={{
          opacity,
          color: isStencilFilm ? '#F5EDE2' : inkColor,
        }}
        className="w-4/5 h-4/5 pointer-events-none select-none"
        fill="currentColor"
      >
        {activeMotif.paths.map((p, idx) => (
          <path key={idx} d={p.d} fillRule={p.fillRule} opacity={p.opacity ?? 1} />
        ))}
      </svg>
    );
  };

  return (
    <section
      id="sablon-game"
      className="py-20 px-6 md:px-10 bg-[#24160E] text-[#F5EDE2] batik-dark-bg border-t border-[#3E2618]"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-mono uppercase tracking-widest text-[#D4A15A] mb-2">
              Interactive Craft Simulation · Traditional Meja Sablon
            </p>
            <h2 className="text-3xl md:text-4xl font-serif font-semibold text-[#FBF8F3] text-balance">
              Traditional Omah Oblong Screen-Printing Game
            </h2>
            <p className="text-[#D6C7B2] mt-3 leading-relaxed">
              Step onto the Yogyakarta workshop floor. Align the wooden silkscreen frame, pour
              either water-based Rubber or oil-based Plastisol ink, pull two smooth squeegee passes,
              and cure your shirt at the right temperature.
            </p>
          </div>

          <button
            type="button"
            onClick={() => resetWorkshopToStage('prep')}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#3E2618] hover:bg-[#523220] text-[#F5EDE2] border border-[#6E472B] rounded-lg transition-colors self-start lg:self-auto whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restart Workshop
          </button>
        </div>

        {/* 6-Stage Workshop Stepper */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-8">
          {STAGES_META.map((s) => {
            const isCurrent = stage === s.id;
            const stageIdx = STAGES_META.findIndex((m) => m.id === stage);
            const thisIdx = STAGES_META.findIndex((m) => m.id === s.id);
            const isDone = thisIdx < stageIdx;

            return (
              <div
                key={s.id}
                className={`px-3 py-2.5 rounded-lg border text-xs font-mono transition-colors ${
                  isCurrent
                    ? 'bg-[#7A4B2A] border-[#D4A15A] text-[#FBF8F3] font-semibold'
                    : isDone
                    ? 'bg-[#332014] border-[#593722] text-[#D4A15A]'
                    : 'bg-[#1C110A] border-[#352115] text-[#9E8872]'
                }`}
              >
                {s.label}
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Stage: Interactive Platen & Silkscreen Table */}
          <div className="lg:col-span-7 bg-[#1A0F09] border border-[#3E2618] rounded-xl p-6 flex flex-col items-center">
            <div className="w-full flex items-center justify-between text-xs font-mono text-[#D6C7B2] mb-4 pb-3 border-b border-[#352115]">
              <span>
                Platen Board · {cottonGrade} Combed Cotton
              </span>
              <span className="text-[#D4A15A]">
                {stage === 'align' && `Registration: ${alignmentScore}%`}
                {stage === 'ink' && `Flood Bead: ${inkPouredPct}%`}
                {stage === 'pull' && `Pass ${passNumber}/2 · Coverage: ${passNumber === 1 ? pass1Coverage : pass2Coverage}%`}
                {stage === 'cure' && `Press Temp: ${cureTemp.toFixed(0)}°C`}
                {stage === 'result' && `Final Score: ${metrics.totalScore}/100`}
              </span>
            </div>

            {/* Interactive Screen-Printing Platen */}
            <div className="relative w-full max-w-[430px] aspect-[420/460] bg-[#2D1C12] rounded-xl border border-[#4D3222] flex items-center justify-center overflow-hidden select-none">
              {/* Wooden Platen Markings */}
              <div
                className="absolute inset-4 border border-dashed border-[#6E472B]/40 rounded-lg pointer-events-none"
                aria-hidden="true"
              />

              <TShirtTemplateOutline shirtColor={shirtColor} />

              {/* Chest Target Registration Zone */}
              <div
                style={{ width: '50%', height: '56%', top: '24%' }}
                className="absolute flex items-center justify-center pointer-events-none"
              >
                {/* Target Center Crosshair during Align */}
                {stage === 'align' && (
                  <div className="absolute inset-0 border border-dashed border-[#D4A15A]/70 flex items-center justify-center">
                    <span className="text-[10px] font-mono text-[#D4A15A] bg-[#1A0F09]/80 px-1.5 py-0.5 rounded">
                      TARGET +
                    </span>
                  </div>
                )}

                {/* Transferred Ink Artwork on Shirt Fabric */}
                <div
                  style={{
                    transform: `translate(${frameOffset.x}px, ${frameOffset.y}px)`,
                    filter:
                      cureStatus === 'scorched'
                        ? 'sepia(0.6) brightness(0.75)'
                        : stage === 'result' && inkSpec.id === 'plastisol'
                        ? 'contrast(1.08)'
                        : 'none',
                  }}
                  className="w-full h-full flex items-center justify-center relative overflow-hidden"
                >
                  {/* Reveal mask based on squeegee progress during pull */}
                  <div
                    style={{
                      clipPath:
                        stage === 'pull' && passNumber === 1
                          ? `inset(0 0 ${100 - pass1Coverage}% 0)`
                          : 'inset(0 0 0 0)',
                    }}
                    className="w-full h-full flex items-center justify-center"
                  >
                    {renderStencilArtwork(revealedInkOpacity)}
                  </div>
                </div>
              </div>

              {/* Wooden Silkscreen Frame Overlay (Visible in Align, Ink, Pull) */}
              {(stage === 'align' || stage === 'ink' || stage === 'pull') && (
                <div
                  ref={screenAreaRef}
                  onPointerDown={stage === 'align' ? handleAlignPointerDown : undefined}
                  onPointerMove={stage === 'align' ? handleAlignPointerMove : undefined}
                  onPointerUp={stage === 'align' ? handleAlignPointerUp : undefined}
                  style={{
                    width: '62%',
                    height: '65%',
                    top: '19.5%',
                    transform: `translate(${frameOffset.x}px, ${frameOffset.y}px)`,
                  }}
                  className={`absolute border-[12px] border-[#8B5A2B] shadow-2xl rounded-sm flex items-center justify-center touch-none ${
                    stage === 'align' ? 'cursor-grab active:cursor-grabbing' : ''
                  }`}
                >
                  {/* Translucent Silkscreen Mesh */}
                  <div
                    className="relative w-full h-full bg-[#F5EDE2]/15 backdrop-blur-[0.5px] border border-[#3E2618] flex items-center justify-center overflow-hidden"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0 1px, transparent 1px 4px), repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0 1px, transparent 1px 4px)',
                    }}
                  >
                    {/* Screen Film Stencil Preview */}
                    <div className="w-[82%] h-[86%] flex items-center justify-center opacity-55">
                      {renderStencilArtwork(0.65, true)}
                    </div>

                    {/* Frame Crosshair Marker */}
                    {stage === 'align' && (
                      <span
                        className={`absolute text-xs font-mono px-1.5 py-0.5 rounded ${
                          alignmentScore >= 88
                            ? 'bg-[#2E6B3E] text-[#FBF8F3]'
                            : 'bg-[#7A4B2A] text-[#FBF8F3]'
                        }`}
                      >
                        FRAME +
                      </span>
                    )}

                    {/* Poured Ink Bead along top trough */}
                    {(stage === 'ink' || stage === 'pull') && inkPouredPct > 0 && (
                      <div
                        style={{
                          width: `${Math.min(92, inkPouredPct)}%`,
                          backgroundColor: inkColor,
                          top: stage === 'pull' ? `${Math.max(2, squeegeeY - 4)}%` : '3%',
                        }}
                        className="absolute h-3.5 rounded-full shadow-inner border border-black/25 transition-[width] duration-100"
                      />
                    )}

                    {/* Interactive Wooden Squeegee (Rakel) */}
                    {stage === 'pull' && (
                      <div
                        onPointerDown={handleSqueegeePointerDown}
                        onPointerMove={handleSqueegeePointerMove}
                        onPointerUp={handleSqueegeePointerUp}
                        onPointerCancel={handleSqueegeePointerUp}
                        style={{ top: `${squeegeeY}%` }}
                        className="absolute left-3 right-3 -translate-y-1/2 h-9 bg-gradient-to-b from-[#B67E3B] to-[#784A1E] border-2 border-[#3E2618] rounded shadow-lg flex items-center justify-center cursor-ns-resize touch-none z-20"
                      >
                        <span className="text-[11px] font-mono font-semibold text-[#FBF8F3] tracking-wide pointer-events-none">
                          DRAG RAKEL DOWN ↕
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Thermal Press Glow Overlay during Curing */}
              {stage === 'cure' && isHeating && (
                <div
                  className="absolute inset-0 pointer-events-none transition-opacity duration-200"
                  style={{
                    background:
                      cureStatus === 'scorched'
                        ? 'radial-gradient(circle, rgba(220,38,38,0.28), transparent 70%)'
                        : 'radial-gradient(circle, rgba(212,161,90,0.22), transparent 70%)',
                  }}
                />
              )}
            </div>
          </div>

          {/* Right Stage: Step-by-Step Controls & Craft Knowledge */}
          <div className="lg:col-span-5 bg-[#2E1D13] border border-[#4D3222] rounded-xl p-6 space-y-5">
            {stage === 'prep' && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-xl font-serif font-semibold text-[#FBF8F3]">
                    Step 1: Prepare Cotton & Film Stencil
                  </h3>
                  <p className="text-xs text-[#D6C7B2] mt-1 leading-relaxed">
                    Every Omah Oblong workshop session starts on the cutting table by pairing combed
                    cotton knit weight with an exposed silkscreen film.
                  </p>
                </div>

                <div>
                  <span className="block text-xs font-mono text-[#D4A15A] mb-2">
                    Select Stencil Design
                  </span>
                  <div className="space-y-2">
                    {customTransfer && (
                      <button
                        type="button"
                        onClick={() => setSelectedStencilId('custom-studio')}
                        className={`w-full p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                          selectedStencilId === 'custom-studio'
                            ? 'bg-[#593722] border-[#D4A15A] text-[#FBF8F3]'
                            : 'bg-[#21140C] border-[#3E2618] text-[#D6C7B2] hover:border-[#7A4B2A]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold">
                            My Custom Studio Design: {customTransfer.title}
                          </span>
                          <Sparkles className="w-4 h-4 text-[#D4A15A]" />
                        </div>
                        <span className="text-xs text-[#D4A15A]">
                          Imported directly from Design Studio
                        </span>
                      </button>
                    )}

                    {BUILTIN_STENCILS.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setSelectedStencilId(st.id)}
                        className={`w-full p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                          selectedStencilId === st.id
                            ? 'bg-[#593722] border-[#D4A15A] text-[#FBF8F3]'
                            : 'bg-[#21140C] border-[#3E2618] text-[#D6C7B2] hover:border-[#7A4B2A]'
                        }`}
                      >
                        <div className="text-sm font-semibold">{st.name}</div>
                        <div className="text-xs text-[#BFA992] mt-0.5">
                          {st.line} · {st.subtitle}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="block text-xs font-mono text-[#D4A15A] mb-2">
                      T-Shirt Color
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {SHIRT_COLORS.map((c) => (
                        <button
                          key={c.hex}
                          type="button"
                          aria-label={c.name}
                          onClick={() => setShirtColor(c.hex)}
                          className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                            shirtColor === c.hex
                              ? 'border-[#FBF8F3] scale-110 ring-2 ring-[#D4A15A]'
                              : 'border-[#593722]'
                          }`}
                          style={{ backgroundColor: c.hex }}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-mono text-[#D4A15A] mb-2">
                      Combed Cotton
                    </span>
                    <div className="flex gap-2">
                      {(['24s', '30s'] as const).map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setCottonGrade(g)}
                          className={`px-3 py-1.5 text-xs font-mono rounded border cursor-pointer ${
                            cottonGrade === g
                              ? 'bg-[#D4A15A] text-[#1D110A] border-[#D4A15A] font-semibold'
                              : 'bg-[#21140C] text-[#D6C7B2] border-[#4D3222]'
                          }`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStage('align')}
                  className="w-full py-3 text-sm font-semibold bg-[#D4A15A] hover:bg-[#E2B572] text-[#1D110A] rounded-lg transition-colors cursor-pointer"
                >
                  Mount Shirt onto Platen
                </button>
              </div>
            )}

            {stage === 'align' && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-xl font-serif font-semibold text-[#FBF8F3]">
                    Step 2: Align Silkscreen Registration
                  </h3>
                  <p className="text-xs text-[#D6C7B2] mt-1 leading-relaxed">
                    Drag the wooden screen frame on the platen (or use the nudge arrows) until
                    <strong> FRAME +</strong> meets <strong>TARGET +</strong> inside the chest zone.
                  </p>
                </div>

                <div className="p-4 bg-[#21140C] border border-[#3E2618] rounded-lg">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-mono text-[#D6C7B2]">Registration Precision</span>
                    <span className="font-mono font-semibold text-[#D4A15A] tabular-nums">
                      {alignmentScore}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-[#150C07] rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-150 ${
                        alignmentScore >= 88 ? 'bg-[#4D9E63]' : 'bg-[#D4A15A]'
                      }`}
                      style={{ width: `${alignmentScore}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-[#BFA992] mt-2">
                    {alignmentScore >= 88
                      ? 'Aligned within workshop tolerance. Ready to lock platen pins.'
                      : 'Keep nudging until accuracy reaches at least 85%.'}
                  </p>
                </div>

                {/* Fine-Tune Arrow Controls */}
                <div className="flex flex-col items-center gap-1.5 py-2">
                  <button
                    type="button"
                    aria-label="Nudge frame up"
                    onClick={() =>
                      setFrameOffset((p) => ({ ...p, y: Math.max(-36, p.y - 3) }))
                    }
                    className="p-2.5 bg-[#3E2618] hover:bg-[#593722] rounded-lg cursor-pointer"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      aria-label="Nudge frame left"
                      onClick={() =>
                        setFrameOffset((p) => ({ ...p, x: Math.max(-36, p.x - 3) }))
                      }
                      className="p-2.5 bg-[#3E2618] hover:bg-[#593722] rounded-lg cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Nudge frame right"
                      onClick={() =>
                        setFrameOffset((p) => ({ ...p, x: Math.min(36, p.x + 3) }))
                      }
                      className="p-2.5 bg-[#3E2618] hover:bg-[#593722] rounded-lg cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    aria-label="Nudge frame down"
                    onClick={() =>
                      setFrameOffset((p) => ({ ...p, y: Math.min(36, p.y + 3) }))
                    }
                    className="p-2.5 bg-[#3E2618] hover:bg-[#593722] rounded-lg cursor-pointer"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={alignmentScore < 70}
                  onClick={() => setStage('ink')}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 text-sm font-semibold bg-[#D4A15A] hover:bg-[#E2B572] disabled:opacity-45 text-[#1D110A] rounded-lg transition-colors cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  Lock Screen Clamps ({alignmentScore}%)
                </button>
              </div>
            )}

            {stage === 'ink' && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-xl font-serif font-semibold text-[#FBF8F3]">
                    Step 3: Select Ink & Pour Flood Bead
                  </h3>
                  <p className="text-xs text-[#D6C7B2] mt-1 leading-relaxed">
                    Omah Oblong artisans choose between elastic water-based Rubber ink and high-detail
                    Plastisol ink depending on garment line and texture.
                  </p>
                </div>

                <div className="space-y-2.5">
                  {INK_SPECS.map((spec) => (
                    <button
                      key={spec.id}
                      type="button"
                      onClick={() => setInkSpec(spec)}
                      className={`w-full p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
                        inkSpec.id === spec.id
                          ? 'bg-[#593722] border-[#D4A15A] text-[#FBF8F3]'
                          : 'bg-[#21140C] border-[#3E2618] text-[#D6C7B2]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold">{spec.name}</span>
                        <span className="text-[11px] font-mono text-[#D4A15A] tabular-nums">
                          {spec.cureTempRange[0]}–{spec.cureTempRange[1]}°C
                        </span>
                      </div>
                      <p className="text-xs text-[#C7B39C] mt-1 leading-relaxed">{spec.craftNote}</p>
                    </button>
                  ))}
                </div>

                {!usingCustomStudio && (
                  <div>
                    <span className="block text-xs font-mono text-[#D4A15A] mb-2">
                      Ink Pigment Swatch
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {INK_SWATCHES.map((sw) => (
                        <button
                          key={sw.hex}
                          type="button"
                          aria-label={sw.name}
                          onClick={() => setInkColor(sw.hex)}
                          className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                            inkColor === sw.hex
                              ? 'border-[#FBF8F3] scale-110 ring-2 ring-[#D4A15A]'
                              : 'border-[#593722]'
                          }`}
                          style={{ backgroundColor: sw.hex }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2 pt-2">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-[#D6C7B2]">Ink Flood Trough</span>
                    <span className="text-[#D4A15A] tabular-nums">{inkPouredPct}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-[#150C07] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#D4A15A] transition-all duration-150"
                      style={{ width: `${inkPouredPct}%` }}
                    />
                  </div>
                </div>

                {inkPouredPct < 100 ? (
                  <button
                    type="button"
                    onClick={() => setInkPouredPct((p) => Math.min(100, p + 34))}
                    className="w-full py-3 text-sm font-semibold bg-[#7A4B2A] hover:bg-[#935B34] text-[#FBF8F3] rounded-lg transition-colors cursor-pointer"
                  >
                    Scoop & Pour Ink Along Top Edge ({inkPouredPct}%)
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setStage('pull')}
                    className="w-full py-3 text-sm font-semibold bg-[#D4A15A] hover:bg-[#E2B572] text-[#1D110A] rounded-lg transition-colors cursor-pointer"
                  >
                    Begin Squeegee Pulls
                  </button>
                )}
              </div>
            )}

            {stage === 'pull' && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-xl font-serif font-semibold text-[#FBF8F3]">
                    Step 4: Hand-Pull the Squeegee (Gesut Rakel)
                  </h3>
                  <p className="text-xs text-[#D6C7B2] mt-1 leading-relaxed">
                    Grab the wooden <strong>Rakel</strong> inside the frame and drag it steadily
                    downward. Omah Oblong printers pull <strong>2 passes</strong> so ink coats cotton
                    fibers evenly without clogging fine batik lines.
                  </p>
                </div>

                <div className="space-y-3 p-4 bg-[#21140C] border border-[#3E2618] rounded-lg text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-mono text-[#D6C7B2]">Pass 1 · Base Flood</span>
                    <span className="font-mono text-[#D4A15A] tabular-nums">{pass1Coverage}%</span>
                  </div>
                  <div className="w-full h-2 bg-[#150C07] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#C68B43] transition-all"
                      style={{ width: `${pass1Coverage}%` }}
                    />
                  </div>

                  <div className="flex justify-between items-center pt-1">
                    <span className="font-mono text-[#D6C7B2]">Pass 2 · Crisp Finish</span>
                    <span className="font-mono text-[#D4A15A] tabular-nums">{pass2Coverage}%</span>
                  </div>
                  <div className="w-full h-2 bg-[#150C07] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#4D9E63] transition-all"
                      style={{ width: `${pass2Coverage}%` }}
                    />
                  </div>
                </div>

                {pass2Coverage >= 100 ? (
                  <button
                    type="button"
                    onClick={() => setStage('cure')}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 text-sm font-semibold bg-[#D4A15A] hover:bg-[#E2B572] text-[#1D110A] rounded-lg transition-colors cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    Lift Screen & Move to Curing Press
                  </button>
                ) : (
                  <p className="text-xs font-mono text-[#D4A15A]">
                    Drag the wooden Rakel handle down across the screen mesh to complete Pass{' '}
                    {passNumber} of 2.
                  </p>
                )}
              </div>
            )}

            {stage === 'cure' && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-xl font-serif font-semibold text-[#FBF8F3]">
                    Step 5: Thermal Curing Press
                  </h3>
                  <p className="text-xs text-[#D6C7B2] mt-1 leading-relaxed">
                    Hold the heat press button to bring <strong>{inkSpec.name}</strong> into its
                    curing window (
                    <span className="font-mono text-[#D4A15A]">
                      {inkSpec.cureTempRange[0]}°C – {inkSpec.cureTempRange[1]}°C
                    </span>
                    ) for 2.5 seconds. Release before scorching above 192°C!
                  </p>
                </div>

                <div className="p-4 bg-[#21140C] border border-[#3E2618] rounded-lg space-y-4">
                  <div className="flex items-end justify-between">
                    <div>
                      <span className="text-[11px] font-mono text-[#BFA992] block">
                        Platen Sensor
                      </span>
                      <span className="text-3xl font-mono font-semibold text-[#FBF8F3] tabular-nums">
                        {cureTemp.toFixed(0)}°C
                      </span>
                    </div>
                    <span
                      className={`text-xs font-mono px-2.5 py-1 rounded ${
                        cureStatus === 'scorched'
                          ? 'bg-[#7F1D1D] text-[#FEE2E2]'
                          : cureStatus === 'optimal'
                          ? 'bg-[#14532D] text-[#DCFCE7]'
                          : 'bg-[#3E2618] text-[#D6C7B2]'
                      }`}
                    >
                      {cureStatus === 'scorched'
                        ? 'OVERHEATED'
                        : cureStatus === 'optimal'
                        ? 'IN TARGET ZONE'
                        : 'WARMING UP'}
                    </span>
                  </div>

                  {/* Temperature Track with Highlighted Target Band */}
                  <div className="relative w-full h-3 bg-[#150C07] rounded-full overflow-hidden">
                    <div
                      style={{
                        left: `${((inkSpec.cureTempRange[0] - 28) / (210 - 28)) * 100}%`,
                        width: `${
                          ((inkSpec.cureTempRange[1] - inkSpec.cureTempRange[0]) / (210 - 28)) *
                          100
                        }%`,
                      }}
                      className="absolute top-0 bottom-0 bg-[#4D9E63]/35 border-x border-[#4D9E63]"
                    />
                    <div
                      style={{
                        width: `${Math.min(100, ((cureTemp - 28) / (210 - 28)) * 100)}%`,
                      }}
                      className={`h-full transition-all duration-75 ${
                        cureStatus === 'scorched' ? 'bg-[#DC2626]' : 'bg-[#D4A15A]'
                      }`}
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-mono mb-1">
                      <span className="text-[#D6C7B2]">Polymer Bond Timer</span>
                      <span className="text-[#D4A15A] tabular-nums">
                        {cureHoldSec.toFixed(1)}s / 2.5s
                      </span>
                    </div>
                    <div className="w-full h-2 bg-[#150C07] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#4D9E63] transition-all duration-75"
                        style={{ width: `${(cureHoldSec / 2.5) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onPointerDown={() => setIsHeating(true)}
                    onPointerUp={() => setIsHeating(false)}
                    onPointerLeave={() => setIsHeating(false)}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-3 text-sm font-semibold bg-[#9A3412] hover:bg-[#B4411B] text-[#FBF8F3] rounded-lg select-none cursor-pointer"
                  >
                    <Flame className="w-4 h-4" />
                    Hold to Apply Heat
                  </button>

                  <button
                    type="button"
                    disabled={cureHoldSec < 1.2 && cureStatus !== 'scorched'}
                    onClick={handleFinishCuring}
                    className="px-5 py-3 text-sm font-semibold bg-[#D4A15A] hover:bg-[#E2B572] disabled:opacity-45 text-[#1D110A] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Finish Shirt
                  </button>
                </div>
              </div>
            )}

            {stage === 'result' && (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-xs font-mono text-[#D4A15A] block mb-1">
                      Quality Inspection Complete
                    </span>
                    <h3 className="text-2xl font-serif font-semibold text-[#FBF8F3]">
                      {metrics.gradeLabel}
                    </h3>
                  </div>
                  <div className="text-right">
                    <span className="text-3xl font-mono font-bold text-[#D4A15A] tabular-nums">
                      {metrics.totalScore}
                    </span>
                    <span className="text-xs font-mono text-[#BFA992] block">/ 100</span>
                  </div>
                </div>

                <dl className="space-y-2 text-xs bg-[#21140C] border border-[#3E2618] rounded-lg p-4">
                  <div className="flex justify-between py-1 border-b border-[#352115]">
                    <dt className="text-[#C7B39C]">Registration Alignment</dt>
                    <dd className="font-mono text-[#FBF8F3] tabular-nums">
                      {metrics.alignGrade}%
                    </dd>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[#352115]">
                    <dt className="text-[#C7B39C]">Squeegee Pull Smoothness</dt>
                    <dd className="font-mono text-[#FBF8F3] tabular-nums">
                      {metrics.pullSmoothness}%
                    </dd>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[#352115]">
                    <dt className="text-[#C7B39C]">2-Pass Ink Coverage</dt>
                    <dd className="font-mono text-[#FBF8F3] tabular-nums">
                      {metrics.coverageGrade}%
                    </dd>
                  </div>
                  <div className="flex justify-between py-1">
                    <dt className="text-[#C7B39C]">Thermal Cure Accuracy</dt>
                    <dd className="font-mono text-[#FBF8F3] tabular-nums">
                      {metrics.cureAccuracy}%
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={() => resetWorkshopToStage('prep')}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 text-sm font-semibold bg-[#D4A15A] hover:bg-[#E2B572] text-[#1D110A] rounded-lg transition-colors cursor-pointer"
                >
                  <Award className="w-4 h-4" />
                  Print Another T-Shirt
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Exhibition Booth Recent Prints Wall */}
        {recentPrints.length > 0 && (
          <div className="mt-12 pt-8 border-t border-[#3E2618]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-serif font-semibold text-[#FBF8F3]">
                Today’s Exhibition Print Wall
              </h3>
              <span className="text-xs font-mono text-[#BFA992] tabular-nums">
                {recentPrints.length} Recent Shirts
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentPrints.map((item) => (
                <div
                  key={item.id}
                  className="p-4 bg-[#1C110A] border border-[#3E2618] rounded-lg flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-9 h-9 rounded-md border border-[#593722] shrink-0 flex items-center justify-center"
                      style={{ backgroundColor: item.shirtColor }}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full"
                        style={{ backgroundColor: item.inkColor }}
                      />
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#FBF8F3] truncate">
                        {item.stencilName}
                      </div>
                      <div className="text-[11px] font-mono text-[#BFA992] truncate">
                        {item.inkName} · {item.timestamp}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-base font-mono font-semibold text-[#D4A15A] tabular-nums">
                      {item.score}
                    </span>
                    <span className="block text-[10px] font-mono text-[#BFA992]">PTS</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
