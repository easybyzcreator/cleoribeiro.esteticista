import React, {useState} from 'react';
import {ArrowUpRight} from 'lucide-react';
import {CONCERNS, type ConcernItem} from '../data/siteContent';
import {MediaSlot} from './MediaSlot';

interface ConcernsSectionProps {
  onSelectConcern: (concern: ConcernItem) => void;
}

export const ConcernsSection: React.FC<ConcernsSectionProps> = ({onSelectConcern}) => {
  const [activeId, setActiveId] = useState<string>(CONCERNS[0].id);

  return (
    <section
      id="concerns"
      className="bg-[#1E6A68] text-[#F4F7F6] py-12 sm:py-28 lg:py-36"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Sticky Editorial Left Column */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <p className="text-[11.5px] font-medium uppercase tracking-[0.14em] text-[#BFD3D2]">
              <span className="text-[#68B8B0] mr-2" aria-hidden="true">·</span>
              O QUE CUIDAMOS
            </p>
            <h2 className="mt-4 font-serif text-[clamp(2.35rem,4vw,3.5rem)] leading-[1.06] tracking-[-0.02em] font-normal text-[#F4F7F6]">
              O que trouxe <em className="italic text-[#9AD4CE]">você</em>
              <br />
              <em className="italic text-[#9AD4CE]">aqui?</em>
            </h2>
            <p className="mt-5 text-[15px] leading-relaxed text-[#BFD3D2] max-w-[34ch]">
              Comece pelo que mais te incomoda hoje. A partir daí, construímos juntas um
              protocolo honesto e personalizado.
            </p>
            <button
              type="button"
              onClick={() => onSelectConcern(CONCERNS.find((c) => c.id === activeId) || CONCERNS[0])}
              className="mt-8 rounded-full border border-[#3A8783] px-6 py-3 text-[13.5px] font-medium text-[#F4F7F6] hover:bg-[#F4F7F6] hover:text-[#1E6A68] hover:border-[#F4F7F6] transition-colors cursor-pointer"
            >
              Ver detalhes
            </button>
          </div>

          {/* Interactive Quote Rows Right Column */}
          <div className="lg:col-span-8 border-t border-[#3A8783]">
            {CONCERNS.map((item) => {
              const isActive = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveId(item.id)}
                  onFocus={() => setActiveId(item.id)}
                  onClick={() => onSelectConcern(item)}
                  className={`group relative w-full flex items-center justify-between gap-3 sm:gap-4 py-5 sm:py-7 px-2.5 sm:px-5 border-b border-[#3A8783] text-left transition-colors duration-200 cursor-pointer ${
                    isActive ? 'bg-[#227471]/85' : 'hover:bg-[#227471]/40'
                  }`}
                >
                  <div className="flex items-center gap-3.5 flex-1 min-w-0">
                    {/* Mobile thumbnail visible on every item */}
                    <div className="md:hidden h-16 w-16 shrink-0 rounded-xl overflow-hidden border border-[#F4F7F6]/22 shadow-[0_8px_20px_rgba(14,56,54,0.3)] bg-[#185A58]">
                      <MediaSlot
                        src={item.imageUrl}
                        alt={item.category}
                        tone={item.tone}
                        variant="scene"
                        imgClassName="object-center"
                        className="h-full w-full"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="md:hidden block text-[10px] font-medium uppercase tracking-[0.12em] text-[#9AD4CE] mb-1">
                        {item.category}
                      </span>
                      <span className="block font-serif text-[clamp(1.2rem,2.2vw,1.9rem)] leading-snug text-[#F4F7F6] pr-1">
                        {item.quote}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 sm:gap-5 shrink-0">
                    <div className="hidden md:flex items-center justify-end w-[144px] h-[72px] relative">
                      <span
                        className={`text-[11px] font-medium uppercase tracking-[0.12em] text-[#BFD3D2] transition-opacity duration-200 ${
                          isActive ? 'opacity-0 pointer-events-none' : 'opacity-100'
                        }`}
                      >
                        {item.category}
                      </span>
                      <div
                        className={`absolute right-0 top-1/2 -translate-y-1/2 w-[132px] h-[96px] rounded-xl overflow-hidden shadow-[0_14px_34px_rgba(14,56,54,0.42)] border border-[#F4F7F6]/22 transition-all duration-300 pointer-events-none z-10 ${
                          isActive
                            ? 'opacity-100 -rotate-2 scale-100'
                            : 'opacity-0 rotate-2 scale-90'
                        }`}
                      >
                        <MediaSlot
                          src={item.imageUrl}
                          alt={item.category}
                          tone={item.tone}
                          variant="scene"
                          imgClassName="object-center"
                          className="h-full w-full"
                        />
                      </div>
                    </div>

                    <span
                      className={`flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border transition-all duration-200 shrink-0 ${
                        isActive
                          ? 'bg-[#F4F7F6] border-[#F4F7F6] text-[#1E6A68]'
                          : 'border-[#3A8783] text-[#F4F7F6] group-hover:border-[#BFD3D2]'
                      }`}
                      aria-hidden="true"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
