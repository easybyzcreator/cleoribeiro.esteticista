import React, {useState} from 'react';
import {Plus, Sparkles} from 'lucide-react';
import {METHODS, TREATMENTS, type TreatmentItem} from '../data/siteContent';
import {MediaSlot} from './MediaSlot';

interface MethodsSectionProps {
  onSelectTreatment: (treatment: TreatmentItem) => void;
}

export const MethodsSection: React.FC<MethodsSectionProps> = ({onSelectTreatment}) => {
  const [activeId, setActiveId] = useState<string>(METHODS[0].id);

  return (
    <section id="methods" className="bg-[#F4F7F6] text-[#1E6A68] py-10 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-[11.5px] font-medium uppercase tracking-[0.14em] text-[#3B6F6D]">
              <span className="text-[#2D9B93] mr-2" aria-hidden="true">·</span>
              MÉTODOS & PROTOCOLOS
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.08] tracking-[-0.02em] font-normal">
              Técnicas em destaque, <em className="italic text-[#2D9B93]">explicadas com clareza.</em>
            </h2>
          </div>
          <p className="text-[14.5px] leading-relaxed text-[#275E5C] max-w-[34ch]">
            Protocolos assinatura e tratamentos modernos explicados exatamente como
            funcionam na cabine.
          </p>
        </div>

        {/* Desktop Horizontal Expanding Accordion */}
        <div className="mt-12 hidden lg:flex gap-3.5 h-[495px]">
          {METHODS.map((method) => {
            const isActive = method.id === activeId;
            const linked = method.linkedTreatmentIds
              .map((id) => TREATMENTS.find((t) => t.id === id))
              .filter(Boolean) as TreatmentItem[];

            if (isActive) {
              return (
                <div
                  key={method.id}
                  className="relative flex-[4.6] min-w-0 rounded-[24px] overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                >
                  <MediaSlot
                    src={method.imageUrl}
                    alt={method.title}
                    tone={method.tone}
                    variant="scene"
                    className="h-full w-full flex flex-col justify-end p-9"
                  >
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(21,78,76,0.22) 0%, rgba(21,78,76,0.5) 45%, rgba(21,78,76,0.9) 100%)',
                      }}
                    />

                    <div className="relative z-10 max-w-xl">
                      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#BFE0DE]">
                        {method.eyebrow}
                      </p>
                      <h3 className="mt-3 font-serif text-[clamp(2.4rem,3.6vw,3.3rem)] leading-[1.04] font-normal text-[#F4F7F6]">
                        {method.title}
                      </h3>
                      <p className="mt-3.5 text-[15.5px] leading-relaxed text-[#F4F7F6]/94">
                        {method.summary}
                      </p>
                      <ul className="mt-5 space-y-1.5 text-[13.5px] text-[#DCE9E8]/92">
                        {method.highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2">
                            <span className="text-[#68B8B0] mt-0.5" aria-hidden="true">·</span>
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="relative z-10 mt-7 pt-5 border-t border-[#F4F7F6]/20 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        {linked[0] && (
                          <button
                            type="button"
                            onClick={() => onSelectTreatment(linked[0])}
                            className="inline-flex items-center gap-2 rounded-full bg-[#F4F7F6]/16 hover:bg-[#F4F7F6] hover:text-[#1E6A68] border border-[#F4F7F6]/28 px-4 py-1.5 text-[12.5px] font-medium text-[#F4F7F6] transition-colors cursor-pointer"
                          >
                            <span>Ver protocolo</span>
                          </button>
                        )}
                        <span className="text-[13px] text-[#DCE9E8]">{method.badgeNote}</span>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-[13px] text-[#DCE9E8]/90">
                        <Sparkles className="h-3.5 w-3.5 text-[#68B8B0]" aria-hidden="true" />
                        {method.durationNote}
                      </span>
                    </div>
                  </MediaSlot>
                </div>
              );
            }

            return (
              <button
                key={method.id}
                type="button"
                onClick={() => setActiveId(method.id)}
                aria-label={`Ver método ${method.title}`}
                className="group relative flex-1 min-w-[96px] rounded-[24px] overflow-hidden cursor-pointer transition-all duration-300 hover:flex-[1.15]"
              >
                <MediaSlot
                  src={method.imageUrl}
                  alt={method.shortTitle}
                  tone={method.tone}
                  variant="scene"
                  className="h-full w-full flex flex-col items-center justify-between py-6 px-3"
                >
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(21,78,76,0.34) 0%, rgba(21,78,76,0.3) 45%, rgba(21,78,76,0.82) 100%)',
                    }}
                  />
                  <span
                    className="relative z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[#F4F7F6]/38 bg-[#1E6A68]/30 text-[#F4F7F6] transition-colors group-hover:bg-[#F4F7F6] group-hover:text-[#1E6A68]"
                    aria-hidden="true"
                  >
                    <Plus className="h-4 w-4" />
                  </span>
                  <span
                    className="relative z-10 font-serif text-[23px] font-normal text-[#F4F7F6] whitespace-nowrap"
                    style={{writingMode: 'vertical-rl', transform: 'rotate(180deg)'}}
                  >
                    {method.shortTitle}
                  </span>
                </MediaSlot>
              </button>
            );
          })}
        </div>

        {/* Tablet & Mobile Interactive Accordion */}
        <div className="mt-10 flex flex-col gap-3 lg:hidden">
          {METHODS.map((method) => {
            const isActive = method.id === activeId;
            const linked = method.linkedTreatmentIds
              .map((id) => TREATMENTS.find((t) => t.id === id))
              .filter(Boolean) as TreatmentItem[];

            return (
              <div
                key={method.id}
                className={`rounded-[22px] overflow-hidden border transition-colors ${
                  isActive
                    ? 'border-[#1E6A68] bg-[#1E6A68] text-[#F4F7F6]'
                    : 'border-[#CFDCDC] bg-[#FCFEFD] text-[#1E6A68]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveId(method.id)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <div>
                    <p
                      className={`text-[11px] uppercase tracking-[0.12em] ${
                        isActive ? 'text-[#BFD3D2]' : 'text-[#3B6F6D]'
                      }`}
                    >
                      {method.eyebrow}
                    </p>
                    <h3 className="mt-1 font-serif text-[26px] leading-tight font-normal">
                      {method.title}
                    </h3>
                  </div>
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
                      isActive ? 'border-[#F4F7F6]/30 text-[#F4F7F6]' : 'border-[#CFDCDC] text-[#1E6A68]'
                    }`}
                  >
                    <Plus className={`h-4 w-4 transition-transform ${isActive ? 'rotate-45' : ''}`} />
                  </span>
                </button>
                {isActive && (
                  <div className="px-5 pb-5 pt-1 space-y-4">
                    <p className="text-[14.5px] leading-relaxed text-[#E5F0EF]">
                      {method.summary}
                    </p>
                    <div className="pt-3 border-t border-[#F4F7F6]/15 flex items-center justify-between gap-3">
                      {linked[0] && (
                        <button
                          type="button"
                          onClick={() => onSelectTreatment(linked[0])}
                          className="text-xs font-medium underline underline-offset-4 text-[#9AD4CE]"
                        >
                          Ver detalhes
                        </button>
                      )}
                      <span className="text-xs text-[#BFD3D2]">{method.durationNote}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
