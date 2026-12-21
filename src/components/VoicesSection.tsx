import React, {useRef} from 'react';
import {ChevronLeft, ChevronRight, Play, Sparkles} from 'lucide-react';
import {SITE_META, VOICE_CARDS, type VoiceCard} from '../data/siteContent';
import {MediaSlot} from './MediaSlot';

interface VoicesSectionProps {
  onOpenCard: (card: VoiceCard) => void;
}

export const VoicesSection: React.FC<VoicesSectionProps> = ({onOpenCard}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollByAmount = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(300, Math.round(el.clientWidth * 0.65));
    el.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  return (
    <section className="bg-[#F4F7F6] text-[#1E6A68] py-12 sm:py-28 lg:py-32 overflow-hidden">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col items-center text-center max-w-2xl mx-auto">
          <p className="text-[11.5px] font-medium uppercase tracking-[0.14em] text-[#3B6F6D]">
            <span className="text-[#2D9B93] mr-2" aria-hidden="true">·</span>
            NA VOZ DA CLÉO
          </p>
          <h2 className="mt-3 font-serif text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.08] tracking-[-0.02em] font-normal">
            Filosofia e cuidado <em className="italic text-[#2D9B93]">em cada detalhe.</em>
          </h2>
          <p className="mt-3.5 text-[14.5px] leading-relaxed text-[#275E5C] max-w-[46ch]">
            Destaques dos métodos, frases reais e o jeito de trabalhar da Cléo Ribeiro.
          </p>

          <div className="mt-6 hidden sm:flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => scrollByAmount('left')}
              aria-label="Cartões anteriores"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#8EC2BE] text-[#1E6A68] hover:bg-[#1E6A68] hover:text-[#F4F7F6] transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount('right')}
              aria-label="Próximos cartões"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#8EC2BE] text-[#1E6A68] hover:bg-[#1E6A68] hover:text-[#F4F7F6] transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Horizontal Alternating Carousel aligned cleanly inside centered container */}
        <div
          ref={scrollRef}
          className="mt-10 flex gap-5 sm:gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2"
        >
          {VOICE_CARDS.map((card) => {
            if (card.isFeatureCard) {
              return (
                <article
                  key={card.id}
                  className="snap-start shrink-0 w-[275px] sm:w-[300px] h-[415px] rounded-[24px] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => onOpenCard(card)}
                    className="group relative h-full w-full text-left cursor-pointer"
                  >
                    <MediaSlot
                      src={card.imageUrl}
                      alt={card.title}
                      tone={card.tone}
                      initials={SITE_META.owner.initials}
                      variant="portrait"
                      imgClassName={card.id === 'voice-cr-seda' ? 'object-[50%_18%]' : 'object-center'}
                      className="h-full w-full"
                    >
                      <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(21,78,76,0.28) 0%, transparent 45%, rgba(21,78,76,0.86) 100%)',
                        }}
                      />
                      <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#1E6A68]/68 backdrop-blur-sm px-3 py-1.5 text-[11px] uppercase tracking-[0.08em] font-medium text-[#F4F7F6]">
                        <Sparkles className="h-3 w-3 opacity-90" aria-hidden="true" />
                        {card.eyebrow}
                      </span>
                      <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-3">
                        <div>
                          <p className="text-[16px] font-medium text-[#F4F7F6]">
                            {card.title}
                          </p>
                          <p className="text-[12.5px] text-[#D2E3E2]">
                            {card.subtitle}
                          </p>
                        </div>
                        <span
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#F4F7F6]/40 bg-[#1E6A68]/45 text-[#F4F7F6] backdrop-blur-sm transition-transform duration-200 group-hover:scale-105 group-hover:bg-[#F4F7F6] group-hover:text-[#1E6A68]"
                          aria-hidden="true"
                        >
                          <Play className="h-4 w-4 ml-0.5" />
                        </span>
                      </div>
                    </MediaSlot>
                  </button>
                </article>
              );
            }

            return (
              <article
                key={card.id}
                className="snap-start shrink-0 w-[290px] sm:w-[320px] h-[415px] rounded-[24px] bg-[#FCFEFD] border border-[#D4E2E1] p-7 sm:p-8 flex flex-col justify-between text-left"
              >
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#3B6F6D]">
                    {card.eyebrow}
                  </p>
                  <span
                    className="block mt-5 font-serif text-[46px] leading-none text-[#68B8B0] select-none"
                    aria-hidden="true"
                  >
                    “
                  </span>
                  <blockquote className="mt-1 font-serif text-[22px] sm:text-[23px] leading-[1.32] font-normal text-[#1E6A68]">
                    {card.quote}
                  </blockquote>
                </div>

                <div className="pt-5 border-t border-[#E3ECEB] flex items-center gap-3.5">
                  <MediaSlot
                    src={SITE_META.owner.imageUrl}
                    alt={SITE_META.owner.name}
                    tone={SITE_META.owner.tone}
                    initials={SITE_META.owner.initials}
                    variant="avatar"
                    className="h-10 w-10 rounded-full shrink-0"
                  />
                  <div>
                    <p className="text-[14px] font-medium text-[#1E6A68]">
                      {card.title}
                    </p>
                    <p className="text-[12.5px] text-[#3B6F6D]">{card.subtitle}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-10 text-center text-[13px] text-[#3B6F6D]">
          Espaço reservado para depoimentos reais de clientes quando desejar adicionar.
        </p>
      </div>
    </section>
  );
};
