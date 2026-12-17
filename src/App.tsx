import React, { useState } from 'react';
import { ArrowRight, BookOpen, Compass, Layers, Menu, Palette, Printer, Scissors, X } from 'lucide-react';
import { BatikDivider } from './components/BatikDecor';
import { DesignStudio } from './components/DesignStudio';
import { ExhibitionGallery } from './components/ExhibitionGallery';
import { CustomStudioTransfer, SablonGame } from './components/SablonGame';
import {
  BATIK_MOTIF_ASSETS,
  BRAND_LINES,
  EXHIBITION_HERO_IMAGE,
  FACTORY_TOUR_IMAGE,
  INK_SPECS,
  ShirtExhibit,
  TIMELINE_MILESTONES,
} from './data/exhibitionData';

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [factoryImgFailed, setFactoryImgFailed] = useState(false);
  const [activeMilestoneIdx, setActiveMilestoneIdx] = useState(0);

  const [studioPreset, setStudioPreset] = useState<{
    exhibit: ShirtExhibit;
    seq: number;
  } | null>(null);

  const [customTransfer, setCustomTransfer] = useState<CustomStudioTransfer | null>(null);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLoadToStudio = (exhibit: ShirtExhibit) => {
    setStudioPreset((prev) => ({ exhibit, seq: (prev?.seq ?? 0) + 1 }));
    scrollToSection('studio');
  };

  const handleSendExhibitToGame = (exhibit: ShirtExhibit) => {
    const primaryMotifId = exhibit.stampsSuggested[0] || 'gunungan';
    const motif = BATIK_MOTIF_ASSETS.find((m) => m.id === primaryMotifId);

    const canvas = document.createElement('canvas');
    canvas.width = 440;
    canvas.height = 540;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = exhibit.inkColorHex;
      ctx.textAlign = 'center';
      ctx.font = '600 26px Fraunces, Georgia, serif';
      ctx.fillText(exhibit.line.toUpperCase(), 220, 78, 380);

      if (motif) {
        const [, , vbW, vbH] = motif.viewBox.split(' ').map(Number);
        const s = 260 / Math.max(vbW, vbH);
        ctx.save();
        ctx.translate(220, 268);
        ctx.scale(s, s);
        ctx.translate(-vbW / 2, -vbH / 2);
        motif.paths.forEach((p) => {
          ctx.fillStyle = exhibit.inkColorHex;
          ctx.globalAlpha = p.opacity ?? 1;
          ctx.fill(new Path2D(p.d), p.fillRule || 'nonzero');
        });
        ctx.restore();
      }

      ctx.globalAlpha = 1;
      ctx.fillStyle = exhibit.inkColorHex;
      ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(exhibit.title, 220, 456, 380);
    }

    setCustomTransfer({
      designDataUrl: canvas.toDataURL('image/png'),
      shirtColorHex: exhibit.shirtColorHex,
      primaryInkHex: exhibit.inkColorHex,
      title: exhibit.title,
      seq: Date.now(),
    });
    scrollToSection('sablon-game');
  };

  const handleStudioToSimulator = (payload: {
    designDataUrl: string;
    shirtColorHex: string;
    primaryInkHex: string;
    title: string;
  }) => {
    setCustomTransfer({
      ...payload,
      seq: Date.now(),
    });
    scrollToSection('sablon-game');
  };

  const activeMilestone = TIMELINE_MILESTONES[activeMilestoneIdx];

  return (
    <div className="min-h-screen flex flex-col bg-[#F5EDE2] text-[#1F130C]">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#F5EDE2]/95 backdrop-blur-sm border-b border-[#D8C7B2]">
        <div className="max-w-6xl mx-auto px-6 md:px-10 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-serif text-xl font-bold tracking-tight text-[#1F130C] whitespace-nowrap shrink-0"
          >
            Omah Oblong
          </a>

          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4D3627]"
            aria-label="Primary sections"
          >
            <a
              href="#history"
              className="hover:text-[#1F130C] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              History
            </a>
            <a
              href="#craft"
              className="hover:text-[#1F130C] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Craft &amp; Lines
            </a>
            <a
              href="#archive"
              className="hover:text-[#1F130C] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Archive
            </a>
            <a
              href="#studio"
              className="hover:text-[#1F130C] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Design Studio
            </a>
            <a
              href="#sablon-game"
              className="hover:text-[#1F130C] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Sablon Game
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => scrollToSection('sablon-game')}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#FBF8F3] bg-[#7A4B2A] hover:bg-[#593722] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Print a Shirt
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 text-[#2A1910] hover:bg-[#EAE0D0] rounded-lg cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            className="md:hidden px-6 pb-4 pt-2 border-t border-[#E2D4C0] bg-[#F5EDE2] flex flex-col gap-2 text-sm font-medium text-[#2A1910]"
            aria-label="Mobile navigation"
          >
            <a href="#history" onClick={() => setMobileMenuOpen(false)} className="py-2">
              History
            </a>
            <a href="#craft" onClick={() => setMobileMenuOpen(false)} className="py-2">
              Craft &amp; Lines
            </a>
            <a href="#archive" onClick={() => setMobileMenuOpen(false)} className="py-2">
              Archive
            </a>
            <a href="#studio" onClick={() => setMobileMenuOpen(false)} className="py-2">
              Design Studio
            </a>
            <a href="#sablon-game" onClick={() => setMobileMenuOpen(false)} className="py-2">
              Sablon Game
            </a>
          </nav>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* Hero Exhibition Marquee */}
        <section className="py-14 md:py-20 px-6 md:px-10 batik-kawung-bg">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-mono uppercase tracking-widest text-[#7A4B2A] mb-3">
                    Yogyakarta Cultural Craft Exhibition · Est. 2009
                  </p>
                  <h1 className="text-4xl md:text-5xl font-serif font-semibold text-[#1F130C] leading-[1.12] text-balance">
                    Omah Oblong: Wearable Stories of Yogyakarta
                  </h1>
                  <p className="mt-5 text-base text-[#4D3627] leading-relaxed first-letter:text-4xl first-letter:font-serif first-letter:font-bold first-letter:float-left first-letter:mr-2.5 first-letter:mt-1 first-letter:text-[#7A4B2A]">
                    In Javanese, <em>omah</em> means home and <em>oblong</em> means collarless cotton
                    T-shirt. Founded in Yogyakarta on August 17, 2009, Omah Oblong turned ordinary
                    tourist tees into a living cultural canvas—blending batik geometry, Wayang
                    mythology, and Javanese street wit with open-floor traditional screen printing.
                  </p>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => scrollToSection('archive')}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#2A1910] hover:bg-[#3E2618] text-[#FBF8F3] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Explore Shirt Archive
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('studio')}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#EFE5D5] hover:bg-[#E2D4C0] text-[#2A1910] border border-[#CEBCA4] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Palette className="w-4 h-4" />
                    Design Your Own
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col">
                <figure className="flex-1 flex flex-col">
                  <div className="flex-1 min-h-[280px] rounded-xl overflow-hidden border border-[#C9B398] bg-[#2A1910]">
                    {heroImgFailed ? (
                      <div className="w-full h-full min-h-[300px] flex flex-col items-center justify-center p-8 text-center text-[#F5EDE2]">
                        <Printer className="w-10 h-10 text-[#D4A15A] mb-3" />
                        <p className="font-serif text-xl">Omah Oblong Screen-Printing Workshop</p>
                        <p className="text-xs font-mono text-[#D6C7B2] mt-1">
                          Jl. Jambon, Trihanggo, Sleman, Yogyakarta
                        </p>
                      </div>
                    ) : (
                      <img
                        src={EXHIBITION_HERO_IMAGE}
                        alt="Javanese artisan pulling a wooden squeegee across a silkscreen frame at Omah Oblong Yogyakarta"
                        referrerPolicy="no-referrer"
                        onError={() => setHeroImgFailed(true)}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <figcaption className="text-xs font-serif italic text-[#5E4331] mt-2.5">
                    Fig. 1 — Hand-pulled manual screen printing (sablon meja) pairing traditional
                    batik-inspired motifs with soft combed cotton.
                  </figcaption>
                </figure>
              </div>
            </div>

            {/* 4-Column Operational / Exhibition Key Facts Strip */}
            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#D8C7B2] bg-[#FBF8F3] rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-[#E5D7C3]">
              <div className="p-5">
                <span className="block text-xs font-mono text-[#7A4B2A] mb-1">Founded</span>
                <p className="font-serif text-lg font-semibold text-[#1F130C]">August 17, 2009</p>
                <p className="text-xs text-[#5E4331] mt-0.5">By Sugianto in Ngabean, Jogja</p>
              </div>
              <div className="p-5">
                <span className="block text-xs font-mono text-[#7A4B2A] mb-1">
                  National MURI Record
                </span>
                <p className="font-serif text-lg font-semibold text-[#1F130C] tabular-nums">
                  36m × 44m Oblong
                </p>
                <p className="text-xs text-[#5E4331] mt-0.5">Giant cultural T-shirt monument</p>
              </div>
              <div className="p-5">
                <span className="block text-xs font-mono text-[#7A4B2A] mb-1">Workshop Home</span>
                <p className="font-serif text-lg font-semibold text-[#1F130C]">Jl. Jambon, Sleman</p>
                <p className="text-xs text-[#5E4331] mt-0.5">Trihanggo, Gamping, Yogyakarta</p>
              </div>
              <div className="p-5">
                <span className="block text-xs font-mono text-[#7A4B2A] mb-1">
                  Eduwisata Concept
                </span>
                <p className="font-serif text-lg font-semibold text-[#1F130C]">
                  Shop While You Learn
                </p>
                <p className="text-xs text-[#5E4331] mt-0.5">Guided factory &amp; sablon tours</p>
              </div>
            </div>
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-6 md:px-10">
          <BatikDivider />
        </div>

        {/* History & Eduwisata Timeline */}
        <section id="history" className="py-20 px-6 md:px-10">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-6 space-y-6">
                <div>
                  <p className="text-xs font-mono uppercase tracking-widest text-[#7A4B2A] mb-2">
                    Chapter I · History &amp; Evolution
                  </p>
                  <h2 className="text-3xl md:text-4xl font-serif font-semibold text-[#1F130C] text-balance">
                    From a Ngabean Storefront to Yogyakarta’s Living Apparel Gallery
                  </h2>
                </div>

                {/* Interactive Timeline Tabs */}
                <div className="flex flex-wrap gap-2" role="tablist" aria-label="Historical eras">
                  {TIMELINE_MILESTONES.map((m, idx) => (
                    <button
                      key={m.title}
                      type="button"
                      onClick={() => setActiveMilestoneIdx(idx)}
                      className={`px-3.5 py-2 text-xs font-mono rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                        activeMilestoneIdx === idx
                          ? 'bg-[#2A1910] text-[#FBF8F3] border-[#2A1910]'
                          : 'bg-[#FBF8F3] text-[#4D3627] border-[#D8C7B2] hover:bg-[#EFE5D5]'
                      }`}
                    >
                      {m.year}
                    </button>
                  ))}
                </div>

                <div className="p-6 bg-[#FBF8F3] border border-[#D8C7B2] rounded-xl space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#7A4B2A]">
                    <span>{activeMilestone.location}</span>
                    <span>{activeMilestone.highlight}</span>
                  </div>
                  <h3 className="text-2xl font-serif font-semibold text-[#1F130C]">
                    {activeMilestone.title}
                  </h3>
                  <p className="text-sm md:text-base text-[#4D3627] leading-relaxed">
                    {activeMilestone.summary}
                  </p>
                </div>

                <blockquote className="py-5 border-y border-[#D8C7B2] font-serif italic text-xl text-[#3E2618] leading-snug">
                  “Visitors do not simply buy a souvenir—they watch cotton transform from pattern
                  table to hand-pulled screen print.”
                </blockquote>
              </div>

              <div className="lg:col-span-6 space-y-6">
                <figure>
                  <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#C9B398] bg-[#2A1910]">
                    {factoryImgFailed ? (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-[#F5EDE2]">
                        <Compass className="w-9 h-9 text-[#D4A15A] mb-2" />
                        <p className="font-serif text-lg">Omah Oblong Eduwisata Gallery</p>
                      </div>
                    ) : (
                      <img
                        src={FACTORY_TOUR_IMAGE}
                        alt="Inside Omah Oblong Yogyakarta textile exhibition gallery and workshop floor"
                        referrerPolicy="no-referrer"
                        onError={() => setFactoryImgFailed(true)}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <figcaption className="text-xs font-serif italic text-[#5E4331] mt-2">
                    Fig. 2 — The Trihanggo complex combines a sunlit retail gallery with open-view
                    garment cutting, sewing, and screen-printing stations.
                  </figcaption>
                </figure>

                {/* 4-Step Factory Tour Summary */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-[#FBF8F3] border border-[#D8C7B2] rounded-lg">
                    <Scissors className="w-4 h-4 text-[#7A4B2A] mb-2" />
                    <h4 className="text-sm font-serif font-semibold text-[#1F130C]">
                      01. Cutting &amp; Sewing
                    </h4>
                    <p className="text-xs text-[#5E4331] mt-1 leading-relaxed">
                      Rolls of 24s &amp; 30s soft combed cotton are patterned and chain-stitched on
                      site for tropical durability.
                    </p>
                  </div>
                  <div className="p-4 bg-[#FBF8F3] border border-[#D8C7B2] rounded-lg">
                    <BookOpen className="w-4 h-4 text-[#7A4B2A] mb-2" />
                    <h4 className="text-sm font-serif font-semibold text-[#1F130C]">
                      02. Cultural Illustration
                    </h4>
                    <p className="text-xs text-[#5E4331] mt-1 leading-relaxed">
                      In-house Yogyakarta illustrators translate batik motifs, wayang tales, and
                      daily street humor into color-separated films.
                    </p>
                  </div>
                  <div className="p-4 bg-[#FBF8F3] border border-[#D8C7B2] rounded-lg">
                    <Layers className="w-4 h-4 text-[#7A4B2A] mb-2" />
                    <h4 className="text-sm font-serif font-semibold text-[#1F130C]">
                      03. Manual Sablon
                    </h4>
                    <p className="text-xs text-[#5E4331] mt-1 leading-relaxed">
                      Artisans align wooden screen frames over long platen tables and pull rubber or
                      plastisol ink by hand.
                    </p>
                  </div>
                  <div className="p-4 bg-[#FBF8F3] border border-[#D8C7B2] rounded-lg">
                    <Printer className="w-4 h-4 text-[#7A4B2A] mb-2" />
                    <h4 className="text-sm font-serif font-semibold text-[#1F130C]">
                      04. Curing &amp; Packing
                    </h4>
                    <p className="text-xs text-[#5E4331] mt-1 leading-relaxed">
                      Every shirt passes through calibrated heat curing and quality inspection before
                      entering the gallery racks.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Chapter II: The Six Signature Lines & Ink Craft */}
        <section id="craft" className="py-20 px-6 md:px-10 bg-[#2A1910] text-[#F5EDE2] batik-dark-bg">
          <div className="max-w-6xl mx-auto">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-mono uppercase tracking-widest text-[#D4A15A] mb-2">
                Chapter II · Collections &amp; Ink Chemistry
              </p>
              <h2 className="text-3xl md:text-4xl font-serif font-semibold text-[#FBF8F3] text-balance">
                Six Voices of Yogyakarta Culture &amp; Two Traditional Inks
              </h2>
              <p className="text-[#D6C7B2] mt-3 leading-relaxed">
                Rather than printing one generic style, Omah Oblong organizes its creativity into
                six distinct sub-brands—each matched with the screen-printing ink best suited to its
                linework.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-14">
              {BRAND_LINES.map((line, index) => (
                <div
                  key={line.name}
                  className="p-6 bg-[#1F120B] border border-[#452B1B] rounded-xl flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs font-mono text-[#D4A15A] mb-2">
                      <span>0{index + 1}. {line.focus}</span>
                    </div>
                    <h3 className="text-xl font-serif font-semibold text-[#FBF8F3] mb-2">
                      {line.name}
                    </h3>
                    <p className="text-sm text-[#D6C7B2] leading-relaxed mb-4">
                      {line.description}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#352115] text-xs font-mono text-[#BFA992]">
                    Signature Motif: <span className="text-[#F5EDE2]">{line.exampleMotif}</span>
                  </div>
                </div>
              ))}
            </div>

            <BatikDivider dark className="mb-12" />

            {/* Rubber vs Plastisol Comparison */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {INK_SPECS.map((ink) => (
                <div
                  key={ink.id}
                  className="p-6 bg-[#352115] border border-[#523522] rounded-xl space-y-3"
                >
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="text-xl font-serif font-semibold text-[#FBF8F3]">{ink.name}</h3>
                    <span className="text-xs font-mono text-[#D4A15A] tabular-nums shrink-0">
                      Cure {ink.cureTempRange[0]}–{ink.cureTempRange[1]}°C
                    </span>
                  </div>
                  <p className="text-sm text-[#E5D7C3] leading-relaxed">{ink.craftNote}</p>
                  <dl className="pt-3 border-t border-[#4D3222] space-y-1.5 text-xs">
                    <div className="flex justify-between gap-4">
                      <dt className="font-mono text-[#D4A15A]">Base</dt>
                      <dd className="text-right text-[#F5EDE2]">{ink.base}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="font-mono text-[#D4A15A]">Handfeel</dt>
                      <dd className="text-right text-[#F5EDE2]">{ink.finish}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="font-mono text-[#D4A15A]">Used For</dt>
                      <dd className="text-right text-[#F5EDE2]">{ink.bestFor}</dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Chapter III: Shirt Examples Gallery */}
        <ExhibitionGallery
          onLoadToStudio={handleLoadToStudio}
          onSendExhibitToGame={handleSendExhibitToGame}
        />

        {/* Chapter IV: Interactive Batik & T-Shirt Design Canvas */}
        <DesignStudio
          presetRequest={studioPreset}
          onSendToSimulator={handleStudioToSimulator}
        />

        {/* Chapter V: Traditional Screen-Printing Simulation Game */}
        <SablonGame customTransfer={customTransfer} />
      </main>

      <footer className="bg-[#190F09] text-[#BFA992] border-t border-[#352115] py-10 px-6 md:px-10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="font-serif text-lg font-semibold text-[#F5EDE2]">
              Omah Oblong · Yogyakarta Cultural T-Shirt Exhibition
            </p>
            <p className="text-xs mt-1">
              Workshop Reference: Jl. Jambon, Biru, Trihanggo, Gamping, Sleman, D.I. Yogyakarta ·
              Founded August 17, 2009 by Sugianto
            </p>
          </div>
          <div className="flex items-center gap-6 text-xs font-medium text-[#D6C7B2]">
            <a href="#history" className="hover:text-[#FBF8F3]">
              History
            </a>
            <a href="#archive" className="hover:text-[#FBF8F3]">
              Shirt Archive
            </a>
            <a href="#studio" className="hover:text-[#FBF8F3]">
              Design Studio
            </a>
            <a href="#sablon-game" className="hover:text-[#FBF8F3]">
              Sablon Game
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
