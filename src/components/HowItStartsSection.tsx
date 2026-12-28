import React from 'react';
import {HOW_IT_STARTS} from '../data/siteContent';
import {MediaSlot} from './MediaSlot';

export const HowItStartsSection: React.FC = () => {
  return (
    <section className="bg-[#F4F7F6] text-[#1E6A68] py-12 sm:py-28 lg:py-36">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-start">
          {/* Sticky Left Intro */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <p className="text-[11.5px] font-medium uppercase tracking-[0.14em] text-[#3B6F6D]">
              <span className="text-[#2D9B93] mr-2" aria-hidden="true">·</span>
              COMO FUNCIONA
            </p>
            <h2 className="mt-4 font-serif text-[clamp(2.3rem,4.1vw,3.45rem)] leading-[1.06] tracking-[-0.02em] font-normal">
              Três passos simples, <em className="italic text-[#2D9B93]">do primeiro contato ao cuidado.</em>
            </h2>
            <p className="mt-5 text-[15px] leading-relaxed text-[#275E5C] max-w-[36ch]">
              Viva essa experiência no Porto com acompanhamento próximo, escuta atenta e
              protocolos ajustados ao seu ritmo.
            </p>
          </div>

          {/* Right Vertical Timeline Steps */}
          <div className="lg:col-span-7 relative">
            <div
              className="hidden sm:block absolute left-[27px] top-8 bottom-12 w-px bg-[#7DC0B9]"
              aria-hidden="true"
            />

            <div className="space-y-14 sm:space-y-16">
              {HOW_IT_STARTS.map((step) => (
                <article
                  key={step.number}
                  className="grid grid-cols-1 sm:grid-cols-[56px_1fr] gap-5 sm:gap-8 items-start"
                >
                  <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full bg-[#F4F7F6] border border-[#68B8B0] font-serif text-[20px] text-[#1E6A68] tabular-nums shrink-0">
                    {step.number}
                  </div>

                  <div>
                    <MediaSlot
                      src={step.imageUrl}
                      alt={step.title}
                      tone={step.tone}
                      variant="scene"
                      imgClassName={
                        step.number === '01'
                          ? 'object-contain object-bottom'
                          : 'object-center'
                      }
                      className={`w-full aspect-[16/10] rounded-[24px] ${
                        step.number === '01'
                          ? 'bg-gradient-to-r from-[#928C89] to-[#9C9793]'
                          : ''
                      }`}
                    >
                      <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          background:
                            'linear-gradient(180deg, transparent 55%, rgba(21,78,76,0.52) 100%)',
                        }}
                      />
                      <span className="absolute left-4 bottom-4 rounded-full bg-[#1E6A68]/72 backdrop-blur-md border border-[#F4F7F6]/18 px-3.5 py-1.5 text-[12px] font-medium text-[#F4F7F6]">
                        {step.badgeText}
                      </span>
                    </MediaSlot>

                    <h3 className="mt-5 font-serif text-[26px] leading-tight font-medium text-[#1E6A68]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-[#275E5C] max-w-[54ch]">
                      {step.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
