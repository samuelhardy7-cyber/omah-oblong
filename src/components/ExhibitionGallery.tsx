import React, { useState } from 'react';
import { Eye, Palette, Printer, X } from 'lucide-react';
import { SHIRT_EXHIBITS, ShirtExhibit } from '../data/exhibitionData';
import { TShirtSvgMockup } from './BatikDecor';

interface ExhibitionGalleryProps {
  onLoadToStudio: (exhibit: ShirtExhibit) => void;
  onSendExhibitToGame: (exhibit: ShirtExhibit) => void;
}

const FILTER_TABS: { id: 'all' | ShirtExhibit['category']; label: string }[] = [
  { id: 'all', label: 'All Collections' },
  { id: 'heritage', label: 'Cultural Heritage' },
  { id: 'wayang', label: 'Wayang & Script' },
  { id: 'philosophy', label: 'Javanese Philosophy' },
  { id: 'humor', label: 'Humor & Cartoons' },
];

export const ExhibitionGallery: React.FC<ExhibitionGalleryProps> = ({
  onLoadToStudio,
  onSendExhibitToGame,
}) => {
  const [activeFilter, setActiveFilter] = useState<'all' | ShirtExhibit['category']>('all');
  const [selectedExhibit, setSelectedExhibit] = useState<ShirtExhibit | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const visibleExhibits =
    activeFilter === 'all'
      ? SHIRT_EXHIBITS
      : SHIRT_EXHIBITS.filter((item) => item.category === activeFilter);

  return (
    <section id="archive" className="py-20 px-6 md:px-10 bg-[#ECE1D1] border-y border-[#D8C7B2]">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-mono uppercase tracking-widest text-[#7A4B2A] mb-2">
              Exhibition Archive · Six Cultural Lines
            </p>
            <h2 className="text-3xl md:text-4xl font-serif font-semibold text-[#1F130C] text-balance">
              Signature Shirts Created by Omah Oblong
            </h2>
            <p className="text-[#5E4331] mt-3 leading-relaxed">
              Every Omah Oblong garment pairs combed cotton comfort with Yogyakarta storytelling—spanning
              monument architecture, Wayang philosophy, and warm local wit. Inspect any piece to explore
              its screen-printing craft or remix its motifs below.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 p-1 bg-[#E2D4C0] border border-[#CEBCA4] rounded-lg shrink-0"
            role="tablist"
            aria-label="Filter shirt collection"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFilter(tab.id)}
                  className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#2A1910] text-[#FBF8F3] shadow-sm'
                      : 'text-[#4A2E1B] hover:text-[#1F130C] hover:bg-[#F5EDE2]/60'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {visibleExhibits.map((exhibit) => {
            const showFallback = !exhibit.image || failedImages[exhibit.id];

            return (
              <article
                key={exhibit.id}
                className="group bg-[#FBF8F3] border border-[#D8C7B2] rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="relative aspect-[4/3] bg-[#DFD1BE] overflow-hidden border-b border-[#D8C7B2]">
                  {exhibit.svgVariant ? (
                    <TShirtSvgMockup
                      shirtColor={exhibit.shirtColorHex}
                      inkColor={exhibit.inkColorHex}
                      variant={exhibit.svgVariant}
                    />
                  ) : showFallback ? (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#382216] text-[#F5EDE2]">
                      <span className="font-serif text-lg">{exhibit.title}</span>
                      <span className="text-xs font-mono mt-1 text-[#D6C7B2]">
                        {exhibit.accessionNo}
                      </span>
                    </div>
                  ) : (
                    <img
                      src={exhibit.image}
                      alt={`${exhibit.title} — ${exhibit.line} screen-printed t-shirt by Omah Oblong`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [exhibit.id]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  )}
                </div>

                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 text-xs text-[#7A4B2A] font-mono mb-2">
                    <span>{exhibit.line}</span>
                    <span aria-hidden="true">·</span>
                    <span>{exhibit.year}</span>
                  </div>

                  <h3 className="text-xl font-serif font-semibold text-[#1F130C] mb-2">
                    {exhibit.title}
                  </h3>

                  <p className="text-sm text-[#4D3627] leading-relaxed mb-5 flex-1">
                    {exhibit.description}
                  </p>

                  <div className="pt-4 border-t border-[#E8DAC8] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedExhibit(exhibit)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#2A1910] bg-[#EFE5D5] hover:bg-[#E4D5BE] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Inspect Exhibit
                    </button>

                    <button
                      type="button"
                      onClick={() => onLoadToStudio(exhibit)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#FBF8F3] bg-[#7A4B2A] hover:bg-[#593722] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Palette className="w-3.5 h-3.5" />
                      Remix Motifs
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Exhibit Accession Detail Modal */}
      {selectedExhibit && (
        <div
          className="fixed inset-0 z-50 bg-[#1D110A]/75 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exhibit-modal-title"
          onClick={() => setSelectedExhibit(null)}
        >
          <div
            className="bg-[#FBF8F3] border border-[#C9B398] rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5D7C3]">
              <span className="text-xs font-mono text-[#7A4B2A] tabular-nums">
                {selectedExhibit.accessionNo} · {selectedExhibit.line}
              </span>
              <button
                type="button"
                onClick={() => setSelectedExhibit(null)}
                aria-label="Close exhibit detail"
                className="p-2 text-[#4D3627] hover:text-[#1F130C] hover:bg-[#EFE5D5] rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
              <div className="aspect-[4/3] rounded-lg overflow-hidden border border-[#D8C7B2] bg-[#E5D7C3]">
                {selectedExhibit.svgVariant ? (
                  <TShirtSvgMockup
                    shirtColor={selectedExhibit.shirtColorHex}
                    inkColor={selectedExhibit.inkColorHex}
                    variant={selectedExhibit.svgVariant}
                  />
                ) : (
                  <img
                    src={selectedExhibit.image}
                    alt={selectedExhibit.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              <div className="flex flex-col justify-between">
                <div>
                  <h3
                    id="exhibit-modal-title"
                    className="text-2xl font-serif font-semibold text-[#1F130C] mb-3"
                  >
                    {selectedExhibit.title}
                  </h3>
                  <p className="text-sm text-[#4D3627] leading-relaxed mb-4">
                    {selectedExhibit.description}
                  </p>
                  <p className="text-sm text-[#5E4331] leading-relaxed italic border-y border-[#E8DAC8] py-3 mb-4">
                    {selectedExhibit.culturalNote}
                  </p>

                  <dl className="space-y-2 text-xs">
                    <div className="flex justify-between gap-4 py-1 border-b border-[#EFE5D5]">
                      <dt className="font-mono text-[#7A4B2A]">Fabric</dt>
                      <dd className="text-right text-[#1F130C] font-medium">
                        {selectedExhibit.fabric}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 py-1 border-b border-[#EFE5D5]">
                      <dt className="font-mono text-[#7A4B2A]">Screen Method</dt>
                      <dd className="text-right text-[#1F130C] font-medium">
                        {selectedExhibit.inkMethod}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 py-1">
                      <dt className="font-mono text-[#7A4B2A]">Motif Origin</dt>
                      <dd className="text-right text-[#1F130C] font-medium">
                        {selectedExhibit.motifOrigin}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="flex flex-wrap gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      const ex = selectedExhibit;
                      setSelectedExhibit(null);
                      onLoadToStudio(ex);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#7A4B2A] text-[#FBF8F3] hover:bg-[#593722] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Palette className="w-4 h-4" />
                    Load Motifs in Studio
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const ex = selectedExhibit;
                      setSelectedExhibit(null);
                      onSendExhibitToGame(ex);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#2A1910] text-[#FBF8F3] hover:bg-[#3E2618] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    Print in Simulator
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
