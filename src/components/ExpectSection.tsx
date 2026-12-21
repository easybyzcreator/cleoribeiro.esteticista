import React from 'react';
import {ArrowLeftRight, CheckCircle2, Clock, Lock, MapPin} from 'lucide-react';
import {SITE_META, WHAT_TO_EXPECT} from '../data/siteContent';
import {MediaSlot} from './MediaSlot';

const ICONS = {
  check: CheckCircle2,
  clock: Clock,
  lock: Lock,
  switch: ArrowLeftRight,
};

export const ExpectSection: React.FC = () => {
  return (
    <section className="bg-[#F4F7F6] text-[#1E6A68] py-10 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-[11.5px] font-medium uppercase tracking-[0.14em] text-[#3B6F6D]">
              <span className="text-[#2D9B93] mr-2" aria-hidden="true">·</span>
              O QUE ESPERAR
            </p>
            <h2 className="mt-3 font-serif text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.08] tracking-[-0.02em] font-normal">
              Um espaço de cuidado <em className="italic text-[#2D9B93]">e confiança.</em>
            </h2>
          </div>
          <p className="text-[14.5px] leading-relaxed text-[#275E5C] max-w-[32ch]">
            Técnica, experiência e acolhimento reunidos em cada atendimento no Porto.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
          {/* Large Left Studio Slot */}
          <div className="lg:col-span-6">
            <MediaSlot
              src={SITE_META.officeRoomImageUrl}
              alt="Espaço Cléo Ribeiro na Rua de Santa Catarina 1500, Porto"
              tone="teal-mist"
              variant="scene"
              className="w-full h-full min-h-[340px] lg:min-h-[470px] rounded-[26px]"
            >
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(180deg, transparent 62%, rgba(21,78,76,0.48) 100%)',
                }}
              />
              <span className="absolute left-5 bottom-5 inline-flex items-center gap-2 rounded-full bg-[#1E6A68]/72 backdrop-blur-md border border-[#F4F7F6]/16 px-4 py-2 text-[12.5px] font-medium text-[#F4F7F6]">
                <MapPin className="h-3.5 w-3.5 opacity-85" aria-hidden="true" />
                {SITE_META.addressShort}
              </span>
            </MediaSlot>
          </div>

          {/* Right 2x2 Promise Grid */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5 lg:gap-6">
            {WHAT_TO_EXPECT.map((item) => {
              const Icon = ICONS[item.icon];
              const isEspresso = item.variant === 'espresso';
              const isCream = item.variant === 'cream';

              return (
                <article
                  key={item.id}
                  className={`rounded-[24px] p-7 flex flex-col justify-between min-h-[220px] ${
                    isEspresso
                      ? 'bg-[#1E6A68] text-[#F4F7F6]'
                      : isCream
                      ? 'bg-[#E9F0EF] text-[#1E6A68]'
                      : 'bg-[#DCE8E6] text-[#1E6A68]'
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-full ${
                      isEspresso
                        ? 'bg-[#227471] text-[#F4F7F6]'
                        : 'bg-[#FCFEFD] text-[#2D9B93]'
                    }`}
                    aria-hidden="true"
                  >
                    <Icon className="h-4 w-4" />
                  </span>

                  <div className="mt-8">
                    <h3 className="font-serif text-[25px] leading-[1.12] font-normal">
                      {item.title}
                    </h3>
                    <p
                      className={`mt-2.5 text-[13.5px] leading-relaxed ${
                        isEspresso ? 'text-[#BFD3D2]' : 'text-[#275E5C]'
                      }`}
                    >
                      {item.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
